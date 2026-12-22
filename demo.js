/* Inkly website: interactive "See it in action" demo.
 * A small simulation of the editor: edit text, move/resize objects,
 * highlight, draw rectangles, place a signature, OCR, undo/redo, export.
 * Nothing leaves the browser. Loaded before script.js, which fires
 * a "ps:lang" event whenever the language changes. */
(function () {
  "use strict";

  var demo = document.getElementById("demo");
  if (!demo) return;

  var page = document.getElementById("demoPage");
  var canvas = document.getElementById("demoCanvas");
  var pop = document.getElementById("demoPop");
  var toastEl = document.getElementById("demoToast");
  var dpText = document.getElementById("dpText");
  var dpFont = document.getElementById("dpFont");
  var dpSize = document.getElementById("dpSize");
  var dpBold = document.getElementById("dpBold");
  var modal = document.getElementById("demoExport");
  var grid = document.getElementById("dmGrid");

  var STR = {
    en: {
      select: ["Select & Move", "Click any text to edit it. Drag anything to move it. Pull the round handle to resize."],
      text: ["Add text", "Click anywhere on the page to add new text. Try typing in Arabic too."],
      highlight: ["Highlight", "Drag across the page to highlight text."],
      rect: ["Rectangle", "Drag on the page to draw a rectangle."],
      sign: ["Signature", "Click where you want to place your saved signature."],
      ocr: "Recognize text (OCR)", undo: "Undo (Ctrl+Z)", redo: "Redo (Ctrl+Y)", reset: "Reset demo",
      kinds: { text: "Text", image: "Image", rect: "Rectangle", highlight: "Highlight", sign: "Signature", scan: "Scanned image" },
      saved: "Saved", unsaved: "Unsaved changes", newText: "New text",
      ocrRunning: "Recognizing text…",
      ocrDone: "Recognized {n} lines. Click one to edit it.",
      ocrNone: "No scanned content left. Press Reset to try again.",
      exported: "{f} export ready. This is a demo, so nothing was downloaded.",
      undone: "Undone", redone: "Redone", nothingUndo: "Nothing to undo", nothingRedo: "Nothing to redo",
      reset: "Demo reset", signed: "Signature placed. Drag it where you want it.",
      deleted: "Deleted", applied: "Text updated",
      formats: { PDF: "Standard document", DOCX: "Word", XLSX: "Excel", PPTX: "PowerPoint", PNG: "Images", JPG: "Compact images", TIFF: "Multi-page image", SVG: "Vector graphics", HTML: "Web page", MD: "Markdown", TXT: "Plain text", EPUB: "E-book" }
    },
    ar: {
      select: ["التحديد والنقل", "انقر على أي نص لتعديله. اسحب النصوص والصور والأشكال لنقلها، واسحب المقبض في الزاوية لتغيير الحجم."],
      text: ["إضافة نص", "انقر في أي مكان على الصفحة لإضافة نص جديد. جرّب الكتابة بالعربية أيضًا."],
      highlight: ["تظليل", "اسحب فوق الصفحة لتظليل النص."],
      rect: ["مستطيل", "اسحب على الصفحة لرسم مستطيل."],
      sign: ["التوقيع", "انقر حيث تريد وضع توقيعك المحفوظ."],
      ocr: "التعرّف على النص (OCR)", undo: "تراجع (Ctrl+Z)", redo: "إعادة (Ctrl+Y)", reset: "إعادة ضبط العرض",
      kinds: { text: "نص", image: "صورة", rect: "مستطيل", highlight: "تظليل", sign: "توقيع", scan: "صورة ممسوحة" },
      saved: "محفوظ", unsaved: "تغييرات غير محفوظة", newText: "نص جديد",
      ocrRunning: "جارٍ التعرّف على النص…",
      ocrDone: "تم التعرّف على {n} أسطر · انقر على أي سطر لتعديله",
      ocrNone: "لا يوجد محتوى ممسوح متبقٍّ. اضغط «إعادة الضبط» لتجربة ذلك مجددًا.",
      exported: "ملف {f} جاهز. هذا عرض تجريبي، لذلك لم يُحمَّل أي شيء.",
      undone: "تم التراجع", redone: "تمت الإعادة", nothingUndo: "لا يوجد ما يمكن التراجع عنه", nothingRedo: "لا يوجد ما يمكن إعادته",
      reset: "تمت إعادة ضبط العرض", signed: "تم وضع التوقيع · اسحبه لنقله، واسحب المقبض لتغيير حجمه",
      deleted: "تم الحذف", applied: "تم تحديث النص",
      formats: { PDF: "مستند قياسي", DOCX: "Word", XLSX: "Excel", PPTX: "PowerPoint", PNG: "صور", JPG: "صور مضغوطة", TIFF: "صورة متعددة الصفحات", SVG: "رسومات متجهة", HTML: "صفحة ويب", MD: "Markdown", TXT: "نص عادي", EPUB: "كتاب إلكتروني" }
    }
  };
  var FORMAT_COLORS = { PDF: "#e5484d", DOCX: "#2b7cd3", XLSX: "#1d8f4e", PPTX: "#d9532c", PNG: "#8b5cf6", JPG: "#c2410c", TIFF: "#0e7490", SVG: "#d97706", HTML: "#e44d26", MD: "#475569", TXT: "#64748b", EPUB: "#7c3aed" };

  function L() { return STR[document.documentElement.lang === "ar" ? "ar" : "en"]; }

  var tool = "select";
  var sel = null;
  var editing = null;
  var drag = null;
  var history = [];
  var future = [];
  var dirty = false;
  var initial;
  var exportFormat = "PDF";

  /* ---------------- helpers ---------------- */
  function pct(el, prop) { return parseFloat(el.style[prop]) || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pagePoint(e) {
    var r = page.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100, px: e.clientX, py: e.clientY };
  }
  function sizeOf(el) {
    return { w: el.offsetWidth / page.clientWidth * 100, h: el.offsetHeight / page.clientHeight * 100 };
  }
  function applySize(el) {
    var s = parseFloat(el.getAttribute("data-size"));
    if (s) el.style.fontSize = (s * 0.2) + "cqw";
  }

  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  function setStatus(isDirty) {
    dirty = isDirty;
    var s = document.getElementById("demoStatus");
    s.textContent = isDirty ? L().unsaved : L().saved;
    s.classList.toggle("dirty", isDirty);
  }

  /* ---------------- history ---------------- */
  function snap() {
    var c = page.cloneNode(true);
    c.querySelectorAll(".h-se").forEach(function (h) { h.remove(); });
    c.querySelectorAll(".sel").forEach(function (x) { x.classList.remove("sel"); });
    return c.innerHTML;
  }
  function push() {
    var s = snap();
    if (history[history.length - 1] === s) return;
    history.push(s);
    if (history.length > 80) history.shift();
    future = [];
    setStatus(true);
  }
  function restore(s) {
    select(null);
    page.innerHTML = s;
    page.querySelectorAll(".txt").forEach(applySize);
  }
  function undo() {
    cancelPop();
    if (history.length < 2) { toast(L().nothingUndo); return; }
    future.push(history.pop());
    restore(history[history.length - 1]);
    setStatus(history.length > 1);
    toast(L().undone);
  }
  function redo() {
    cancelPop();
    if (!future.length) { toast(L().nothingRedo); return; }
    var s = future.pop();
    history.push(s);
    restore(s);
    setStatus(true);
    toast(L().redone);
  }
  function reset() {
    cancelPop();
    closeExport();
    restore(initial);
    history = [initial];
    future = [];
    setStatus(false);
    setTool("select");
    toast(L().reset);
  }

  /* ---------------- selection ---------------- */
  function select(o) {
    if (sel === o) return;
    if (sel) {
      sel.classList.remove("sel");
      var h = sel.querySelector(".h-se");
      if (h) h.remove();
    }
    sel = o;
    var box = document.getElementById("demoSel");
    if (!o) { box.hidden = true; return; }
    o.classList.add("sel");
    if (!o.classList.contains("txt")) {
      var hd = document.createElement("span");
      hd.className = "h-se";
      o.appendChild(hd);
    }
    box.hidden = false;
    document.getElementById("demoSelName").textContent = L().kinds[o.getAttribute("data-kind")] || "";
    document.getElementById("demoSwatches").hidden = o.getAttribute("data-kind") === "image" || o.getAttribute("data-kind") === "scan";
  }

  function del() {
    if (!sel) return;
    var o = sel;
    select(null);
    o.remove();
    push();
    toast(L().deleted);
  }

  function recolor(c) {
    if (!sel) return;
    var k = sel.getAttribute("data-kind");
    if (k === "text") sel.style.color = c;
    else if (k === "rect") sel.style.borderColor = c;
    else if (k === "highlight") sel.style.background = c + "66";
    else if (k === "sign") sel.style.color = c;
    else return;
    push();
  }

  /* ---------------- tools ---------------- */
  function setTool(name) {
    tool = name;
    page.setAttribute("data-tool", name);
    demo.querySelectorAll(".demo-tool[data-tool]").forEach(function (b) {
      var on = b.getAttribute("data-tool") === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (name !== "select") select(null);
    var s = L()[name];
    document.getElementById("demoToolName").textContent = s[0];
    document.getElementById("demoHint").textContent = s[1];
  }

  function makeObj(kind, cls, x, y, w, h) {
    var o = document.createElement("div");
    o.className = "obj " + cls;
    o.setAttribute("data-kind", kind);
    o.style.left = x + "%";
    o.style.top = y + "%";
    if (w != null) o.style.width = w + "%";
    if (h != null) o.style.height = h + "%";
    page.appendChild(o);
    return o;
  }

  var SIGNATURE = '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M31 13C22 6 9 13 15 22c5 7 17 8 13 18-4 9-19 9-21 1M52 33c-8-6-17 2-13 9 4 5 12-1 13-9 0 6 0 11 6 9 5-2 5-10 9-13 0 4 4 4 6 3-3 5-3 10 1 10 6-1 7-9 14-12-7-2-13 6-9 11 4 4 10-3 11-9 0 6 1 10 5 9 8-3 17-22 18-33-4 12-7 24-7 32M124 9c-4 11-6 22-7 33M104 29c10-4 21-5 30-3-7-1-13 7-9 12 4 4 10-3 11-9-1 6 1 10 5 9 7-2 9-10 15-11-8-3-14 6-10 10 4 4 9-3 14-29-4 14-7 25-3 28 5 2 8-10 14-10-8-2-13 6-9 10 4 3 9-3 13-29-4 15-6 26-2 29 5 1 9-4 13-8"/></svg>';

  /* ---------------- pointer handling ---------------- */
  page.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    if (editing) commitPop();
    page.focus({ preventScroll: true });
    var p = pagePoint(e);

    if (tool === "select") {
      var o = e.target.closest(".obj");
      if (!o) { select(null); return; }
      var handle = e.target.closest(".h-se");
      select(o);
      var sz = sizeOf(o);
      drag = { o: o, mode: handle ? "resize" : "move", sx: p.x, sy: p.y, spx: p.px, spy: p.py,
               ox: pct(o, "left"), oy: pct(o, "top"), ow: sz.w, oh: sz.h, moved: false };
    } else if (tool === "highlight" || tool === "rect") {
      var el = tool === "highlight"
        ? makeObj("highlight", "hl", p.x, p.y, 0, 0)
        : makeObj("rect", "shape", p.x, p.y, 0, 0);
      drag = { o: el, mode: "create", sx: p.x, sy: p.y, spx: p.px, spy: p.py, moved: false };
    } else if (tool === "sign") {
      var w = 34, h = 7.6;
      var s = makeObj("sign", "sig", clamp(p.x - w / 2, 0, 100 - w), clamp(p.y - h / 2, 0, 100 - h), w, h);
      s.innerHTML = SIGNATURE;
      s.style.color = "#1d2ff2";
      setTool("select");
      select(s);
      push();
      toast(L().signed);
      e.preventDefault();
      return;
    } else if (tool === "text") {
      var t = makeObj("text", "txt", clamp(p.x, 0, 90), clamp(p.y - 1.5, 0, 96));
      t.setAttribute("data-size", "13");
      t.setAttribute("dir", "auto");
      applySize(t);
      t.textContent = L().newText;
      setTool("select");
      select(t);
      openPop(t, true);
      e.preventDefault();
      return;
    }
    try { page.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });

  page.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var p = pagePoint(e);
    if (Math.abs(p.px - drag.spx) + Math.abs(p.py - drag.spy) > 3) drag.moved = true;
    var dx = p.x - drag.sx, dy = p.y - drag.sy, o = drag.o;
    if (drag.mode === "move") {
      var sz = sizeOf(o);
      o.style.left = clamp(drag.ox + dx, 0, Math.max(0, 100 - sz.w)) + "%";
      o.style.top = clamp(drag.oy + dy, 0, Math.max(0, 100 - sz.h)) + "%";
    } else if (drag.mode === "resize") {
      var w = clamp(drag.ow + dx, 5, 100 - drag.ox);
      var h = clamp(drag.oh + dy, 3, 100 - drag.oy);
      if (e.shiftKey && o.getAttribute("data-kind") !== "highlight") h = drag.oh * (w / drag.ow);
      o.style.width = w + "%";
      o.style.height = h + "%";
    } else if (drag.mode === "create") {
      var x = clamp(Math.min(drag.sx, p.x), 0, 100), y = clamp(Math.min(drag.sy, p.y), 0, 100);
      o.style.left = x + "%";
      o.style.top = y + "%";
      o.style.width = clamp(Math.abs(dx), 0, 100 - x) + "%";
      o.style.height = clamp(Math.abs(dy), 0, 100 - y) + "%";
    }
  });

  function endDrag() {
    if (!drag) return;
    var d = drag;
    drag = null;
    if (d.mode === "create") {
      var sz = sizeOf(d.o);
      if (sz.w < 2 || sz.h < 1) { d.o.remove(); return; }
      push();
      if (d.o.getAttribute("data-kind") === "rect") { setTool("select"); select(d.o); }
      return;
    }
    if (d.moved) { push(); return; }
    if (d.o.classList.contains("txt")) openPop(d.o, false);
  }
  page.addEventListener("pointerup", endDrag);
  page.addEventListener("pointercancel", endDrag);

  /* ---------------- text popover ---------------- */
  function readStyle(o) {
    return {
      text: o.textContent,
      size: o.getAttribute("data-size"),
      bold: o.classList.contains("bold"),
      font: o.classList.contains("f-serif") ? "serif" : o.classList.contains("f-mono") ? "mono" : "",
      color: o.style.color
    };
  }
  function writeStyle(o, s) {
    o.textContent = s.text;
    o.setAttribute("data-size", s.size);
    applySize(o);
    o.classList.toggle("bold", !!s.bold);
    o.classList.toggle("f-serif", s.font === "serif");
    o.classList.toggle("f-mono", s.font === "mono");
    o.style.color = s.color;
  }

  function placePop(o) {
    var r = o.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    var pw = Math.min(450, c.width - 16);
    pop.style.width = pw + "px";
    var left = clamp(r.left - c.left, 8, c.width - pw - 8);
    var top = r.bottom - c.top + canvas.scrollTop + 8;
    var ph = pop.offsetHeight || 170;
    if (r.bottom - c.top + ph + 16 > c.height && r.top - c.top - ph - 8 > 0) top = r.top - c.top + canvas.scrollTop - ph - 8;
    pop.style.left = left + "px";
    pop.style.top = top + "px";
  }

  function openPop(o, isNew) {
    var s = readStyle(o);
    editing = { o: o, isNew: isNew, orig: s };
    dpText.value = isNew ? "" : s.text;
    dpText.placeholder = L().newText;
    dpText.dir = "auto";
    dpFont.value = s.font;
    dpSize.value = s.size || "12";
    dpBold.setAttribute("aria-pressed", s.bold ? "true" : "false");
    markColor(s.color);
    pop.hidden = false;
    placePop(o);
    dpText.focus({ preventScroll: true });
    dpText.select();
  }
  function markColor(c) {
    var norm = toHex(c);
    pop.querySelectorAll("#dpColors button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-c").toLowerCase() === norm);
    });
  }
  function toHex(c) {
    if (!c) return "#14142b";
    if (c[0] === "#") return c.toLowerCase();
    var m = c.match(/\d+/g);
    if (!m) return "#14142b";
    return "#" + m.slice(0, 3).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("");
  }
  function livePreview() {
    if (!editing) return;
    var o = editing.o;
    o.textContent = dpText.value || (editing.isNew ? L().newText : "");
    o.setAttribute("data-size", dpSize.value);
    applySize(o);
    o.classList.toggle("bold", dpBold.getAttribute("aria-pressed") === "true");
    o.classList.toggle("f-serif", dpFont.value === "serif");
    o.classList.toggle("f-mono", dpFont.value === "mono");
    placePop(o);
  }
  function closePop() { pop.hidden = true; editing = null; }
  function commitPop() {
    if (!editing) return;
    var o = editing.o, isNew = editing.isNew;
    if (!dpText.value.trim()) {
      if (sel === o) select(null);
      o.remove();
      closePop();
      if (!isNew) push();
      return;
    }
    livePreview();
    closePop();
    push();
  }
  function cancelPop() {
    if (!editing) return;
    var ed = editing;
    if (ed.isNew) { if (sel === ed.o) select(null); ed.o.remove(); }
    else writeStyle(ed.o, ed.orig);
    closePop();
  }

  dpText.addEventListener("input", livePreview);
  dpFont.addEventListener("change", livePreview);
  dpSize.addEventListener("change", livePreview);
  dpBold.addEventListener("click", function () {
    dpBold.setAttribute("aria-pressed", dpBold.getAttribute("aria-pressed") === "true" ? "false" : "true");
    livePreview();
  });
  document.getElementById("dpColors").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-c]");
    if (!b || !editing) return;
    editing.o.style.color = b.getAttribute("data-c");
    markColor(b.getAttribute("data-c"));
  });
  dpText.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commitPop(); toast(L().applied); page.focus({ preventScroll: true }); }
    else if (e.key === "Escape") { e.preventDefault(); cancelPop(); page.focus({ preventScroll: true }); }
  });

  /* ---------------- OCR ---------------- */
  var ocrBusy = false;
  function ocr() {
    if (ocrBusy) return;
    cancelPop();
    var scan = page.querySelector(".scan");
    if (!scan) { toast(L().ocrNone); return; }
    ocrBusy = true;
    select(null);
    setTool("select");
    scan.classList.add("scanning");
    toast(L().ocrRunning);
    setTimeout(function () {
      var x = pct(scan, "left"), y = pct(scan, "top"), w = pct(scan, "width"), h = pct(scan, "height");
      var lines = scan.querySelectorAll(".scan-paper span");
      var n = lines.length;
      lines.forEach(function (ln, i) {
        var t = makeObj("text", "txt ocr-new", x + 2, y + 3 + i * (h - 4) / n, w - 4);
        t.setAttribute("data-size", i === 0 ? "13" : "11");
        if (i === 0) t.classList.add("bold");
        var rtl = ln.getAttribute("dir") === "rtl";
        t.setAttribute("dir", rtl ? "rtl" : "ltr");
        if (rtl) t.style.textAlign = "right";
        t.textContent = ln.textContent;
        applySize(t);
      });
      scan.remove();
      ocrBusy = false;
      push();
      toast(L().ocrDone.replace("{n}", n));
      setTimeout(function () {
        page.querySelectorAll(".ocr-new").forEach(function (t) { t.classList.remove("ocr-new"); });
      }, 1600);
    }, 1300);
  }

  /* ---------------- export modal ---------------- */
  function buildExport() {
    var f = L().formats;
    grid.innerHTML = "";
    Object.keys(FORMAT_COLORS).forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dm-fmt" + (k === exportFormat ? " on" : "");
      b.setAttribute("data-f", k);
      b.innerHTML = '<span class="dm-badge" style="background:' + FORMAT_COLORS[k] + '">' + k + "</span><span class=\"dm-name\"></span>";
      b.querySelector(".dm-name").textContent = f[k];
      grid.appendChild(b);
    });
  }
  function openExport() { cancelPop(); buildExport(); modal.hidden = false; var on = grid.querySelector(".on"); if (on) on.focus(); }
  function closeExport() { modal.hidden = true; }
  grid.addEventListener("click", function (e) {
    var b = e.target.closest(".dm-fmt");
    if (!b) return;
    exportFormat = b.getAttribute("data-f");
    grid.querySelectorAll(".dm-fmt").forEach(function (x) { x.classList.toggle("on", x === b); });
  });
  modal.addEventListener("click", function (e) { if (e.target === modal) closeExport(); });

  /* ---------------- buttons & keys ---------------- */
  demo.addEventListener("click", function (e) {
    var tb = e.target.closest(".demo-tool[data-tool]");
    if (tb) { cancelPop(); setTool(tb.getAttribute("data-tool")); return; }
    var sw = e.target.closest("#demoSwatches button[data-c]");
    if (sw) { recolor(sw.getAttribute("data-c")); return; }
    var a = e.target.closest("[data-act]");
    if (!a) return;
    switch (a.getAttribute("data-act")) {
      case "undo": undo(); break;
      case "redo": redo(); break;
      case "reset": reset(); break;
      case "export": openExport(); break;
      case "exp-cancel": closeExport(); break;
      case "exp-go":
        closeExport();
        setStatus(false);
        toast(L().exported.replace("{f}", exportFormat));
        break;
      case "ocr": ocr(); break;
      case "delete": del(); break;
      case "pop-apply": commitPop(); toast(L().applied); break;
      case "pop-cancel": cancelPop(); break;
      case "pop-delete":
        var o = editing && editing.o;
        var wasNew = editing && editing.isNew;
        closePop();
        if (o) { if (sel === o) select(null); o.remove(); if (!wasNew) { push(); toast(L().deleted); } }
        break;
    }
  });

  document.addEventListener("keydown", function (e) {
    var ae = document.activeElement;
    if (!demo.contains(ae)) return;
    if (!modal.hidden && e.key === "Escape") { closeExport(); return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
    var mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
    else if ((e.key === "Delete" || e.key === "Backspace") && sel) { e.preventDefault(); del(); }
    else if (e.key === "Escape") { select(null); setTool("select"); }
    else if (sel && /^Arrow/.test(e.key)) {
      e.preventDefault();
      var step = e.shiftKey ? 2 : 0.5, sz = sizeOf(sel);
      if (e.key === "ArrowLeft") sel.style.left = clamp(pct(sel, "left") - step, 0, 100 - sz.w) + "%";
      if (e.key === "ArrowRight") sel.style.left = clamp(pct(sel, "left") + step, 0, 100 - sz.w) + "%";
      if (e.key === "ArrowUp") sel.style.top = clamp(pct(sel, "top") - step, 0, 100 - sz.h) + "%";
      if (e.key === "ArrowDown") sel.style.top = clamp(pct(sel, "top") + step, 0, 100 - sz.h) + "%";
      clearTimeout(arrowTimer);
      arrowTimer = setTimeout(push, 400);
    }
  });
  var arrowTimer;

  /* ---------------- language ---------------- */
  function applyDemoLang() {
    var s = L();
    demo.querySelectorAll("[data-tip]").forEach(function (b) {
      var k = b.getAttribute("data-tip");
      var v = Array.isArray(s[k]) ? s[k][0] : s[k];
      b.title = v;
      b.setAttribute("aria-label", v);
    });
    demo.querySelectorAll(".demo-side, .dm-card, .demo-pop").forEach(function (p) { p.dir = document.documentElement.dir; });
    setTool(tool);
    setStatus(dirty);
    if (sel) document.getElementById("demoSelName").textContent = s.kinds[sel.getAttribute("data-kind")] || "";
    if (!modal.hidden) buildExport();
    if (editing) placePop(editing.o);
  }
  document.addEventListener("ps:lang", applyDemoLang);
  window.addEventListener("resize", function () { if (editing) placePop(editing.o); });

  /* ---------------- init ---------------- */
  page.querySelectorAll(".txt").forEach(applySize);
  initial = snap();
  history = [initial];
  applyDemoLang();
})();
