/* Inkly website: what the paper does. It is one sheet all the way down the page.
 * film:   it floats beside the features, then lands in the live editor
 * flight: it lifts out of the editor, turns over, and its other side is a scanned invoice
 * story:  the invoice is read, corrected, signed and turned into 12 formats */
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
  var film = $("film"), filmStage = $("filmStage"), feats = $("feats"), fts = [].slice.call(document.querySelectorAll("#ftList .ft")), demo = $("demoBox"), page = $("demoPage"), story = $("story"), storyStage = $("storyStage"), sky = document.createElement("div");

  function light(k) {
    k = k === undefined ? 1 : k; /* 0: lights off, 1: studio */
    var hi = dark ? .94 : 1;
    return { x: rtl ? .52 : -.52, y: -.66, z: 1.02, soft: .3, key: [mix(.13, .87, k) * hi, mix(.15, .855, k) * hi, mix(.22, .825, k) * hi], amb: [mix(.055, .345, k) * hi, mix(.06, .36, k) * hi, mix(.09, .395, k) * hi] };
  }
  function wall(k) { return dark ? { r: 0, g: 0, b: .01, a: .62 * k } : { r: .05, g: .07, b: .15, a: .36 * k }; }

  /* ------------------------------------------------------------- the features, and landing in the editor */
  /* The sheet fills the space the words leave free. x and w are parts of that space, y is a part of its height.
   * On tall screens it hangs between the title and the list. A turned sheet is about 1.6 times as high as w. */
  var WIDE = { x: .55, y: .51, z: 170, w: .66, rx: .2, ry: -.4, rz: .13, curl: .95, wave: -.34, dir: .42 };
  var TALL = { y: .5, z: 90, w: .57, rx: .14, ry: -.36, rz: .12, curl: .7, wave: -.26, dir: .35 };
  /* a small turn for each feature: tip, turn, lean, curl */
  var TURN = [[0, 0, 0, 0], [.16, .62, -.24, -.5], [-.16, .16, -.05, .35], [.1, .74, -.3, -.9]];
  var DWELL = .4, main = null, F = null, landed = null, turn = [0, 0, 0, 0], feat = -1;

  function measureFilm() {
    var r = filmStage.getBoundingClientRect(), t = demo.style.transform, u = feats.style.transform; demo.style.transform = feats.style.transform = "none";
    var p = page.getBoundingClientRect(), d = demo.getBoundingClientRect(), h = feats.querySelector("h2").getBoundingClientRect(), l = $("ftList").getBoundingClientRect(); demo.style.transform = t; feats.style.transform = u;
    F = { free: rtl ? l.left - r.left : r.right - l.right, gap: h.bottom - r.top, room: Math.max(110, l.top - h.bottom), x: p.left - r.left + p.width / 2, y: p.top - r.top + p.height / 2, w: p.width, h: p.height, top: d.top - r.top };
  }
  function filmProgress() { if (still) return 0; var r = film.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - filmStage.offsetHeight), 0, 1); }
  function enterProgress() { return still ? 1 : ramp(1 - film.getBoundingClientRect().top / innerHeight, .28, 1); }
  /* The page in the editor is real HTML. The sheet takes its place whenever it is moving. */
  function setHome(home) { if (home === landed) return; landed = home; page.classList.toggle("away", !home); if (!home) refreshMain(); }
  /* It is only drawn again when something on it has changed, because drawing it takes a moment. */
  var stale = false, watcher = window.MutationObserver ? new MutationObserver(note) : null;
  function note(list) { if (list.some(function (m) { return m.target !== page; })) stale = true; }
  function refreshMain() { if (watcher) note(watcher.takeRecords()); if (stale || !watcher) repaintMain(); }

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
    var tall = W < 760 || W / H < .8, a = tall ? TALL : WIDE, m = rtl ? -1 : 1, s = main, f = still ? 0 : 1, q = ramp(p, DWELL, 1);
    var go = ease(ramp(q, .02, .74)), live = 1 - go, up = ramp(q, 0, .5), demoY = still ? 0 : (1 - ease(ramp(q, 0, .7))) * (H - F.top + 60);
    demo.style.transform = still ? "none" : "translate3d(0," + demoY.toFixed(1) + "px,0)";
    feats.style.transform = up ? "translate3d(0," + (-up * H).toFixed(1) + "px,0)" : ""; feats.style.visibility = q >= .6 ? "hidden" : "";
    var n = still ? 0 : Math.min(3, Math.floor(ramp(p, 0, DWELL) * 4)); if (n !== feat) { feat = n; fts.forEach(function (el, i) { el.classList.toggle("on", still || i === n); }); }
    setHome(still || q >= .86); if (!s) return;

    var o = still ? { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0 } : spring(s, dt), d = 1 - out(prog.enter), T = TURN[n], c = 1 - Math.exp(-dt * 3.2);
    for (var i = 0; i < 4; i++) turn[i] = frozen ? T[i] : turn[i] + (T[i] - turn[i]) * c;
    s.on = d < .985; s.alpha = 1; s.w = tall ? a.w * Math.min(F.room, W * .95) : Math.min(a.w * F.free, H * .5); s.h = s.w * s.ratio;
    s.x = tall ? W * .5 : W - a.x * F.free; if (rtl) s.x = W - s.x; s.y = tall ? F.gap + a.y * F.room : a.y * H; s.z = a.z;
    s.x += (Math.sin(t * .37) * 9 * f - mouse.sx * a.z * .07 + o.x) * live; s.y += (Math.sin(t * .51) * (tall ? 6 : 13) * f - mouse.sy * a.z * .06 + o.y) * live; s.z += (Math.sin(t * .43) * 14 * f + o.z) * live;
    s.rx = a.rx + (turn[0] + Math.sin(t * .47) * .055 * f + mouse.sy * .07 + o.u) * live; s.ry = a.ry * m + (turn[1] * m + Math.sin(t * .39) * .07 * f - mouse.sx * .09 + o.t) * live; s.rz = a.rz * m + (turn[2] * m + Math.sin(t * .29) * .03 * f + o.r) * live;
    s.curl = a.curl * m + (turn[3] * m + Math.sin(t * .66) * .13 * f + clamp(o.t, -.6, .6) * .8) * live; s.wave = a.wave * m; s.dir = m > 0 ? a.dir : PI - a.dir; if (m < 0) s.curl = -s.curl; s.flut = (.035 + d * .22) * f * live; s.phase = t * 1.7;
    if (d > .0005) { /* it comes in from the side as this screen comes up */
      s.x += d * W * .5 * m; s.y += d * H * .2; s.z += d * 420; s.rx -= d * .9; s.ry -= d * 1.7 * m; s.rz += d * 1.9 * m; s.curl += d * .9;
    }
    /* and down onto the editor */
    var arc = Math.sin(go * PI); s.x = mix(s.x, F.x, go); s.y = mix(s.y, F.y + demoY, go) - arc * H * .05; s.z = mix(s.z, 0, go) + arc * 150;
    s.w = mix(s.w, F.w, go); s.h = s.w * s.ratio; s.rx = s.rx * live - arc * .38; s.ry = s.ry * live + arc * .22 * m; s.rz *= live; s.curl = s.curl * live + arc * .5; s.wave *= live;
    s.flat = ramp(q, .66, .82); if (q >= .86) { s.alpha = 1 - ramp(q, .86, .93); if (s.alpha <= 0) s.on = false; }
    s.p = [s.x, s.y];
    st.render({ sheets: [s], light: light(), wall: wall(s.alpha) });
  }

  /* ------------------------------------------------------------- out of the editor, into the story */
  function flyProgress() { return still ? 0 : ramp(1 - story.getBoundingClientRect().top / innerHeight, .05, 1); }
  /* f: 0 lying in the editor, 1 where the story wants the invoice. inv already holds that last pose.
   * Seen from behind, the same sheet is: half a turn more, with tip, lean, curl and direction mirrored. */
  function carry(f, t) {
    var g = ease(f), arc = Math.sin(f * PI), m = rtl ? -1 : 1, r = page.getBoundingClientRect(), w = mix(r.width, inv.w, g);
    var b = { w: w, h: w * mix(main.ratio, inv.ratio, g), x: mix(r.left + r.width / 2, inv.x, g), y: mix(r.top + r.height / 2, inv.y, 1 - Math.pow(1 - f, 3)), z: mix(0, inv.z, g) + arc * H * .16,
      rx: inv.rx * g + arc * .22, ry: inv.ry * g + PI * m * (1 - ease(ramp(f, .08, .88))), rz: inv.rz * g, curl: inv.curl * g - arc * .55 * m, wave: inv.wave * g, dir: inv.dir, flut: arc * .07, phase: t * 1.7, on: true };
    var n = S.apply(S.rot(b.rx, b.ry, b.rz), [0, 0, 1]);
    if (n[0] * (W / 2 - b.x) + n[1] * (H / 2 - b.y) + n[2] * (st.eye() - b.z) > 0) return Object.assign(inv, b);
    b.ry += PI * m; b.rx = -b.rx; b.rz = -b.rz; b.curl = -b.curl; b.dir = -b.dir; b.flut = -b.flut; b.alpha = 1; b.flat = 1 - ramp(f, 0, .16);
    return Object.assign(main, b);
  }
  function sharp() { return innerWidth >= 760 ? 1100 : 760; }
  function repaintMain() { var s = main; if (!s) return; stale = false; var c = P.demo(page, sharp()); s.tex = st.page(c, s.tex); s.ratio = c.height / c.width; }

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
  function drawStory(s, t, fly) {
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
    inv.on = true; inv.flut = 0; inv.t0 = inv.t0 || inv.tex;
    var away = fly < 1 && main; list.push(away ? carry(fly, t) : inv);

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
    st.render({ sheets: list, light: light(away ? 1 - ramp(fly, .3, .9) : lum), wall: wall(away ? 1 - ramp(fly, .25, .8) : lum * (1 - e * .45)), beam: [.62, .76, 1.1], glow: glow });
    inv.tex = inv.t0;
  }

  /* ------------------------------------------------------------- running it */
  var prog = { film: 0, story: 0, enter: 0, fly: 0 }, ready = false, frozen = false;
  function inView(el, pad) { var r = el.getBoundingClientRect(); return r.bottom > -(pad || 0) && r.top < innerHeight + (pad || 0); }
  function use(stage) {
    if (active === stage) return; active = stage; if (canvas.parentNode !== stage) stage.insertBefore(canvas, stage.firstChild); size(true);
  }
  function size(force) {
    var w = active ? active.clientWidth : innerWidth, h = active && active === filmStage ? Math.min(innerHeight, filmStage.offsetHeight) : innerHeight, r = ratio();
    if (!force && w === W && h === H) return; if (w !== W) stale = true; W = w; H = h; st.resize(W, H, r);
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
    prog.film += (filmProgress() - prog.film) * k; prog.story += (storyProgress() - prog.story) * k; prog.enter += (enterProgress() - prog.enter) * k;
    var fly = flyProgress(); prog.fly = Math.abs(fly - prog.fly) < .0008 ? fly : prog.fly + (fly - prog.fly) * k;
    if (still ? inView(story) && !inView(feats) : prog.fly > .002 && (inView(story) || inView(page))) { /* in the air it is in front of both screens, then it belongs to the story */
      if (!still) { setHome(false); demo.style.transform = "translate3d(0,0,0)"; feats.style.visibility = "hidden"; } use(!still && story.getBoundingClientRect().top > 0 ? sky : storyStage); drawStory(prog.story, now, still ? 1 : prog.fly);
    } else if (inView(film)) { use(filmStage); drawFilm(prog.film, now, dt); }
    else if (active === sky) use(filmStage);
    mouse.vx *= Math.exp(-dt * 9); mouse.vy *= Math.exp(-dt * 9);
  }

  /* ------------------------------------------------------------- pointer */
  function local(e) { var r = active.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || still || !active) return;
    var p = local(e), t = performance.now(), d = Math.max(4, t - (mouse.ms || 0)) / 1000; mouse.ms = t;
    if (mouse.at && d < .2) { mouse.vx = clamp(mouse.vx * .6 + (p[0] - mouse.x) / d * .4, -2600, 2600); mouse.vy = clamp(mouse.vy * .6 + (p[1] - mouse.y) / d * .4, -2600, 2600); }
    mouse.x = p[0]; mouse.y = p[1]; mouse.at = now; mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
    if (!grab && active === filmStage) { var over = pick(e, p); active.classList.toggle("can-grab", !!over); }
  }, { passive: true });
  function pick(e, p) {
    if (e.target.closest && e.target.closest("a,button,input,textarea,.demo-box,[contenteditable]")) return null;
    return active === filmStage && prog.film < DWELL * 1.05 && main ? st.hit([main], p[0], p[1]) : null;
  }
  addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button || still || active !== filmStage) return;
    var p = local(e), s = pick(e, p); if (!s) return; e.preventDefault(); s.o = s.o || { x: 0, y: 0, z: 0, r: 0, t: 0, u: 0, vx: 0, vy: 0, vz: 0, vr: 0, vt: 0, vu: 0 }; grab = { s: s, x: p[0] - s.o.x, y: p[1] - s.o.y }; root.classList.add("grabbing");
  });
  function drop() { if (grab) { grab = null; root.classList.remove("grabbing"); } }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop); addEventListener("blur", drop);

  /* ------------------------------------------------------------- start */
  function build() {
    var img = page.querySelector(".img img"); if (img && !img.complete) img.addEventListener("load", repaintMain, { once: true });
    var c = P.demo(page, sharp()); stale = false; main = { tex: st.page(c), ratio: c.height / c.width, gloss: .05 };
  }
  var warmed = false;
  function warm() { /* the story's pages are drawn just before they are needed */
    if (warmed || !st) return; warmed = true; makeInvoice(); var i = 0;
    (function next() { if (i >= 12) return; makeFormat(i++); setTimeout(next, 30); })();
  }
  function start() {
    try { canvas = document.createElement("canvas"); canvas.className = "studio"; canvas.setAttribute("aria-hidden", "true"); st = new S(canvas); }
    catch (e) { root.classList.add("flatland"); root.classList.remove("threed"); page.classList.remove("away"); return; }
    if (watcher) watcher.observe(page, { subtree: true, childList: true, characterData: true, attributes: true });
    root.classList.add("threed"); theme(); st.onrestore = function () { main = null; fm = []; inv = null; warmed = false; build(); warm(); };
    sky.className = "sky"; sky.setAttribute("aria-hidden", "true"); document.body.appendChild(sky); active = filmStage; filmStage.insertBefore(canvas, filmStage.firstChild); measure(); sync();
    Promise.all([document.fonts.load('700 40px Bricolage'), document.fonts.load("700 40px Alexandria", "حبر")]).catch(function () {}).then(function () {
      build(); measureFilm(); ready = true;
      if (!still && "IntersectionObserver" in window) new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); warm(); } }, { rootMargin: "160% 0px" }).observe(story); else warm();
      setTimeout(warm, 3500);
    });
    requestAnimationFrame(frame);
    addEventListener("resize", measure); if (window.ResizeObserver) new ResizeObserver(function () { if (F) measureFilm(); }).observe(demo);
  }
  function sync() { prog.film = filmProgress(); prog.story = storyProgress(); prog.enter = enterProgress(); prog.fly = flyProgress(); }
  function theme() { rtl = root.dir === "rtl"; dark = root.getAttribute("data-theme") === "dark"; }

  window.Scenes = { start: start, refresh: function () { theme(); stale = true; if (st) requestAnimationFrame(measure); }, measure: function () { if (F) measureFilm(); }, repaint: function () { if (st) repaintMain(); },
    /* for testing: draw one exact moment */
    at: function (t) { frozen = true; now = t; sync(); step(.0001); step(.0001); }, play: function () { frozen = false; }, still: still };
})();
