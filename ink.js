/* Inkly website: live ink.
 * A small fluid simulation (WebGL2, no libraries). Ink is dropped into a
 * moving liquid and drawn with a hard edge, like ink floating on paper.
 * new InkField(canvas, { paper, ink, side, onfail })
 *   - follows the pointer, and draws by itself when nobody touches it
 *   - stops when it is off screen, and holds one still frame when the
 *     visitor prefers reduced motion. */
(function () {
  "use strict";

  var VERT = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var HEAD = "#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform vec2 px;";

  var FRAG = {
    splat: HEAD + "uniform sampler2D a;uniform float ar,r,cap;uniform vec2 at;uniform vec3 add;" +
      "void main(){vec2 d=v-at;d.x*=ar;vec3 c=texture(a,v).xyz+add*exp(-dot(d,d)/r);o=vec4(cap>0.?min(c,vec3(cap)):c,1.);}",
    advect: HEAD + "uniform sampler2D vel,a;uniform vec2 vpx;uniform float dt,fade,guard;uniform vec4 k0,k1,k2;" +
      "float box(vec4 b){vec2 d=max(b.xy-v,v-b.zw);return 1.-smoothstep(-.005,.06,max(d.x,d.y));}" +
      "void main(){vec2 c=v-dt*texture(vel,v).xy*vpx;float g=guard*max(box(k0),max(box(k1),box(k2)));o=texture(a,c)/(1.+(fade+g)*dt);}",
    curl: HEAD + "uniform sampler2D vel;void main(){float l=texture(vel,v-vec2(px.x,0.)).y,r=texture(vel,v+vec2(px.x,0.)).y," +
      "b=texture(vel,v-vec2(0.,px.y)).x,t=texture(vel,v+vec2(0.,px.y)).x;o=vec4(.5*(r-l-t+b),0.,0.,1.);}",
    swirl: HEAD + "uniform sampler2D vel,cu;uniform float k,dt;void main(){float l=texture(cu,v-vec2(px.x,0.)).x,r=texture(cu,v+vec2(px.x,0.)).x," +
      "b=texture(cu,v-vec2(0.,px.y)).x,t=texture(cu,v+vec2(0.,px.y)).x,c=texture(cu,v).x;" +
      "vec2 f=.5*vec2(abs(t)-abs(b),abs(r)-abs(l));f/=length(f)+1e-4;f*=k*c;f.y*=-1.;" +
      "o=vec4(clamp(texture(vel,v).xy+f*dt,-900.,900.),0.,1.);}",
    div: HEAD + "uniform sampler2D vel;void main(){float l=texture(vel,v-vec2(px.x,0.)).x,r=texture(vel,v+vec2(px.x,0.)).x," +
      "b=texture(vel,v-vec2(0.,px.y)).y,t=texture(vel,v+vec2(0.,px.y)).y;vec2 c=texture(vel,v).xy;" +
      "if(v.x-px.x<0.)l=-c.x;if(v.x+px.x>1.)r=-c.x;if(v.y-px.y<0.)b=-c.y;if(v.y+px.y>1.)t=-c.y;o=vec4(.5*(r-l+t-b),0.,0.,1.);}",
    press: HEAD + "uniform sampler2D pr,dv;void main(){float l=texture(pr,v-vec2(px.x,0.)).x,r=texture(pr,v+vec2(px.x,0.)).x," +
      "b=texture(pr,v-vec2(0.,px.y)).x,t=texture(pr,v+vec2(0.,px.y)).x;o=vec4((l+r+b+t-texture(dv,v).x)*.25,0.,0.,1.);}",
    grad: HEAD + "uniform sampler2D pr,vel;void main(){float l=texture(pr,v-vec2(px.x,0.)).x,r=texture(pr,v+vec2(px.x,0.)).x," +
      "b=texture(pr,v-vec2(0.,px.y)).x,t=texture(pr,v+vec2(0.,px.y)).x;o=vec4(texture(vel,v).xy-.5*vec2(r-l,t-b),0.,1.);}",
    probe: HEAD + "uniform sampler2D a;void main(){o=vec4(step(.3,texture(a,v).x));}",
    /* Smooth (bicubic) read of the ink, then one hard edge and a faint wet halo. */
    show: HEAD + "uniform sampler2D dye;uniform vec3 paper,ink,rim;uniform float thr,lip,ar,t;" +
      "float s(vec2 u){vec2 c=u/px-.5,f=fract(c);c-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3," +
      "g0=w0+w1,g1=w2+w3,h0=(c-.5+w1/g0)*px,h1=(c+1.5+w3/g1)*px;" +
      "return g0.y*(g0.x*texture(dye,vec2(h0.x,h0.y)).x+g1.x*texture(dye,vec2(h1.x,h0.y)).x)+g1.y*(g0.x*texture(dye,vec2(h0.x,h1.y)).x+g1.x*texture(dye,vec2(h1.x,h1.y)).x);}" +
      "void main(){float d=s(v),w=clamp(fwidth(d)*.75,.002,.2),e=smoothstep(thr-w,thr+w,d);" +
      "float h=smoothstep(thr-.2,thr,d)*.06*step(thr,.95);vec3 c=mix(paper,ink,max(e,h));" +
      /* lip: the top edge is a wave, with the colour of the section above on the other side */
      "if(lip>0.){float x=v.x*ar,q=1.-v.y-lip*(.52+.3*sin(x*3.1+t*.4)+.16*sin(x*7.3-t*.55+1.)),z=fwidth(q);c=mix(rim,c,smoothstep(-z,z,q));}o=vec4(c,1.);}"
  };

  function hex(c) {
    var n = parseInt(c.trim().slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  function InkField(canvas, opt) {
    var self = this, gl, prog = {}, vel, dye, prs, dv, cu;
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var paper = hex(opt.paper), ink = hex(opt.ink), flow = opt.flow || 1, rim = hex(opt.rim || opt.paper), drained = 0, wake = [];
    var visible = false, raf = 0, last = 0, clock = 0, idleFrom = -9, seeded = false;
    var keep = [[2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2]]; // up to three boxes where ink dissolves, so small text stays readable
    var ptr = { x: 0, y: 0, has: false }, queue = [];

    try { gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }); } catch (e) {}
    if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) { fail(); return; }

    function fail() { cancelAnimationFrame(raf); raf = 0; canvas.hidden = true; self.drain = self.stir = function () {}; self.failed = true; if (opt.onfail) opt.onfail(); }

    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    function build() {
      var vs = sh(gl.VERTEX_SHADER, VERT);
      for (var k in FRAG) {
        var p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG[k]));
        gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("ink:", k, gl.getProgramInfoLog(p)); return false; }
        var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
        prog[k] = { p: p, u: u };
      }
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return true;
    }
    function target(w, h, inner, fmt, type) {
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type || gl.HALF_FLOAT, null);
      var f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t: t, f: f, w: w, h: h };
    }
    function pair(w, h, i, f) { var a = target(w, h, i, f), b = target(w, h, i, f); return { r: a, w: b, swap: function () { var x = this.r; this.r = this.w; this.w = x; } }; }
    function drop(x) { if (!x) return; (x.r ? [x.r, x.w] : [x]).forEach(function (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); }

    function pass(k, out, tex, val, grid) {
      var P = prog[k]; gl.useProgram(P.p);
      var i = 0, n;
      for (n in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n].t); gl.uniform1i(P.u[n], i++); }
      if (P.u.px) gl.uniform2f(P.u.px, 1 / grid.w, 1 / grid.h);
      for (n in val) { var x = val[n]; if (typeof x === "number") gl.uniform1f(P.u[n], x); else if (x.length === 2) gl.uniform2fv(P.u[n], x); else if (x.length === 4) gl.uniform4fv(P.u[n], x); else gl.uniform3fv(P.u[n], x); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
      gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    var ar = 1, sizeKey = "", quality = 1, slow = 0;
    function resize() {
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75) * (quality < 1 ? .7 : 1);
      var W = Math.round(cw * dpr), H = Math.round(ch * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      ar = cw / ch;
      var key = Math.round(ar * 6) + "/" + quality;
      if (key === sizeKey) return;
      sizeKey = key;
      var g = function (n) { return ar > 1 ? [Math.round(n * ar), n] : [n, Math.round(n / ar)]; };
      var s = g(120), d = g((cw < 700 ? 420 : 560) * quality | 0);
      [vel, dye, prs, dv, cu].forEach(drop);
      vel = pair(s[0], s[1], gl.RG16F, gl.RG);
      dye = pair(d[0], d[1], gl.R16F, gl.RED);
      prs = pair(s[0], s[1], gl.R16F, gl.RED);
      dv = target(s[0], s[1], gl.R16F, gl.RED);
      cu = target(s[0], s[1], gl.R16F, gl.RED);
      if (seeded) prime(70);
    }

    /* x, y from 0 to 1 (y down); dx, dy is the push; r the drop size. */
    function splat(x, y, dx, dy, amount, r) {
      y = 1 - y;
      pass("splat", vel.w, { a: vel.r }, { ar: ar, r: r * 1.6, cap: 0, at: [x, y], add: [dx, -dy, 0] }, vel.r); vel.swap();
      if (amount) { pass("splat", dye.w, { a: dye.r }, { ar: ar, r: r, cap: 1.05, at: [x, y], add: [amount, 0, 0] }, dye.r); dye.swap(); }
    }

    function sim(dt) {
      var g = vel.r;
      pass("curl", cu, { vel: vel.r }, {}, g);
      pass("swirl", vel.w, { vel: vel.r, cu: cu }, { k: 16, dt: dt }, g); vel.swap();
      pass("div", dv, { vel: vel.r }, {}, g);
      for (var i = 0; i < (quality < 1 ? 10 : 18); i++) { pass("press", prs.w, { pr: prs.r, dv: dv }, {}, g); prs.swap(); }
      pass("grad", vel.w, { pr: prs.r, vel: vel.r }, {}, g); vel.swap();
      var vpx = [1 / g.w, 1 / g.h];
      pass("advect", vel.w, { vel: vel.r, a: vel.r }, { vpx: vpx, dt: dt, fade: .55, guard: 0, k0: keep[0], k1: keep[1], k2: keep[2] }, g); vel.swap();
      pass("advect", dye.w, { vel: vel.r, a: dye.r }, { vpx: vpx, dt: dt, fade: (opt.fade || .08) + clamp01(cover - want) * 1.4, guard: 7, k0: keep[0], k1: keep[1], k2: keep[2] }, dye.r); dye.swap();
      measure();
    }

    /* The pen that draws by itself. Ink arrives from both edges, then wanders. */
    function script(t, dt) {
      var narrow = ar < 1 ? 1.5 : 1, k = dt * 60;
      if (t < 1.5) {
        var e = 1 - t / 1.5, w = Math.sin(t * 5) * .05;
        splat(-.01, (opt.left || .3) + w, 150 * e * k * flow, 26 * Math.cos(t * 4) * k, .17 * k * (opt.dose || 1), .0045 * narrow);
        splat(1.01, (opt.right || .56) - w, -190 * e * k * flow, -30 * Math.cos(t * 3) * k, .2 * k * (opt.dose || 1), .007 * narrow);
      } else {
        /* Pour from the edges, just enough to keep the page about this inked. */
        var n = Math.floor(t / 4.5), right = n % 3 !== 1, y = .3 + .36 * Math.abs(Math.sin(n * 2.4 + .7)) + .05 * Math.sin(t * 2.3);
        if (feed > .02) splat(right ? 1.01 : -.01, y, (right ? -120 : 95) * feed * k * flow, 26 * Math.sin(t * 2.9) * feed * k, .22 * feed * k, .006 * narrow);
        if (t - idleFrom > 1.8) {
          var a = t * .33, x = .56 + .36 * Math.sin(a * 1.3 + .8), yy = .46 + .3 * Math.sin(a * 1.9 + .3);
          splat(x, yy, Math.cos(a * 1.3 + .8) * 15 * k * flow, Math.cos(a * 1.9 + .3) * 15 * k * flow, .09 * Math.max(0, Math.sin(t * .9)) * k, .0014 * narrow);
        }
      }
    }

    /* How much of the page is inked right now? (a 24 x 24 sample, twice a second) */
    var want = opt.cover || .27, cover = want, feed = 0, count = 0, tiny = null, px = new Uint8Array(24 * 24 * 4);
    function measure() {
      if (count++ % 30) { feed += (clamp01((want + .03 - cover) * 9) - feed) * .04; return; }
      if (!tiny) tiny = target(24, 24, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
      pass("probe", tiny, { a: dye.r }, {}, dye.r);
      gl.readPixels(0, 0, 24, 24, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (var i = 0, c = 0; i < px.length; i += 4) c += px[i] > 127;
      cover = c / 576;
    }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }

    function draw() { pass("show", null, { dye: dye.r }, { paper: paper, ink: ink, rim: rim, thr: .3 + drained * .8, lip: opt.lip ? opt.lip() : 0, ar: ar, t: clock }, dye.r); }

    function prime(n) { for (var i = 0; i < n; i++) { clock += 1 / 60; script(clock, 1 / 60); sim(1 / 60); } seeded = true; }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var gap = now - last, dt = Math.min(gap / 1000 || .016, .033); last = now;
      /* On a slow graphics card, draw a lighter version instead of stuttering. */
      if (quality === 1) { slow = gap > 30 && gap < 250 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45) { quality = .6; resize(); } }
      if (!dye) { resize(); if (!dye) return; }
      clock += dt; seeded = true;
      var q; while ((q = queue.shift())) { splat(q[0], q[1], q[2], q[3], q[4], q[5]); idleFrom = clock; }
      while ((q = wake.shift())) splat(q[0], q[1], q[2], q[3], q[4], q[5]);
      if (drained < .5) script(clock, dt); sim(dt); draw();
    }

    function run() {
      if (self.failed) return;
      if (visible && !document.hidden && drained < 1) {
        if (still) { resize(); if (dye && !seeded) prime(130); if (dye) draw(); return; }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    if (!build()) { fail(); return; }

    (opt.area || canvas).addEventListener("pointermove", function (e) {
      if (still) return;
      var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (ptr.has && queue.length < 12) {
        var dx = x - ptr.x, dy = y - ptr.y, sp = Math.min(Math.hypot(dx * ar, dy), .12);
        if (sp > .001) queue.push([x, y, dx * 3600, dy * 3600 / ar, Math.min(.14 + sp * 5, .55), (e.pointerType === "touch" ? .0011 : .0007) + sp * .012]);
      }
      ptr.x = x; ptr.y = y; ptr.has = true;
    }, { passive: true });
    (opt.area || canvas).addEventListener("pointerleave", function () { ptr.has = false; });

    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fail(); });
    new ResizeObserver(function () { resize(); if (dye && (still || !raf)) { if (!seeded) return; draw(); } }).observe(canvas);
    new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; run(); }, { rootMargin: "60px" }).observe(canvas);
    document.addEventListener("visibilitychange", run);

    this.colors = function (p, i, r) { paper = hex(p); ink = hex(i); rim = hex(r || p); if (dye) draw(); };
    /* 0: ink as usual, 1: all of it has soaked away (and nothing runs any more) */
    this.drain = function (d) { if (d === drained || self.failed) return; drained = d; canvas.style.visibility = d >= 1 ? "hidden" : ""; run(); if (!raf && dye && d < 1) draw(); };
    /* Something else moves through the ink, such as a sheet of paper. */
    this.stir = function (x, y, dx, dy, amount, r) { if (raf && wake.length < 24) wake.push([x, y, dx, dy, amount, r]); };
    this.keepClear = function (els) {
      var c = canvas.getBoundingClientRect();
      if (!c.width) return;
      els.forEach(function (el, i) {
        if (typeof el === "number") { keep[i] = [0, 1 - el / c.height, 1, 2]; return; } // a strip along the top
        var r = el.getBoundingClientRect();
        if (!r.width) { keep[i] = [2, 2, 2, 2]; return; }
        keep[i] = [(r.left - c.left) / c.width, 1 - (r.bottom - c.top) / c.height, (r.right - c.left) / c.width, 1 - (r.top - c.top) / c.height];
      });
    };
    this.burst = function (x, y, r) { queue.push([x, y, 0, 0, .9, r || .01]); if (!raf) run(); };
    /* Advance without waiting for frames (used for still pictures). */
    this.advance = function (n) { resize(); prime(n); draw(); };
  }

  window.InkField = InkField;
})();
