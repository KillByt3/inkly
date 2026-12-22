/* Inkly website: what the paper does.
 * film:  sheets float over the headline, then one of them lands in the live editor
 * story: one scanned invoice is read, corrected, signed and turned into 12 formats
 * foot:  a pile of pages lands on the last screen */
(function () {
  "use strict";
  var root = document.documentElement, P = window.Papers, S = window.Studio, PI = Math.PI;
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ramp = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var out = function (t) { return 1 - Math.pow(1 - t, 4); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) root.classList.add("still");

  var st = null, canvas = null, W = 0, H = 0, now = 0, last = 0, started = 0, rtl = false, dark = false, dprMax = Math.min(devicePixelRatio || 1, 2);
  var mouse = { x: 0, y: 0, vx: 0, vy: 0, sx: 0, sy: 0, at: 0 }, grab = null, active = null;
  var film = $("film"), filmStage = $("filmStage"), hero = $("top"), demo = $("demoBox"), page = $("demoPage"), story = $("story"), storyStage = $("storyStage"), foot = $("foot");

  function light(k) {
    k = k === undefined ? 1 : k; /* 0: lights off, 1: studio */
    var hi = dark ? .94 : 1;
    return { x: rtl ? .52 : -.52, y: -.66, z: 1.02, soft: .3, key: [mix(.13, .87, k) * hi, mix(.15, .855, k) * hi, mix(.22, .825, k) * hi], amb: [mix(.055, .345, k) * hi, mix(.06, .36, k) * hi, mix(.09, .395, k) * hi] };
  }
  function wall(k) { return dark ? { r: 0, g: 0, b: .01, a: .62 * k } : { r: .05, g: .07, b: .15, a: .36 * k }; }

  /* ------------------------------------------------------------- the first screen */
  /* x, y: where it floats (part of the screen). w: width. e: which way it leaves. */
  var WIDE = {
    main: { x: .715, y: .5, z: 270, w: .44, rx: .2, ry: -.4, rz: .15, curl: .95, wave: -.34, dir: .42 },
    poster: { x: .945, y: .37, z: 70, w: .36, rx: -.08, ry: .4, rz: -.16, curl: -.95, wave: .25, dir: .85 },
    arabic: { x: .565, y: .925, z: 250, w: .28, rx: .42, ry: .34, rz: -.32, curl: 1.0, wave: -.25, dir: 1.2 },
    chart: { x: .55, ar: .595, y: .285, z: 105, w: .2, rx: -.3, ry: -.42, rz: .42, curl: 1.15, wave: .15, dir: .5 },
    form: { x: .95, y: .86, z: 330, w: .3, rx: .3, ry: .46, rz: .3, curl: -.95, wave: .3, dir: .2 },
    plan: { x: .79, y: 1.0, z: 110, w: .27, rx: .35, ry: .1, rz: -.12, curl: .9, wave: .1, dir: 1.3 }
  };
  /* On phones the pages fill the gap between the headline and the text: y and w are parts of that gap. */
  var TALL = {
    main: { x: .55, y: .51, z: 110, w: .56, rx: .14, ry: -.36, rz: .14, curl: .7, wave: -.26, dir: .35 },
    poster: { x: 1.0, y: .34, z: 30, w: .5, rx: -.1, ry: .4, rz: -.2, curl: -.7, wave: .2, dir: .9 },
    arabic: { x: .03, y: .69, z: 110, w: .34, rx: .4, ry: .35, rz: -.3, curl: .8, wave: -.2, dir: 1.2 },
    form: { x: 1.02, y: .73, z: 130, w: .32, rx: .3, ry: .45, rz: .3, curl: -.75, wave: .25, dir: .2 },
    chart: { x: .16, y: .3, z: 20, w: .34, rx: -.3, ry: -.35, rz: .32, curl: .8, wave: .1, dir: .5 }
  };
  var ORDER = ["main", "poster", "arabic", "chart", "form", "plan", "contract", "photo"], heroSheets = {}, F = null, filmP = 0, landed = null;

  function measureFilm() {
    var r = filmStage.getBoundingClientRect(), t = demo.style.transform; demo.style.transform = "none";
    var p = page.getBoundingClientRect(), d = demo.getBoundingClientRect(); demo.style.transform = t;
    var h = hero.querySelector("h1").getBoundingClientRect(), l = hero.querySelector(".lead").getBoundingClientRect(), o = hero.getBoundingClientRect().top;
    F = { gap: h.bottom - o, room: Math.max(120, l.top - h.bottom), x: p.left - r.left + p.width / 2, y: p.top - r.top + p.height / 2, w: p.width, h: p.height, top: d.top - r.top };
  }
  function filmProgress() { if (still) return 0; var r = film.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - filmStage.offsetHeight), 0, 1); }

  function spring(s, dt) { /* pointer wind, and being carried */
    var o = s.o || (s.o = { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0, vx: 0, vy: 0, vz: 0, vr: 0, vt: 0, vu: 0 });
    if (grab && grab.s === s) {
      var gx = mouse.x - grab.x, gy = mouse.y - grab.y, k = 1 - Math.exp(-dt * 13), px = o.x, py = o.y;
      o.x += (gx - o.x) * k; o.y += (gy - o.y) * k; o.z += (130 - o.z) * k * .5; o.vx = (o.x - px) / Math.max(dt, .004); o.vy = (o.y - py) / Math.max(dt, .004);
      o.t += (clamp(-o.vx / 1500, -.7, .7) - o.t) * k * .6; o.u += (clamp(o.vy / 1500, -.7, .7) - o.u) * k * .6; o.vt = o.vu = o.vr = o.vz = 0; return o;
    }
    if (mouse.at && now - mouse.at < .12 && s.p) {
      var dx = mouse.x - s.p[0], dy = mouse.y - s.p[1], f = Math.exp(-(dx * dx + dy * dy) / Math.pow(s.w * .75, 2)) * dt;
      o.vx += mouse.vx * f * 1.3; o.vy += mouse.vy * f * 1.3; o.vz += Math.hypot(mouse.vx, mouse.vy) * f * .5; o.vt -= mouse.vx * f * .006; o.vu += mouse.vy * f * .006; o.vr += (mouse.vx * dy - mouse.vy * dx) * f * -1e-5;
    }
    [["x", "vx", 9, 3.2], ["y", "vy", 9, 3.2], ["z", "vz", 9, 3.2], ["r", "vr", 10, 2.4], ["t", "vt", 14, 2.6], ["u", "vu", 14, 2.6]].forEach(function (a) { o[a[1]] += (-a[2] * o[a[0]] - a[3] * o[a[1]]) * dt; o[a[0]] += o[a[1]] * dt; });
    o.x = clamp(o.x, -900, 900); o.y = clamp(o.y, -900, 900); o.t = clamp(o.t, -1.1, 1.1); o.u = clamp(o.u, -1.1, 1.1);
    return o;
  }

  function drawFilm(p, t, dt) {
    var tall = W < 760 || W / H < .8, L = tall ? TALL : WIDE, unit = tall ? Math.min(F.room, W * .95) : Math.min(W * .62, H), m = rtl ? -1 : 1, list = [];
    var go = ease(ramp(p, .1, .74)), flat = ramp(p, .66, .82), base = L.main;
    demo.style.transform = "translate3d(0," + ((1 - ease(ramp(p, .08, .7))) * (H - F.top + 60)).toFixed(1) + "px,0)";
    var up = ramp(p, 0, .55); hero.style.transform = up ? "translate3d(0," + (-up * H * .95).toFixed(1) + "px,0)" : "none"; hero.style.visibility = up >= 1 ? "hidden" : "";
    var home = still || p >= .86; if (home !== landed) { landed = home; page.classList.toggle("away", !home); if (!home && heroSheets.main) repaintMain(); }
    var demoY = (1 - ease(ramp(p, .08, .7))) * (H - F.top + 60);

    ORDER.forEach(function (n, i) {
      var a = L[n], s = heroSheets[n]; if (!a || !s) return;
      var o = still ? { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0 } : spring(s, dt), q = still ? 1 : out(ramp(t, .1 + i * .085, 1.9 + i * .085)), d = 1 - q, f = still ? 0 : 1, live = n === "main" ? 1 - go : 1;
      s.on = true; s.alpha = 1; s.flat = 0;
      s.w = a.w * unit; s.h = s.w * s.ratio;
      s.x = (rtl ? 1 - (a.ar || a.x) : a.x) * W + Math.sin(t * .37 + i * 1.9) * 9 * f * live; s.y = (tall ? F.gap + a.y * F.room : a.y * H) + Math.sin(t * .51 + i * 2.3) * (tall ? 6 : 13) * f * live; s.z = a.z + Math.sin(t * .43 + i) * 14 * f * live;
      s.x += -mouse.sx * a.z * .055 * live + o.x * live; s.y += -mouse.sy * a.z * .045 * live + o.y * live; s.z += o.z * live;
      s.rx = a.rx + (Math.sin(t * .47 + i * 1.3) * .055 * f + mouse.sy * .07 + o.u) * live; s.ry = (a.ry) * m + (Math.sin(t * .39 + i * 2.1) * .07 * f - mouse.sx * .09 + o.t) * live; s.rz = a.rz * m + (Math.sin(t * .29 + i * .7) * .03 * f + o.r) * live;
      s.curl = a.curl * m + (Math.sin(t * .66 + i * 1.7) * .13 * f + clamp(o.t, -.6, .6) * .8) * live; s.wave = a.wave * m; s.dir = m > 0 ? a.dir : PI - a.dir; if (m < 0) s.curl = -s.curl; s.flut = (.035 + d * .22) * f * live; s.phase = t * 1.7 + i;
      if (d > .0005) { /* thrown in from above */
        s.x += d * W * (.42 + .09 * (i % 3)) * m; s.y -= d * H * (1.0 + .12 * (i % 4)); s.z += d * (620 + i * 40);
        s.rx -= d * (1.5 + i * .2); s.ry += d * (i % 2 ? 1.9 : -1.6); s.rz += d * (i % 2 ? -2.2 : 2.5); s.curl += d * .9;
      }
      if (n === "main") { /* and down onto the editor */
        s.x = mix(s.x, F.x, go); s.y = mix(s.y, F.y + demoY, go) - Math.sin(go * PI) * H * .05; s.z = mix(s.z, 0, go) + Math.sin(go * PI) * 150;
        s.w = mix(s.w, F.w, go); s.h = s.w * s.ratio; var r = 1 - go; s.rx = s.rx * r - Math.sin(go * PI) * .38; s.ry = s.ry * r + Math.sin(go * PI) * .22 * m; s.rz *= r; s.curl = s.curl * r + Math.sin(go * PI) * .5; s.wave *= r;
        s.flat = flat; if (p >= .86) { s.alpha = 1 - ramp(p, .86, .93); if (s.alpha <= 0) s.on = false; }
      } else {
        var e = ramp(p, .015 * i, .5 + .02 * i); e = e * e;
        if (e) { var dx = (a.x - base.x) || .1, dy = (a.y - base.y) || .1, l = Math.hypot(dx, dy); s.x += dx / l * m * e * W * .75; s.y += dy / l * e * H * .9 - e * H * .3; s.z += e * 420; s.rx += e * 1.1 * dy / l; s.rz += e * 1.2 * m * (i % 2 ? 1 : -1); if (e >= .98) s.on = false; }
      }
      s.p = [s.x, s.y]; list.push(s);
    });
    var a = heroSheets.main && heroSheets.main.on !== false ? (p >= .86 ? 1 - ramp(p, .86, .93) : 1) : 0;
    st.render({ sheets: list, light: light(), wall: wall(list.some(function (s) { return s.on; }) ? Math.max(a, .0) : 0) });
  }
  function repaintMain() { var c = P.demo(page, 1100), s = heroSheets.main; s.tex = st.page(c, s.tex); s.ratio = c.height / c.width; }

  /* ------------------------------------------------------------- the scroll story */
  var inv = null, fm = [], TW = 1448, scratch = document.createElement("canvas"), keys = {}, pills = [].slice.call(document.querySelectorAll("#stFmts .fmt")), steps = [].slice.call(story.querySelectorAll(".st")), sM = 0;
  /* u, v: the point of the page to look at. f: where on the screen it goes. k: how close. */
  var POSE = [
    [0, { rx: .58, ry: -.3, rz: -.42, curl: 1.25, wave: .3, dir: .45, u: .5, v: .5, f: .68, k: .93, z: 150 }],
    [.72, { rx: .5, ry: -.36, rz: -.34, curl: 1.1, wave: .2, dir: .45, u: .5, v: .5, f: .68, k: .97, z: 150 }],
    [1.12, { rx: .16, ry: -.46, rz: .05, curl: .4, wave: .06, dir: .2, u: .5, v: .5, f: .69, k: 1, z: 130 }],
    [1.92, { rx: .1, ry: -.2, rz: .03, curl: .3, wave: .05, dir: .2, u: .5, v: .52, f: .69, k: 1.02, z: 130 }],
    [2.24, { rx: .34, ry: -.42, rz: -.07, curl: .34, wave: 0, dir: .1, u: .77, v: .655, f: .82, k: 1.42, z: 90 }],
    [2.92, { rx: .26, ry: -.3, rz: -.05, curl: .3, wave: 0, dir: .1, u: .77, v: .66, f: .82, k: 1.47, z: 90 }],
    [3.2, { rx: .28, ry: .34, rz: .05, curl: -.34, wave: 0, dir: .1, u: .62, v: .72, f: .76, k: 1.42, z: 90 }],
    [3.92, { rx: .2, ry: .22, rz: .03, curl: -.3, wave: 0, dir: .1, u: .6, v: .72, f: .755, k: 1.44, z: 90 }],
    [4.12, { rx: .22, ry: -.34, rz: -.05, curl: .3, wave: 0, dir: .1, u: .36, v: .31, f: .7, k: 1.7, z: 90 }],
    [4.34, { rx: .2, ry: -.3, rz: -.05, curl: .3, wave: 0, dir: .1, u: .36, v: .32, f: .7, k: 1.7, z: 90 }],
    [4.52, { rx: .36, ry: -.24, rz: -.07, curl: .3, wave: 0, dir: .1, u: .33, v: .86, f: .7, k: 1.7, z: 90 }],
    [4.96, { rx: .3, ry: -.16, rz: -.05, curl: .3, wave: 0, dir: .1, u: .35, v: .86, f: .71, k: 1.65, z: 90 }]
  ];
  function pose(s) {
    for (var i = 0; i < POSE.length - 1 && POSE[i + 1][0] < s; i++);
    if (i >= POSE.length - 1) return Object.assign({}, POSE[POSE.length - 1][1]);
    var a = POSE[i], b = POSE[i + 1], t = ramp(s, a[0], b[0]), o = {}; t = b[0] - a[0] < .45 ? ease(t) : t;
    for (var k in a[1]) o[k] = mix(a[1][k], b[1][k], t); return o;
  }
  function paint(name, st2, key) { /* redraw one part of the invoice, only when it changed */
    if (keys[name] === key) return; keys[name] = key;
    var r = P.INV[name], f = TW / 1000, x = Math.floor(r[0] * f), y = Math.floor(r[1] * f), w = Math.min(TW - x, Math.ceil(r[2] * f)), h = Math.ceil(r[3] * f);
    scratch.width = w; scratch.height = h; var g = scratch.getContext("2d"); g.setTransform(f, 0, 0, f, -x, -y); g.textBaseline = "alphabetic"; P.invoice(g, st2); st.patch(inv.tex, scratch, x, y);
  }
  function makeInvoice() {
    TW = dprMax > 1.3 && Math.min(innerWidth, innerHeight) > 700 ? 2048 : innerWidth < 760 ? 1200 : 1448;
    inv = { tex: st.page(P.sheet(TW, P.H, function (g) { P.invoice(g, { total: "$507.00", ar: "", sign: 0 }); }), inv && inv.tex), ratio: P.H / 1000 }; keys = {};
  }
  function makeFormat(i) { var n = P.names[i]; fm[i] = { tex: st.page(P.sheet(innerWidth < 760 ? 440 : 620, P.H, P.formats[n])), ratio: P.H / 1000, name: n }; }

  function storyProgress() { var r = story.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1) * 6; }
  function drawStory(s, t) {
    var tall = W < 860, m = rtl ? -1 : 1, fx = W * .5, fy = tall ? H * .34 : H * .5, bw = tall ? Math.min(W * .66, H * .37) : Math.min(H * .61, W * .38);
    var cur = Math.min(5, Math.floor(s + .03)), lum = ease(ramp(s, 1.45, 2.05)), f = still ? 0 : 1;
    if (still) s = [.4, 1.5, 2.88, 3.9, 4.95, 5.7][cur];
    if (still) lum = cur > 0 ? 1 : 0;
    steps.forEach(function (el, i) { el.classList.toggle("on", i === cur); el.classList.toggle("past", i < cur); });
    storyStage.style.setProperty("--lum", lum.toFixed(3)); storyStage.classList.toggle("lit", lum > .5); $("stBar").style.transform = "scaleX(" + (s / 6).toFixed(4) + ")";
    if (!inv) return;

    /* what is on the page right now */
    var d = ramp(s, 2.3, 2.46), w = ramp(s, 2.5, 2.76), total = w > 0 ? "$705.00".slice(0, 1 + Math.round(w * 6)) : "$507.00".slice(0, 7 - Math.round(d * 6)), car = s > 2.26 && s < 2.86, sel = s > 2.2 && s < 2.94;
    paint("total", { total: total, caretTotal: car, sel: sel ? 1 : 0, ar: "", sign: 0 }, total + car + sel);
    var n = Math.round(ramp(s, 3.2, 3.78) * P.ARLINE.length), ac = s > 3.14 && s < 3.86;
    paint("ar", { total: "", ar: P.ARLINE.slice(0, n), caretAr: ac, sign: 0 }, n + "" + ac);
    var g = Math.round(ramp(s, 4.54, 4.9) * 60) / 60; paint("sign", { total: "", ar: "", sign: g }, g);

    var a = pose(s); if (!tall) { fx = W * a.f; if (rtl) { /* the copy is on the right: keep the whole page in view on the left */ var near = ramp(a.k, 1.05, 1.3); if (a.u < .5) a.k *= 1 - .12 * near; fx = mix(W - fx, W * .045 + a.u * a.k * bw, near); } } else { var full = ramp(a.k, 1.05, 1.3); a.k = mix(a.k, Math.min(W * .95, H * .5) / bw, full); a.u = mix(a.u, .5, full); a.z = mix(a.z, 40, full); } var e = ease(ramp(s, 5.0, 5.3)), fan = ease(ramp(s, 5.27, 5.62)), spin = ramp(s, 5.3, 6) * 2 * PI * .9, list = [];
    inv.w = bw * a.k; inv.h = inv.w * inv.ratio; inv.rx = a.rx - mouse.sy * .05 + Math.sin(t * .5) * .012 * f; inv.ry = a.ry * m - mouse.sx * .07 + Math.sin(t * .4) * .02 * f; inv.rz = a.rz * m; inv.curl = a.curl + Math.sin(t * .6) * .03 * f; inv.wave = a.wave; inv.dir = m > 0 ? a.dir : PI - a.dir; if (m < 0) inv.curl = -inv.curl;
    var M = S.rot(inv.rx, inv.ry, inv.rz), q = S.apply(M, [(a.u - .5) * inv.w, (a.v - .5) * inv.h, 0]);
    inv.x = fx - q[0]; inv.y = fy - q[1]; inv.z = a.z - q[2] + 40 * Math.sin(ramp(s, .6, 1.2) * PI);
    var o = ramp(s, 1.16, 1.84); inv.scan = o >= 1 ? 2 : o; inv.beam = still ? 0 : ramp(o, 0, .05) * (1 - ramp(o, .95, 1)); inv.hl = [.07, 440 / P.H, 42 / P.H, .07 + ease(ramp(s, 4.16, 4.34)) * .348]; if (s < 4.16) inv.hl[3] = 0;
    inv.on = true; inv.t0 = inv.t0 || inv.tex; list.push(inv);

    /* the page turns once and comes back as a deck of twelve, then the deck fans open into a ring */
    var front = -1;
    if (e > 0) {
      var rw = bw * (tall ? .5 : .4), R = tall ? rw * 1.75 : rw * 2.12, best = -2, cxr = tall ? fx : W * (rtl ? .285 : .715), cy = fy + (tall ? 6 : 0), bend = -mix(rw / R, .34, fan);
      for (var i = 0; i < 12; i++) {
        var ang = -(i / 12) * 2 * PI * fan + spin, c = Math.cos(ang), sheet = i ? fm[i] : inv; if (c > best) { best = c; front = i; } if (!sheet) continue;
        var lift = (11 - i) * 3 * (1 - fan), X = cxr + Math.sin(ang) * (R + lift) * m, Y = cy + c * R * .17 - R * .04, Z = 120 + (c - 1) * R * .9 + R * .35 + c * lift;
        if (i) { sheet.on = e > .985; sheet.w = rw; sheet.h = rw * sheet.ratio; sheet.x = X; sheet.y = Y; sheet.z = Z; sheet.rx = .13; sheet.ry = ang * m; sheet.rz = 0; sheet.curl = bend; sheet.dir = 0; sheet.gloss = .2; list.push(sheet); }
        else { inv.w = mix(inv.w, rw, e); inv.h = inv.w * inv.ratio; inv.x = mix(inv.x, X, e); inv.y = mix(inv.y, Y, e); inv.z = mix(inv.z, Z, e) + Math.sin(e * PI) * 90; inv.rx = mix(inv.rx, .13, e); inv.ry = mix(inv.ry, ang * m, e) + e * 2 * PI * m; inv.rz *= 1 - e; inv.curl = mix(inv.curl, bend, e); inv.dir = inv.dir * (1 - e); }
      }
      if (fan < .2) front = 0; /* still a deck, with the PDF on top */
      if (e > .5 && fm[0]) { inv.tex = fm[0].tex; inv.hl = [0, 0, 0, 0]; } else inv.tex = inv.t0;
    } else inv.tex = inv.t0;
    if (front !== sM) { sM = front; pills.forEach(function (p, i) { p.classList.toggle("on", i === front); }); }
    pills.length && $("stFmts").style.setProperty("--in", ramp(s, 5.05, 5.3));

    var glow = null;
    if (inv.beam > 0) { var by = S.apply(M, [0, (o - .5) * inv.h, 16]); glow = { x: inv.x + by[0], y: inv.y + by[1], z: inv.z + by[2], w: inv.w * 1.7, h: inv.h * .5, m: M, c: [.42, .58, 1], i: inv.beam * (1 - .55 * lum) }; }
    st.render({ sheets: list, light: light(lum), wall: wall(lum * (1 - e * .45)), beam: [.62, .76, 1.1], glow: glow });
    inv.tex = inv.t0;
  }

  /* ------------------------------------------------------------- the last screen */
  var PILE = [["photo", .94, .2, .3, .2], ["plan", .6, .86, .28, -.42], ["contract", .83, .98, .3, .34], ["chart", .985, .72, .3, -.24], ["form", .7, .42, .27, .5], ["arabic", .88, .5, .32, -.16], ["poster", .73, .72, .33, .12]];
  var PILE_T = [["plan", .06, .7, .36, -.3], ["contract", .97, .7, .38, .3], ["form", .46, .7, .36, .2], ["arabic", .24, .65, .37, -.17], ["poster", .72, .65, .4, .13]], footT = 0;
  function drawFoot(t, dt, seen) {
    if (seen) footT += dt; var tall = W < 760, L = tall ? PILE_T : PILE, unit = tall ? Math.min(W, H * .62) : Math.min(W * .62, H), m = rtl ? -1 : 1, list = [];
    L.forEach(function (a, i) {
      var h = heroSheets[a[0]]; if (!h) return; var s = h.f || (h.f = { tex: h.tex, ratio: h.ratio }), q = still ? 1 : out(ramp(footT, .12 + i * .2, 1.5 + i * .2)), d = 1 - q, o = still ? { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0 } : spring(s, dt);
      s.tex = h.tex; s.w = a[3] * unit; s.h = s.w * s.ratio; s.on = q > 0 || still;
      s.x = (rtl ? 1 - a[1] : a[1]) * W + d * W * .3 * m * (i % 2 ? 1 : -.4) + o.x; s.y = a[2] * H - d * H * .5 + o.y; s.z = 12 + i * 24 + d * 760 + Math.abs(o.z);
      s.rx = -d * 1.3 + o.u * .5; s.ry = d * (i % 2 ? 1 : -1.2) + o.t * .5; s.rz = a[4] * m + d * (i % 2 ? 1.4 : -1.6) + o.r; s.curl = .13 + d * .9 + Math.abs(o.t) * .6; s.wave = .02; s.dir = .3 + i * .5; s.flut = d * .2; s.phase = t * 2 + i;
      s.p = [s.x, s.y]; list.push(s);
    });
    st.render({ sheets: list, light: light(), wall: wall(1) });
  }

  /* ------------------------------------------------------------- running it */
  var stages = [[film, filmStage], [story, storyStage], [foot, foot]], prog = { film: 0, story: 0 }, ready = false, frozen = false;
  function inView(el, pad) { var r = el.getBoundingClientRect(); return r.bottom > -(pad || 0) && r.top < innerHeight + (pad || 0); }
  function use(stage) {
    if (active === stage) return; active = stage; if (canvas.parentNode !== stage) stage.insertBefore(canvas, stage.firstChild); size(true);
  }
  function size(force) {
    var w = active ? active.clientWidth : innerWidth, h = active === foot ? foot.offsetHeight : active && active === filmStage ? Math.min(innerHeight, filmStage.offsetHeight) : innerHeight, r = ratio();
    if (!force && w === W && h === H) return; W = w; H = h; st.resize(W, H, r);
  }
  function measure() { if (!st) return; size(true); measureFilm(); }

  function frame(ms) {
    requestAnimationFrame(frame); var dt = clamp((ms - last) / 1000, 0, .05); last = ms; if (!ready || frozen || document.hidden) return;
    var real = ms / 1000; if (!started) started = real; now = real - started; step(dt);
    adapt(real);
  }
  /* Slow graphics: draw fewer pixels and fewer shadow samples, but never so few that the paper looks blurry.
   * A slow frame rate alone proves nothing (battery saver, a busy tab), so a step that does not help is undone. */
  var level = 0, sum = 0, count = 0, prev = 0, trial = 0, settled = false, raised = 0;
  function ratio() { return Math.max(dprMax * [1, .84, .7, .55][level], Math.min(dprMax, .85)); }
  function setLevel(n) { level = n; st.quality = [1, .7, .55, .45][n]; st.samples = 0; sum = count = 0; size(true); }
  function adapt(real) {
    if (st.timed) {
      if (st.samples < 24) return;
      if (st.gpu > 10 && level < 3) setLevel(level + 1); else if (st.gpu < 3.5 && level && raised < 2) { raised++; setLevel(level - 1); } else st.samples = 1;
      return;
    }
    var d = real - prev; prev = real; if (settled || d > .25 || d <= 0) return; sum += d; if (++count < 50) return;
    var avg = sum / count; sum = count = 0;
    if (trial) { if (avg > trial * .9) { settled = true; setLevel(level - 1); } trial = 0; return; }
    if (avg > .022 && level < 3) { trial = avg; setLevel(level + 1); }
  }
  function step(dt) {
    var k = still ? 1 : 1 - Math.exp(-dt * 9); mouse.sx += (mouse.nx - mouse.sx || 0) * (1 - Math.exp(-dt * 4)); mouse.sy += (mouse.ny - mouse.sy || 0) * (1 - Math.exp(-dt * 4));
    prog.film += (filmProgress() - prog.film) * k; prog.story += (storyProgress() - prog.story) * k;
    if (inView(story) && !(inView(film) && prog.film < .93)) { use(storyStage); drawStory(prog.story, now); }
    else if (inView(film)) { use(filmStage); drawFilm(prog.film, now, dt); }
    else if (inView(foot)) { use(foot); drawFoot(now, dt, inView(foot, -foot.offsetHeight * .35)); }
    mouse.vx *= Math.exp(-dt * 9); mouse.vy *= Math.exp(-dt * 9);
  }

  /* ------------------------------------------------------------- pointer */
  function local(e) { var r = active.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || still || !active) return;
    var p = local(e), t = performance.now(), d = Math.max(4, t - (mouse.ms || 0)) / 1000; mouse.ms = t;
    if (mouse.at && d < .2) { mouse.vx = clamp(mouse.vx * .6 + (p[0] - mouse.x) / d * .4, -2600, 2600); mouse.vy = clamp(mouse.vy * .6 + (p[1] - mouse.y) / d * .4, -2600, 2600); }
    mouse.x = p[0]; mouse.y = p[1]; mouse.at = now; mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
    if (!grab && active !== storyStage) { var over = pick(e, p); active.classList.toggle("can-grab", !!over); }
  }, { passive: true });
  function pick(e, p) {
    if (e.target.closest && e.target.closest("a,button,input,textarea,.demo-box,[contenteditable]")) return null;
    var L = active === foot ? PILE.concat(PILE_T).map(function (a) { return heroSheets[a[0]] && heroSheets[a[0]].f; }) : prog.film < .06 ? ORDER.map(function (n) { return heroSheets[n]; }) : [];
    return st.hit(L.filter(Boolean), p[0], p[1]);
  }
  addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button || still || !active || active === storyStage) return;
    var p = local(e), s = pick(e, p); if (!s) return; e.preventDefault(); s.o = s.o || { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0, vx: 0, vy: 0, vz: 0, vr: 0, vt: 0, vu: 0 }; grab = { s: s, x: p[0] - s.o.x, y: p[1] - s.o.y }; root.classList.add("grabbing");
  });
  function drop() { if (grab) { grab = null; root.classList.remove("grabbing"); } }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop); addEventListener("blur", drop);

  /* ------------------------------------------------------------- start */
  function build() {
    var wide = innerWidth >= 760, tw = wide ? 860 : 560;
    var img = new Image(); img.onload = function () { if (heroSheets.photo) heroSheets.photo.tex = st.page(P.sheet(tw, P.H, P.hero.photo(img)), heroSheets.photo.tex); repaintMain(); }; img.src = "assets/bay.webp";
    ORDER.forEach(function (n) {
      if (n === "main") { var c = P.demo(page, wide ? 1100 : 760); heroSheets.main = { tex: st.page(c, heroSheets.main && heroSheets.main.tex), ratio: c.height / c.width, gloss: .05 }; }
      else heroSheets[n] = { tex: st.page(P.sheet(tw, P.H, n === "photo" ? P.hero.photo(null) : P.hero[n])), ratio: P.H / 1000, gloss: n === "poster" || n === "photo" ? .35 : .08 };
    });
  }
  var warmed = false;
  function warm() { /* the story's pages are drawn just before they are needed */
    if (warmed || !st) return; warmed = true; makeInvoice(); var i = 0;
    (function next() { if (i >= 12) return; makeFormat(i++); setTimeout(next, 30); })();
  }
  function start() {
    try { canvas = document.createElement("canvas"); canvas.className = "studio"; canvas.setAttribute("aria-hidden", "true"); st = new S(canvas); }
    catch (e) { root.classList.add("flatland"); root.classList.remove("threed"); page.classList.remove("away"); return; }
    root.classList.add("threed"); theme(); st.onrestore = function () { heroSheets = {}; fm = []; inv = null; warmed = false; build(); warm(); };
    active = filmStage; filmStage.insertBefore(canvas, filmStage.firstChild); measure(); prog.film = filmProgress(); prog.story = storyProgress();
    Promise.all([document.fonts.load('700 40px "Mona Sans"'), document.fonts.load('800 expanded 40px "Mona Sans"'), document.fonts.load("700 40px Alexandria", "حبر")]).catch(function () {}).then(function () {
      build(); measureFilm(); ready = true;
      if (!still && "IntersectionObserver" in window) new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); warm(); } }, { rootMargin: "160% 0px" }).observe(story); else warm();
      setTimeout(warm, 3500);
    });
    requestAnimationFrame(frame);
    addEventListener("resize", measure); if (window.ResizeObserver) new ResizeObserver(function () { if (F) measureFilm(); }).observe(demo);
  }
  function theme() { rtl = root.dir === "rtl"; dark = root.getAttribute("data-theme") === "dark"; }

  window.Scenes = { start: start, refresh: function () { theme(); if (st) requestAnimationFrame(measure); }, repaint: function () { if (st && heroSheets.main) repaintMain(); },
    /* for testing: draw one exact moment */
    at: function (t, dt) { frozen = true; now = t; prog.film = filmProgress(); prog.story = storyProgress(); footT = Math.max(footT, dt ? 9 : 0); step(.0001); }, play: function () { frozen = false; }, still: still };
})();
