/* Inkly website: the paper studio.
 * A small WebGL2 renderer for sheets of paper in front of a wall. No libraries.
 *
 * The world is measured in CSS pixels: x to the right, y down, z towards you.
 * The wall is z = 0 and lines up exactly with the page, so a flat sheet at z = 0
 * covers the same pixels as an HTML element of the same size.
 *
 * Sheets only ever bend along one direction, like real paper: they curl, they
 * never stretch. One soft light casts shadows on the wall and between sheets. */
(function () {
  "use strict";

  var SHEET_FN = `
uniform vec2 uSize; uniform vec3 uPos; uniform mat3 uRot; uniform vec4 uBend; /* curl, s-bend, flutter, phase */ uniform float uDir;
void sheet(vec2 q, out vec3 P, out vec3 N) {
  vec2 c = (q - .5) * uSize, d = vec2(cos(uDir), sin(uDir)), e = vec2(-d.y, d.x);
  float u = dot(c, d), v = dot(c, e), x = 0., z = 0., f = 0.;
  for (int i = 0; i < 10; i++) {
    float t = u / uSize.x * (float(i) + .5) / 10.;
    f = uBend.x * t + uBend.y * (t * t * 4. - .33) + uBend.z * sin(t * 6.5 + uBend.w);
    x += cos(f); z += sin(f);
  }
  float t = u / uSize.x; f = uBend.x * t + uBend.y * (t * t * 4. - .33) + uBend.z * sin(t * 6.5 + uBend.w);
  x *= u / 10.; z *= u / 10.;
  P = uPos + uRot * vec3(d * x + e * v, z);
  N = uRot * vec3(-d * sin(f), cos(f));
}`;

  var DEPTH_VS = `#version 300 es
precision highp float; in vec2 q; uniform vec3 uLA, uLB, uLD, uLC; uniform float uLR; ${SHEET_FN}
void main() { vec3 P, N; sheet(q, P, N); P -= uLC; gl_Position = vec4(dot(P, uLA) / uLR, dot(P, uLB) / uLR, -dot(P, uLD) / (uLR * 2.), 1.); }`;
  var DEPTH_FS = `#version 300 es
precision mediump float; void main() {}`;

  var SHADOW_FN = `
uniform highp sampler2D uShadow; uniform vec3 uLA, uLB, uLD, uLC; uniform float uLR, uSoft, uQ; /* uQ: fewer shadow samples on slow graphics */
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 disk(int i, float n, float r) { float a = float(i) * 2.399963 + r; return sqrt((float(i) + .5) / n) * vec2(cos(a), sin(a)); }
/* Soft shadow: the further the paper is from what it shades, the softer the edge.
 * n: the surface normal, so a tilted page is not mistaken for something in its own light. */
float light(vec3 P, vec3 n, float bias, int taps, float most) {
  vec3 L = P - uLC; vec2 uv = vec2(dot(L, uLA), dot(L, uLB)) / uLR * .5 + .5; float me = -dot(L, uLD) / (uLR * 2.) * .5 + .5;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return 1.;
  float nd = dot(n, uLD); nd = (nd < 0. ? -1. : 1.) * max(abs(nd), .12); vec2 slope = vec2(dot(n, uLA), dot(n, uLB)) / nd * .5; /* depth per unit of uv */
  float span = uLR * 4., r0 = ign(gl_FragCoord.xy) * 6.2832, sum = 0., k = 0., b = bias / span;
  float R = clamp(uSoft * 340., 24., most) / (uLR * 2.); int first = uQ < .8 ? 9 : 14; taps = int(float(taps) * uQ);
  for (int i = 0; i < first; i++) { vec2 o = disk(i, float(first), r0) * R; float m = me + dot(o, slope), d = texture(uShadow, uv + o).r; if (d < m - b) { sum += m - d; k += 1.; } }
  if (k < .5) return 1.;
  R = clamp(sum / k * span * uSoft, 1.2, most) / (uLR * 2.); sum = 0.;
  for (int i = 0; i < taps; i++) { vec2 o = disk(i, float(taps), r0) * R; sum += step(me + dot(o, slope) - b, texture(uShadow, uv + o).r); }
  return sum / float(taps);
}`;

  var CAM_FN = `
uniform vec4 uCam; /* centre x, centre y, distance, 1/aspect helper */ uniform vec2 uView;
vec4 project(vec3 P) { float w = uCam.z - P.z; return vec4((P.x - uCam.x) * 2. / uView.x * uCam.z, -(P.y - uCam.y) * 2. / uView.y * uCam.z, (w - uCam.z * .5) * .2, w); }`;

  var WALL_VS = `#version 300 es
precision highp float; in vec2 q; uniform vec4 uCam; uniform vec2 uView; out vec3 P;
void main() { P = vec3(uCam.xy + (q - .5) * uView, 0.); gl_Position = vec4((q - .5) * vec2(2., -2.), .999, 1.); }`;
  var WALL_FS = `#version 300 es
precision highp float; in vec3 P; out vec4 o; uniform vec4 uTone; ${SHADOW_FN}
void main() { float s = 1. - light(P, vec3(0., 0., 1.), 2., 32, 150.); if (s < .004) discard; float a = s * uTone.a; o = vec4(uTone.rgb * a, a); }`;

  var PAPER_VS = `#version 300 es
precision highp float; in vec2 q; out vec2 uv; out vec3 P, N; ${SHEET_FN} ${CAM_FN}
void main() { uv = q; sheet(q, P, N); gl_Position = project(P); }`;
  var PAPER_FS = `#version 300 es
precision highp float; in vec2 uv; in vec3 P, N; out vec4 o;
uniform sampler2D uTex; uniform vec3 uEye, uKey, uAmb, uBeamCol; uniform float uFlat, uGloss, uAlpha, uScan, uBeam, uPx; uniform vec4 uHl; ${SHADOW_FN}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 V = normalize(uEye - P), n = normalize(N); bool front = dot(n, V) > 0.; if (!front) n = -n;
  vec3 a = texture(uTex, uv).rgb;
  if (uHl.w > 0.) { /* the highlighter: a wet, slightly uneven swipe */
    float y = (uv.y - uHl.y) / uHl.z, e = smoothstep(.0, .06, y) * smoothstep(1., .94, y), x = uv.x - uHl.x;
    float edge = uHl.w + .004 * sin(uv.y * 900.); a *= mix(vec3(1.), vec3(.86, .95, .16), e * step(0., x) * smoothstep(edge, edge - .003, x) * .95);
  }
  if (uScan < 1.5) { /* below the light bar the page is still only a scan */
    vec2 k = uv - .5; k = mat2(.99994, .0105, -.0105, .99994) * k * 1.012 + .5 + vec2(.0015 * sin(uv.y * 40.), 0.);
    float g = dot(texture(uTex, k, 1.1).rgb, vec3(.3, .59, .11)); g = mix(.2, .8, smoothstep(.02, 1., g));
    g -= .1 * smoothstep(.32, .52, abs(uv.x - .5)) + .07 * smoothstep(.4, .5, abs(uv.y - .5));
    g += (hash(floor(uv * vec2(620., 880.))) - .5) * .09; g -= step(.9985, hash(floor(uv * vec2(300., 420.)))) * .4; g -= .05 * smoothstep(.002, .0, abs(uv.x - .81));
    a = mix(a, vec3(g) * vec3(1., .985, .95), smoothstep(uScan - .002, uScan + .002, uv.y));
  }
  vec3 paper = a; if (!front) a = mix(vec3(.955), a, .13);
  float ndl = dot(n, uLD), s = light(P + n * 2., n, 5. + 6. * (1. - abs(ndl)), 20, 56.);
  vec3 T = front ? mix(vec3(1.), a, .5) : mix(vec3(1.), paper, .34); /* light coming through the sheet */
  vec3 lit = uAmb * (.86 + .14 * dot(n, vec3(0., -1., 0.)) + .1 * n.z - .1) + uKey * s * (max(ndl, 0.) + max(-ndl, 0.) * .5 * T * vec3(1., .97, .92));
  lit *= 1.02 + .15 * dot((P.xy - uLC.xy) / uLR, normalize(uLD.xy)); lit = pow(max(lit * .95, 0.), vec3(1.55)); vec3 c = a * a * lit;
  float sp = pow(max(dot(n, normalize(uLD + V)), 0.), 38.); c += uKey * s * sp * (.035 + uGloss * .3) * step(0., ndl);
  c = sqrt(max(c, 0.)); c = mix(c, a, uFlat);
  if (uBeam > 0.) { float d = abs(uv.y - uScan); c += uBeamCol * uBeam * (exp(-d * 130.) * 1.3 + exp(-d * 11.) * .42) * (.35 + .65 * a); }
  c += (hash(gl_FragCoord.xy) - .5) / 200.;
  o = vec4(clamp(c, 0., 1.) * uAlpha, uAlpha);
}`;

  var GLOW_VS = `#version 300 es
precision highp float; in vec2 q; out vec2 uv; uniform vec2 uSize; uniform vec3 uPos; uniform mat3 uRot; ${CAM_FN}
void main() { uv = (q - .5) * 2.; gl_Position = project(uPos + uRot * vec3((q - .5) * uSize, 0.)); }`;
  var GLOW_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec3 uBeamCol; uniform float uBeam;
void main() { float x = smoothstep(1., .35, abs(uv.x)), y = abs(uv.y); o = vec4(uBeamCol * uBeam * x * (exp(-y * y * 9.) * .5 + exp(-y * 90.) * 1.6) * smoothstep(1., .6, y), 0.); }`;

  function rot(rx, ry, rz) { /* column-major, y down: positive rx tips the top away, positive ry turns the right edge away */
    var a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    /* R = Ry * Rx * Rz */
    var x = [1, 0, 0, 0, a, b, 0, -b, a], y = [c, 0, -d, 0, 1, 0, d, 0, c], z = [e, f, 0, -f, e, 0, 0, 0, 1];
    return mul(y, mul(x, z));
  }
  function mul(p, q) { var o = []; for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) o.push(p[r] * q[c * 3] + p[3 + r] * q[c * 3 + 1] + p[6 + r] * q[c * 3 + 2]); return o; }
  function apply(m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  function Studio(canvas) {
    var gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    var self = this, SM = Math.min(innerWidth, innerHeight) < 700 ? 1024 : 2048, W = 1, H = 1, dpr = 1, progs, grid, quad, shadow;
    this.canvas = canvas; this.ok = true; this.quality = 1; this.gpu = 0; this.samples = 0;

    function program(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      });
      gl.bindAttribLocation(p, 0, "q"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    function mesh(nx, ny) {
      var v = [], ix = [], x, y;
      for (y = 0; y <= ny; y++) for (x = 0; x <= nx; x++) v.push(x / nx, y / ny);
      for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { var a = y * (nx + 1) + x; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      return { vao: vao, n: ix.length };
    }
    function init() {
      progs = { depth: program(DEPTH_VS, DEPTH_FS), wall: program(WALL_VS, WALL_FS), paper: program(PAPER_VS, PAPER_FS), glow: program(GLOW_VS, GLOW_FS) };
      grid = mesh(26, 34); quad = mesh(1, 1);
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
      [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); shadow = { t: t, f: f };
    }
    init();
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic"), timer = gl.getExtension("EXT_disjoint_timer_query_webgl2"), query = null;
    this.timed = !!timer;
    /* How long the graphics card really needs for a frame (milliseconds), where the browser can tell us. */
    function clock() {
      if (!query || !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return !query;
      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) { var ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6; self.gpu = self.samples ? self.gpu * .85 + ms * .15 : ms; self.samples++; }
      gl.deleteQuery(query); query = null; return true;
    }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); self.ok = false; });
    canvas.addEventListener("webglcontextrestored", function () { query = null; init(); self.ok = true; if (self.onrestore) self.onrestore(); });

    this.resize = function (w, h, ratio) {
      W = w; H = h; dpr = ratio;
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
    };
    this.eye = function () { return Math.max(H, W * .62) * 1.75; };

    /* A page drawn on a 2D canvas becomes a texture. Call again with the old one to repaint it. */
    this.page = function (cv, old) {
      var t = old || gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      finish(); return t;
    };
    /* Repaint one part of a page. */
    this.patch = function (t, cv, x, y) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); };
    function finish() {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    this.free = function (t) { gl.deleteTexture(t); };

    function lightUniforms(u, L) {
      gl.uniform3fv(u.uLA, L.a); gl.uniform3fv(u.uLB, L.b); gl.uniform3fv(u.uLD, L.d); gl.uniform3fv(u.uLC, L.c); gl.uniform1f(u.uLR, L.r);
      if (u.uSoft) { gl.uniform1f(u.uSoft, L.soft); gl.uniform1f(u.uQ, self.quality); }
    }
    function sheetUniforms(u, s) {
      gl.uniform2f(u.uSize, s.w, s.h); gl.uniform3f(u.uPos, s.x, s.y, s.z); gl.uniformMatrix3fv(u.uRot, false, s.m);
      gl.uniform4f(u.uBend, s.curl || 0, s.wave || 0, s.flut || 0, s.phase || 0); gl.uniform1f(u.uDir, s.dir || 0);
    }

    /* scene: { sheets, light: {x,y,z,key,amb,soft}, wall: {r,g,b,a}, glow } */
    this.render = function (sc) {
      if (!self.ok || gl.isContextLost()) return;
      var timing = timer && clock(); if (timing) { query = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, query); }
      draw(sc); if (timing) gl.endQuery(timer.TIME_ELAPSED_EXT);
    };
    function draw(sc) {
      var l = sc.light, d = norm([l.x, l.y, l.z]), a = norm(cross([0, 1, 0], d)), b = cross(d, a);
      var L = { d: d, a: a, b: b, c: [W / 2, H / 2, 120], r: Math.max(W, H) * .82, soft: l.soft };
      var sheets = sc.sheets.filter(function (s) { return s.on !== false && s.tex; });
      sheets.forEach(function (s) { s.m = s.m0 || rot(s.rx || 0, s.ry || 0, s.rz || 0); });

      gl.bindVertexArray(grid.vao); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.f); gl.viewport(0, 0, SM, SM); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(progs.depth.p); lightUniforms(progs.depth.u, L);
      sheets.forEach(function (s) { if (s.shade === false) return; sheetUniforms(progs.depth.u, s); gl.drawElements(gl.TRIANGLES, grid.n, gl.UNSIGNED_SHORT, 0); });

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!sheets.length && !sc.glow) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shadow.t); gl.activeTexture(gl.TEXTURE0);
      var cam = [sc.cx == null ? W / 2 : sc.cx, sc.cy == null ? H / 2 : sc.cy, self.eye(), 0], u;

      if (sc.wall.a > .003) {
        gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quad.vao); u = progs.wall.u; gl.useProgram(progs.wall.p);
        lightUniforms(u, L); gl.uniform1i(u.uShadow, 1); gl.uniform4fv(u.uCam, cam); gl.uniform2f(u.uView, W, H);
        gl.uniform4f(u.uTone, sc.wall.r, sc.wall.g, sc.wall.b, sc.wall.a);
        gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, 0); gl.enable(gl.DEPTH_TEST);
      }

      u = progs.paper.u; gl.useProgram(progs.paper.p); gl.bindVertexArray(grid.vao); lightUniforms(u, L);
      gl.uniform1i(u.uShadow, 1); gl.uniform1i(u.uTex, 0); gl.uniform4fv(u.uCam, cam); gl.uniform2f(u.uView, W, H); gl.uniform3f(u.uEye, cam[0], cam[1], cam[2]);
      gl.uniform3fv(u.uKey, l.key); gl.uniform3fv(u.uAmb, l.amb); gl.uniform3fv(u.uBeamCol, sc.beam || [0, 0, 0]);
      sheets.sort(function (p, q) { return (p.alpha === undefined ? 1 : p.alpha) < 1 ? 1 : (q.alpha === undefined ? 1 : q.alpha) < 1 ? -1 : q.z - p.z; });
      sheets.forEach(function (s) {
        gl.bindTexture(gl.TEXTURE_2D, s.tex); sheetUniforms(u, s);
        gl.uniform1f(u.uFlat, s.flat || 0); gl.uniform1f(u.uGloss, s.gloss || 0); gl.uniform1f(u.uAlpha, s.alpha === undefined ? 1 : s.alpha);
        gl.uniform1f(u.uScan, s.scan === undefined ? 2 : s.scan); gl.uniform1f(u.uBeam, s.beam || 0); gl.uniform4fv(u.uHl, s.hl || [0, 0, 0, 0]);
        gl.drawElements(gl.TRIANGLES, grid.n, gl.UNSIGNED_SHORT, 0);
      });

      if (sc.glow && sc.glow.i > .003) { /* light bar: added on top of the page */
        var g = sc.glow; u = progs.glow.u; gl.useProgram(progs.glow.p); gl.bindVertexArray(quad.vao); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
        gl.uniform4fv(u.uCam, cam); gl.uniform2f(u.uView, W, H); gl.uniform2f(u.uSize, g.w, g.h); gl.uniform3f(u.uPos, g.x, g.y, g.z); gl.uniformMatrix3fv(u.uRot, false, g.m);
        gl.uniform3fv(u.uBeamCol, g.c); gl.uniform1f(u.uBeam, g.i); gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
      }
    }


    /* Which sheet is under this point? (corners only, close enough for grabbing) */
    this.hit = function (sheets, x, y) {
      var best = null, D = self.eye();
      sheets.forEach(function (s) {
        if (!s.m || s.on === false) return;
        var p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (k) {
          var v = apply(s.m, [k[0] * s.w / 2, k[1] * s.h / 2, 0]), f = D / (D - s.z - v[2]);
          return [W / 2 + (s.x + v[0] - W / 2) * f, H / 2 + (s.y + v[1] - H / 2) * f];
        }), pos = 0, neg = 0;
        for (var i = 0; i < 4; i++) { var a = p[i], b = p[(i + 1) % 4], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c > 0) pos++; else neg++; }
        if ((!pos || !neg) && (!best || s.z > best.z)) best = s;
      });
      return best;
    };
  }
  Studio.rot = rot; Studio.apply = apply; Studio.mul = mul;
  window.Studio = Studio;
})();
