/* Inkly website: the documents that fly around the page.
 * Every page is drawn here with a 2D canvas, in a space 1000 units wide. */
(function () {
  "use strict";
  var SANS = '"Mona Sans", "Segoe UI", sans-serif', AR = 'Alexandria, "Segoe UI", Tahoma, sans-serif', MONO = 'Consolas, "Cascadia Mono", "SF Mono", Menlo, monospace', SERIF = 'Georgia, "Times New Roman", serif';
  var INK = "#14151a", BLUE = "#1d2ff2", PI = Math.PI, H = 1414;

  function sheet(w, h, fn) {
    var c = document.createElement("canvas"); c.width = w; c.height = Math.round(w * h / 1000);
    var g = c.getContext("2d"); g.scale(w / 1000, w / 1000); g.fillStyle = "#fff"; g.fillRect(0, 0, 1000, h); g.textBaseline = "alphabetic"; fn(g); return c;
  }
  /* text: t(g, "Hello", x, y, size, { w: weight, c: colour, s: stretch, l: letter spacing in em, f: family, a: align, rtl }) */
  function t(g, s, x, y, z, o) {
    o = o || {};
    g.font = (o.i ? "italic " : "") + (o.w || 400) + " " + (o.s ? o.s + " " : "") + z + "px " + (o.f || SANS);
    if ("letterSpacing" in g) g.letterSpacing = (o.l || 0) * z + "px";
    g.direction = o.rtl ? "rtl" : "ltr"; g.textAlign = o.a || (o.rtl ? "right" : "left"); g.fillStyle = o.c || INK;
    g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  function box(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function line(g, x, y, X, Y, c, w) { g.strokeStyle = c; g.lineWidth = w || 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
  function disc(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  var SIGN = "M31 13C22 6 9 13 15 22c5 7 17 8 13 18-4 9-19 9-21 1M52 33c-8-6-17 2-13 9 4 5 12-1 13-9 0 6 0 11 6 9 5-2 5-10 9-13 0 4 4 4 6 3-3 5-3 10 1 10 6-1 7-9 14-12-7-2-13 6-9 11 4 4 10-3 11-9 0 6 1 10 5 9 8-3 17-22 18-33-4 12-7 24-7 32M124 9c-4 11-6 22-7 33M104 29c10-4 21-5 30-3-7-1-13 7-9 12 4 4 10-3 11-9-1 6 1 10 5 9 7-2 9-10 15-11-8-3-14 6-10 10 4 4 9-3 14-29-4 14-7 25-3 28 5 2 8-10 14-10-8-2-13 6-9 10 4 3 9-3 13-29-4 15-6 26-2 29 5 1 9-4 13-8";
  var signPath = null, signLen = 0;
  function sign(g, x, y, w, k, c) { /* k: how much of it is written, 0 to 1 */
    if (k <= 0) return;
    if (!signPath) { signPath = new Path2D(SIGN); var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", SIGN); signLen = p.getTotalLength(); }
    g.save(); g.translate(x, y); g.scale(w / 200, w / 200); g.strokeStyle = c || BLUE; g.lineWidth = 2.3; g.lineCap = g.lineJoin = "round";
    /* each stroke of the signature starts its own dash, so write them one after another */
    var parts = SIGN.split("M").filter(Boolean), done = 0;
    parts.forEach(function (d) {
      d = "M" + d; if (!sign[d]) { var e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("d", d); sign[d] = { p: new Path2D(d), n: e.getTotalLength() }; }
      var s = sign[d], q = Math.max(0, Math.min(s.n, k * signLen - done)); done += s.n;
      if (q <= 0) return; g.setLineDash(q >= s.n ? [] : [q, s.n + 5]); g.stroke(s.p);
    });
    g.restore();
  }

  /* ------------------------------------------------ pages for the first screen */
  function poster(g) {
    box(g, 0, 0, 1000, H, "#ff4a1c"); disc(g, 640, 520, 335, "#ffc42e");
    [["#101c5a", 0], ["#1a35ad", 74], ["#2f62ea", 148], ["#8cb8ff", 214], ["#f6f1e3", 262]].forEach(function (b, k) {
      g.fillStyle = b[0]; g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= 1000; x += 10) g.lineTo(x, 640 + b[1] + Math.sin(x / 118 + k * 1.3) * (30 - k * 3) + Math.sin(x / 47 + k) * 6);
      g.lineTo(1000, H); g.fill();
    });
    t(g, "MARSA", 48, 1262, 268, { w: 900, s: "expanded", l: -.055, c: "#101c5a" });
    t(g, "Ferry, sail and dive", 56, 1346, 40, { w: 600, c: "#101c5a" }); t(g, "Summer 2026", 944, 1346, 40, { w: 600, c: "#101c5a", a: "right" });
    t(g, "Six routes along the coast", 56, 104, 40, { w: 600, c: "#fff" });
  }
  function arabic(g) {
    box(g, 0, 0, 1000, H, "#07563f"); disc(g, 270, 1010, 214, "#ff9db5");
    t(g, "رحلات", 975, 640, 392, { w: 800, f: AR, rtl: 1, c: "#f7f0dc" }); t(g, "الشتاء", 940, 1090, 318, { w: 800, f: AR, rtl: 1, c: "#f7f0dc" });
    t(g, "دليل الموسم ٢٠٢٦", 940, 128, 46, { w: 500, f: AR, rtl: 1, c: "#f7f0dc" }); t(g, "العدد الرابع", 60, 128, 46, { w: 500, f: AR, a: "left", c: "#f7f0dc" });
    line(g, 60, 1270, 940, 1270, "#f7f0dc", 2.5); t(g, "عشر جزر، وثلاثة موانئ، وقارب واحد", 940, 1346, 40, { w: 400, f: AR, rtl: 1, c: "#f7f0dc" });
  }
  function chart(g) {
    t(g, "Guests by month", 64, 122, 46, { w: 700, l: -.02 }); t(g, "2026 compared with 2025", 64, 172, 30, { c: "#747782" });
    t(g, "+18%", 46, 560, 372, { w: 800, s: "expanded", l: -.07, c: BLUE });
    [150, 168, 214, 268, 312, 404, 486, 520, 430, 318, 240, 206].forEach(function (h, i) { box(g, 64 + i * 73.6, 1240 - h, 60, h, i === 7 ? "#ff4a1c" : BLUE); t(g, "JFMAMJJASOND"[i], 94 + i * 73.6, 1290, 27, { a: "center", c: "#747782" }); });
    line(g, 64, 1240, 936, 1240, INK, 2.5); t(g, "August was the best month on record.", 64, 1358, 30, { w: 500 });
  }
  function contract(g) {
    t(g, "Service agreement", 80, 160, 66, { w: 650, f: SERIF }); line(g, 80, 200, 920, 200, INK, 2.5);
    var y = 268, p = [["1", "Marsa Travel will run the winter cabin tour from", "2 December to 28 February, with a guide on each trip."], ["2", "The client pays $705.00 within fourteen days of the", "invoice. Late payments are charged at two percent."], ["3", "Either side may end this agreement in writing with", "thirty days of notice. Trips already paid for will run."], ["4", "Photos taken on board may be used by both sides, as", "long as nobody in them has asked not to be shown."]];
    box(g, 126, 408, 292, 42, "#ffe45c");
    p.forEach(function (q) { t(g, q[0], 80, y + 32, 31, { f: SERIF, w: 700 }); t(g, q[1], 130, y + 32, 31, { f: SERIF }); t(g, q[2], 130, y + 78, 31, { f: SERIF }); y += 134; });
    t(g, "Signed for the client", 80, 1070, 27, { c: "#747782" }); t(g, "Date", 620, 1070, 27, { c: "#747782" }); line(g, 80, 1240, 540, 1240, INK, 2); line(g, 620, 1240, 920, 1240, INK, 2);
    sign(g, 84, 1096, 450, 1); t(g, "3 Dec 2026", 624, 1214, 36, { f: SERIF, i: 1, c: BLUE }); t(g, "Sara Haddad", 80, 1290, 28, { f: SERIF });
  }
  function form(g) {
    box(g, 0, 0, 1000, H, "#ffdf57"); t(g, "Membership", 60, 170, 118, { w: 800, s: "expanded", l: -.06 }); t(g, "Marsa Sailing Club, season 2027", 66, 236, 36, { w: 500 });
    var f = [["Full name", "Sara Haddad", 66, 320, 868], ["Phone", "0100 555 0142", 66, 480, 414], ["Boat name", "Nour", 520, 480, 414]];
    f.forEach(function (q) { t(g, q[0], q[2], q[3], 28, { w: 600 }); box(g, q[2], q[3] + 18, q[4], 84, "#fff"); t(g, q[1], q[2] + 24, q[3] + 74, 42, { f: SERIF, i: 1, c: BLUE }); });
    t(g, "I would like to join", 66, 672, 28, { w: 600 });
    [["Weekend sailing", 1], ["Racing team", 0], ["Junior lessons", 1], ["Harbour volunteers", 0]].forEach(function (q, i) {
      var y = 704 + i * 84; box(g, 66, y, 56, 56, "#fff"); t(g, q[0], 148, y + 41, 38, { w: 500 });
      if (q[1]) { g.strokeStyle = BLUE; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(78, y + 28); g.lineTo(92, y + 44); g.lineTo(126, y - 6); g.stroke(); }
    });
    t(g, "Signature", 66, 1108, 28, { w: 600 }); box(g, 66, 1126, 868, 190, "#fff"); sign(g, 110, 1148, 480, 1);
  }
  function plan(g) {
    box(g, 0, 0, 1000, H, "#1c39d8"); g.globalAlpha = .16; for (var i = 1; i < 25; i++) { line(g, i * 40, 0, i * 40, H, "#fff", 1.2); } for (i = 1; i < 36; i++) line(g, 0, i * 40, 1000, i * 40, "#fff", 1.2); g.globalAlpha = 1;
    g.strokeStyle = "#fff"; g.lineWidth = 11; g.strokeRect(120, 200, 760, 840); g.lineWidth = 7;
    [[120, 560, 470, 560], [560, 560, 880, 560], [470, 200, 470, 380], [470, 470, 470, 560], [600, 560, 600, 760], [600, 860, 600, 1040]].forEach(function (l) { line(g, l[0], l[1], l[2], l[3], "#fff", 8); });
    g.lineWidth = 2.5; [[470, 380, 90, 0, PI / 2], [560, 560, 90, PI, PI * 1.5], [600, 760, 100, 0, PI / 2]].forEach(function (a) { g.beginPath(); g.moveTo(a[0], a[1]); g.arc(a[0], a[1], a[2], a[3], a[4]); g.closePath(); g.stroke(); });
    [["Cabin", 200, 400], ["Galley", 610, 400], ["Deck", 270, 820], ["Store", 680, 960]].forEach(function (r) { t(g, r[0], r[1], r[2], 44, { w: 600, c: "#fff" }); });
    for (i = 0; i < 5; i++) { g.strokeRect(172 + i * 62, 906, 48, 100); } g.strokeRect(700, 240, 140, 90); disc(g, 740, 285, 20, "#fff"); disc(g, 800, 285, 20, "#fff");
    line(g, 120, 1110, 880, 1110, "#fff", 2.5); line(g, 120, 1090, 120, 1130, "#fff", 2.5); line(g, 880, 1090, 880, 1130, "#fff", 2.5); t(g, "12.40 m", 500, 1164, 34, { a: "center", c: "#fff", w: 500 });
    t(g, "Winter cabin", 120, 1318, 72, { w: 700, l: -.03, c: "#fff" }); t(g, "Sheet 4 of 9", 880, 1318, 32, { a: "right", c: "#fff" }); t(g, "Ground floor, 1:50", 120, 128, 34, { c: "#fff", w: 500 });
  }
  function photo(img) {
    return function (g) {
      if (img) { var h = 960, w = h * img.width / img.height; g.drawImage(img, 1000 - w * .86, 0, w, h); } else box(g, 0, 0, 1000, 960, "#5a62c4");
      t(g, "The bay at six", 60, 1100, 108, { w: 750, l: -.05 }); t(g, "Three boats leave the harbour before the wind", 64, 1204, 36); t(g, "gets up. The fourth waits for coffee.", 64, 1254, 36); t(g, "24", 936, 1346, 32, { a: "right", w: 600 });
    };
  }
  function music(g) {
    box(g, 0, 0, 1000, H, "#f4ead2"); t(g, "Harbour song", 500, 136, 76, { f: SERIF, i: 1, a: "center" }); t(g, "Slowly, like water", 80, 220, 32, { f: SERIF, i: 1 });
    var r = rnd(77);
    for (var s = 0; s < 6; s++) {
      var y = 290 + s * 180; for (var i = 0; i < 5; i++) line(g, 80, y + i * 17, 920, y + i * 17, INK, 1.8);
      [80, 360, 640, 920].forEach(function (x) { line(g, x, y, x, y + 68, INK, 2.6); });
      for (var b = 0; b < 3; b++) { var px, py; for (var n = 0; n < 4; n++) { var x = 80 + b * 280 + 44 + n * 60, ny = y + 8.5 * Math.round(1 + r() * 7); g.save(); g.translate(x, ny); g.rotate(-.35); g.scale(1.3, .92); disc(g, 0, 0, 10, INK); g.restore(); var sy = ny - 58; line(g, x + 11, ny - 3, x + 11, sy, INK, 2.8); if (n % 2) { line(g, px, py, x + 12, sy, INK, 9); } px = x + 10; py = sy; } }
    }
  }

  /* ------------------------------------------------ the invoice in the scroll story
   * st: { total, caretTotal, sel, ar, caretAr, sign } */
  var INV = { total: [560, 896, 380, 92], ar: [60, 1010, 880, 110], sign: [70, 1150, 480, 190], due: [70, 438, 372, 44] };
  var ARLINE = "شكرًا لاختياركم رحلاتنا، ونراكم في الربيع.";
  function invoice(g, st) {
    st = st || { total: "$705.00", ar: ARLINE, sign: 1 };
    box(g, 0, 0, 1000, H, "#fff");
    disc(g, 104, 112, 30, "#ff4a1c"); box(g, 60, 112, 90, 40, "#fff"); t(g, "Marsa Travel", 154, 124, 38, { w: 700, l: -.02 }); t(g, "14 Harbour Road", 930, 124, 29, { a: "right", c: "#6d707b" });
    t(g, "Invoice 2041", 64, 316, 124, { w: 750, l: -.055 });
    t(g, "Billed to Sara Haddad", 70, 408, 32, { c: "#3c3e47" }); t(g, "Due 17 December 2026", 80, 471, 32, { c: "#3c3e47" });
    line(g, 70, 560, 930, 560, INK, 3); t(g, "Item", 70, 542, 27, { c: "#6d707b" }); t(g, "Price", 930, 542, 27, { a: "right", c: "#6d707b" });
    [["Sea cabin, 3 nights", "$540.00"], ["Guided boat tour", "$120.00"], ["Breakfast", "$45.00"]].forEach(function (r, i) { var y = 632 + i * 94; t(g, r[0], 70, y, 37, { w: 500 }); t(g, r[1], 930, y, 37, { a: "right", w: 500 }); line(g, 70, y + 36, 930, y + 36, "#d5d7de", 2); });
    t(g, "Total", 70, 968, 56, { w: 750, l: -.03 });
    var w = t(g, st.total, 930, 968, 74, { a: "right", w: 750, l: -.04 });
    if (st.sel > 0) { g.globalAlpha = st.sel; g.strokeStyle = BLUE; g.lineWidth = 4; var x0 = 930 - Math.max(w, 90) - 20; g.strokeRect(x0, 898, 950 - x0, 92); [[x0, 898], [950, 898], [x0, 990], [950, 990]].forEach(function (p) { box(g, p[0] - 9, p[1] - 9, 18, 18, "#fff"); g.strokeRect(p[0] - 9, p[1] - 9, 18, 18); }); g.globalAlpha = 1; }
    if (st.caretTotal) box(g, 934, 908, 5, 72, BLUE);
    if (st.ar) { var aw = t(g, st.ar, 930, 1082, 41, { f: AR, rtl: 1, w: 500 }); if (st.caretAr) box(g, 930 - aw - 10, 1036, 5, 62, BLUE); } else if (st.caretAr) box(g, 926, 1036, 5, 62, BLUE);
    line(g, 70, 1318, 520, 1318, "#a5a8b3", 2); t(g, "Signature", 70, 1360, 26, { c: "#6d707b" }); sign(g, 88, 1164, 430, st.sign);
  }

  /* ------------------------------------------------ the same invoice in twelve formats */
  var ROWS = [["Sea cabin, 3 nights", "$540.00"], ["Guided boat tour", "$120.00"], ["Breakfast", "$45.00"]];
  function tag(g, s, c, f) { box(g, 0, 1264, 1000, 150, c); t(g, s, 60, 1373, 104, { w: 850, s: "expanded", l: -.045, c: f || "#fff" }); }
  function small(g, k) { g.save(); g.translate(500, 632); g.scale(k, k); g.translate(-500, -707); g.beginPath(); g.rect(0, 0, 1000, H); g.clip(); invoice(g); g.restore(); }
  var FMT = {
    PDF: function (g) { small(g, .894); tag(g, "PDF", "#e4312b"); },
    DOCX: function (g) {
      box(g, 0, 0, 1000, 74, "#e8edf6"); for (var i = 0; i < 21; i++) line(g, 60 + i * 44, i % 2 ? 44 : 34, 60 + i * 44, 60, "#7d8db0", 2.5);
      t(g, "Invoice 2041", 90, 250, 92, { w: 700, c: "#1f5fbf", l: -.03 }); t(g, "Billed to Sara Haddad ¶", 90, 330, 36); t(g, "Due 17 December 2026 ¶", 90, 384, 36);
      g.strokeStyle = "#9db4d8"; g.lineWidth = 2.5; for (i = 0; i < 4; i++) { if (!i) box(g, 90, 450, 820, 88, "#1f5fbf"); g.strokeRect(90, 450 + i * 88, 560, 88); g.strokeRect(650, 450 + i * 88, 260, 88); var r = i ? ROWS[i - 1] : ["Item", "Price"]; t(g, r[0], 116, 506 + i * 88, 34, { w: i ? 400 : 700, c: i ? INK : "#fff" }); t(g, r[1], 884, 506 + i * 88, 34, { a: "right", w: i ? 400 : 700, c: i ? INK : "#fff" }); }
      t(g, "Total $705.00 ¶", 90, 900, 48, { w: 700 }); t(g, ARLINE, 910, 990, 38, { f: AR, rtl: 1 }); sign(g, 90, 1050, 360, 1); tag(g, "DOCX", "#1f5fbf");
    },
    XLSX: function (g) {
      box(g, 0, 0, 1000, 70, "#e4efe8"); box(g, 0, 0, 86, 1264, "#e4efe8"); "ABC".split("").forEach(function (c, i) { t(g, c, [330, 670, 880][i], 48, 32, { a: "center", c: "#2c6b46", w: 600 }); });
      var v = [["Invoice", "2041", ""], ["Billed to", "Sara Haddad", ""], ["Due", "17/12/2026", ""], ["", "", ""], ["Item", "Qty", "Price"], ["Sea cabin", "1", "540.00"], ["Boat tour", "2", "120.00"], ["Breakfast", "3", "45.00"], ["", "", ""], ["Total", "", "705.00"], ["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""]];
      v.forEach(function (r, i) { var y = 70 + i * 86; line(g, 0, y, 1000, y, "#c6d6cc", 2); t(g, i + 1 + "", 43, y + 56, 30, { a: "center", c: "#2c6b46" }); var b = i === 0 || i === 4 || i === 9; t(g, r[0], 110, y + 57, 36, { w: b ? 700 : 400 }); t(g, r[1], 590, y + 57, 36, { w: b ? 700 : 400 }); t(g, r[2], 976, y + 57, 36, { a: "right", w: b ? 700 : 400 }); });
      [86, 570, 770].forEach(function (x) { line(g, x, 0, x, 1264, "#c6d6cc", 2); }); g.strokeStyle = "#13804a"; g.lineWidth = 7; g.strokeRect(770, 844, 226, 86); box(g, 988, 922, 16, 16, "#13804a"); tag(g, "XLSX", "#13804a");
    },
    PPTX: function (g) { box(g, 0, 0, 1000, 1264, "#ff5a2b"); disc(g, 820, 250, 360, "#ff8b4a"); disc(g, 820, 250, 210, "#ffc42e"); t(g, "Invoice", 56, 800, 214, { w: 850, l: -.06, c: "#fff" }); t(g, "2041", 56, 990, 214, { w: 850, l: -.06, c: "#fff" }); t(g, "$705.00, due 17 December", 66, 1130, 50, { w: 600, c: "#fff" }); tag(g, "PPTX", "#b93212"); },
    PNG: function (g) { for (var y = 0; y < 26; y++) for (var x = 0; x < 20; x++) box(g, x * 50, y * 50, 50, 50, (x + y) % 2 ? "#dcdfe6" : "#fff"); g.save(); g.translate(500, 630); g.rotate(-.05); g.translate(-500, -630); g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = 30; box(g, 190, 180, 620, 876, "#fff"); g.shadowBlur = 0; g.translate(190, 180); g.scale(.62, .62); invoice(g); g.restore(); tag(g, "PNG", "#6b35e8"); },
    JPG: function (g) { box(g, 0, 0, 1000, 1264, "#8d6a4c"); var r = rnd(5); for (var i = 0; i < 90; i++) { g.globalAlpha = .12; box(g, 0, r() * 1264, 1000, r() * 14, r() > .5 ? "#5f432c" : "#b08a66"); } g.globalAlpha = 1; g.save(); g.translate(500, 640); g.rotate(.16); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 50; g.shadowOffsetY = 18; box(g, -330, -466, 660, 933, "#fff"); g.shadowColor = "transparent"; g.translate(-330, -466); g.scale(.66, .66); invoice(g); g.globalAlpha = .16; box(g, 0, 0, 1000, H, "#c98a3c"); g.restore(); tag(g, "JPG", "#c2410c"); },
    TIFF: function (g) { for (var i = 2; i >= 0; i--) { g.save(); g.translate(60 + i * 46, 170 - i * 46); g.scale(.74, .74); box(g, -6, -6, 1012, H + 12, "#9aa0ab"); g.beginPath(); g.rect(0, 0, 1000, H); g.clip(); invoice(g); g.restore(); } g.globalCompositeOperation = "saturation"; box(g, 0, 0, 1000, 1264, "#808080"); g.globalCompositeOperation = "source-over"; tag(g, "TIFF", "#0b7285"); },
    SVG: function (g) {
      var y = [330, 560], w = ["Invoice", "2041"]; w.forEach(function (s, i) { g.font = "800 230px " + SANS; if ("letterSpacing" in g) g.letterSpacing = "-10px"; g.textAlign = "left"; g.direction = "ltr"; g.strokeStyle = "#e5007e"; g.lineWidth = 3.5; g.strokeText(s, 56, y[i]); });
      g.lineWidth = 3.5; g.strokeStyle = "#e5007e"; g.beginPath(); g.moveTo(80, 1060); g.bezierCurveTo(260, 640, 640, 1240, 920, 760); g.stroke(); line(g, 80, 1060, 260, 640, "#1d2ff2", 2.5); line(g, 640, 1240, 920, 760, "#1d2ff2", 2.5);
      [[80, 1060], [920, 760]].forEach(function (p) { box(g, p[0] - 13, p[1] - 13, 26, 26, "#fff"); g.strokeStyle = "#1d2ff2"; g.strokeRect(p[0] - 13, p[1] - 13, 26, 26); }); disc(g, 260, 640, 13, "#1d2ff2"); disc(g, 640, 1236, 13, "#1d2ff2"); tag(g, "SVG", "#e5007e");
    },
    HTML: function (g) {
      box(g, 0, 0, 1000, 1264, "#16181f"); var B = "#7aa2ff", W = "#e9ebf2", O = "#ffb86b";
      [[["<article>", B]], [["  <h1>", B], ["Invoice 2041", W], ["</h1>", B]], [["  <p>", B], ["Billed to Sara", W]], [["     Haddad", W], ["</p>", B]], [["  <table>", B]], [["    <tr>", B], ["Sea cabin", W]], [["        $540.00", O]], [["    <tr>", B], ["Boat tour", W]], [["        $120.00", O]], [["    <tr>", B], ["Breakfast", W]], [["        $45.00", O]], [["  </table>", B]], [["  <strong>", B], ["$705.00", O]], [["</article>", B]]].forEach(function (l, i) { var x = 60; l.forEach(function (p) { x += t(g, p[0], x, 124 + i * 80, 44, { f: MONO, c: p[1] }); }); }); tag(g, "HTML", "#e44d26");
    },
    MD: function (g) { box(g, 0, 0, 1000, 1264, "#fbfbfa"); ["# Invoice 2041", "", "Billed to **Sara Haddad**", "Due 17 December 2026", "", "| Item       |  Price |", "|------------|-------:|", "| Sea cabin  |  540.00|", "| Boat tour  |  120.00|", "| Breakfast  |   45.00|", "", "**Total: $705.00**"].forEach(function (s, i) { t(g, s, 60, 140 + i * 88, i ? 44 : 62, { f: MONO, w: i ? 400 : 700, c: i > 4 && i < 10 ? "#4a5364" : INK }); }); tag(g, "MD", "#2b3140"); },
    TXT: function (g) { box(g, 0, 0, 1000, 1264, "#fffef8"); ["INVOICE 2041", "", "Billed to: Sara Haddad", "Due: 17 December 2026", "", "Sea cabin ....... 540.00", "Boat tour ....... 120.00", "Breakfast ........ 45.00", "", "TOTAL ........... 705.00", "", "Thank you."].forEach(function (s, i) { t(g, s, 60, 140 + i * 88, 46, { f: '"Courier New", monospace', w: 700, c: "#33343a" }); }); tag(g, "TXT", "#6a6f7b"); },
    EPUB: function (g) { box(g, 0, 0, 1000, 1264, "#f3e6cc"); t(g, "Invoice 2041", 500, 250, 86, { f: SERIF, a: "center", c: "#3b2d1c" }); line(g, 440, 310, 560, 310, "#3b2d1c", 3); ["Billed to Sara Haddad, and due", "on the seventeenth of December.", "", "The sea cabin, for three nights,", "comes to $540. The guided boat", "tour adds $120, and breakfast", "$45, which makes $705 in all."].forEach(function (s, i) { t(g, s, 90, 420 + i * 78, 51, { f: SERIF, c: "#3b2d1c" }); }); t(g, "1", 500, 1190, 38, { f: SERIF, a: "center", c: "#3b2d1c" }); tag(g, "EPUB", "#5a3fc0"); }
  };

  /* ------------------------------------------------ a picture of the live editor's page,
   * so the sheet that lands on it matches, including anything the visitor changed */
  function demo(page, w) {
    var k = w / page.offsetWidth, ratio = page.offsetHeight / page.offsetWidth, c = document.createElement("canvas"); c.width = w; c.height = Math.round(w * ratio);
    var g = c.getContext("2d"); g.scale(k, k); g.fillStyle = "#fff"; g.fillRect(0, 0, page.offsetWidth, page.offsetHeight); g.textBaseline = "alphabetic";
    function words(el, x, y, w0) {
      var cs = getComputedStyle(el), z = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || z * 1.3, rtl = cs.direction === "rtl", al = cs.textAlign, right = al === "right" || (rtl && al !== "left") || al === "end";
      g.font = cs.fontWeight + " " + z + "px " + cs.fontFamily; if ("letterSpacing" in g) g.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      g.fillStyle = cs.color; g.direction = rtl ? "rtl" : "ltr"; g.textAlign = right ? "right" : "left";
      var m = g.measureText("Hg"), up = m.fontBoundingBoxAscent || z * .9, dn = m.fontBoundingBoxDescent || z * .22;
      el.textContent.split("\n").forEach(function (s, i) { g.fillText(s, right ? x + w0 : x, y + i * lh + (lh - up - dn) / 2 + up); });
    }
    Array.prototype.forEach.call(page.querySelectorAll(".obj"), function (o) {
      var x = o.offsetLeft, y = o.offsetTop, ow = o.offsetWidth, oh = o.offsetHeight, cs = getComputedStyle(o), im = o.querySelector("img");
      if (im) { if (im.complete && im.naturalWidth) { var s = Math.max(ow / im.naturalWidth, oh / im.naturalHeight), sw = ow / s, sh = oh / s; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, ow, oh); } }
      else if (o.classList.contains("scan")) {
        g.save(); g.translate(x + ow / 2, y + oh / 2); g.rotate(-1.6 * PI / 180); g.translate(-ow / 2, -oh / 2); g.shadowColor = "rgba(0,0,0,.2)"; g.shadowBlur = 5; g.shadowOffsetY = 1; g.fillStyle = "#dddcd6"; g.fillRect(0, 0, ow, oh); g.shadowColor = "transparent"; g.globalAlpha = .8;
        Array.prototype.forEach.call(o.querySelectorAll("span"), function (n) { words(n, n.offsetLeft, n.offsetTop, n.offsetWidth); }); g.restore();
      }
      else if (o.classList.contains("hl")) { g.globalCompositeOperation = "multiply"; g.fillStyle = cs.backgroundColor; g.fillRect(x, y, ow, oh); g.globalCompositeOperation = "source-over"; }
      else if (o.classList.contains("shape")) { g.strokeStyle = cs.borderTopColor; g.lineWidth = 2.5; g.strokeRect(x + 1.25, y + 1.25, ow - 2.5, oh - 2.5); }
      else if (o.classList.contains("sig")) sign(g, x, y, ow, 1, cs.color);
      else words(o, x, y, ow);
    });
    return c;
  }

  window.Papers = { H: H, INV: INV, ARLINE: ARLINE, sheet: sheet, demo: demo, invoice: invoice, formats: FMT, names: ["PDF", "DOCX", "XLSX", "PPTX", "PNG", "JPG", "TIFF", "SVG", "HTML", "MD", "TXT", "EPUB"],
    hero: { poster: poster, arabic: arabic, chart: chart, contract: contract, form: form, plan: plan, photo: photo, music: music } };
})();
