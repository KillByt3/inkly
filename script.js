/* Inkly website: language, theme, links, and the moving parts of the page.
 * English lives in index.html (data-i18n), Arabic lives here. */
(function () {
  "use strict";
  var root = document.documentElement, CFG = window.PDFSTUDIO_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ------------------------------ Arabic ------------------------------ */
  var L = function (s) { return '<bdi dir="ltr">' + s + "</bdi>"; };
  var AR = {
    "skip": "تخطَّ إلى المحتوى",
    "nav.try": "جرّبه", "nav.tools": "الأدوات", "nav.privacy": "الخصوصية", "nav.install": "التثبيت", "nav.faq": "الأسئلة", "nav.download": "تحميل",
    "hero.t1": "أعد كتابة", "hero.t2": "أي ملف PDF", "hero.tip": "انقر لتعديل هذا العنوان",
    "hero.lead": "Inkly محرِّر PDF مجاني لويندوز. انقر على أي سطر وغيِّره، بالعربية أو الإنجليزية. وقِّع مستنداتك، واقرأ الصفحات الممسوحة ضوئيًا، وصدِّر إلى 12 صيغة.",
    "hero.free": "مجاني، بلا حساب ولا علامة مائية.",
    "cta.download": "حمِّل لويندوز", "cta.try": "جرّبه في هذه الصفحة", "dl.soon": "رابط التحميل سيتوفر قريبًا.",

    "try.title": "هذه ليست صورة. <mark>انقر على أي سطر.</mark>",
    "try.sub": "هذه نسخة مصغّرة من المحرِّر تعمل هنا. غيِّر النص، وانقل الصورة، ووقِّع، أو شغِّل OCR على الإيصال الممسوح.",
    "d.export": "تصدير", "d.editText": "تعديل النص", "d.popHint": "Enter للتطبيق · Esc للإلغاء", "d.fontOrig": "الخط الأصلي",
    "d.delete": "حذف", "d.cancel": "إلغاء", "d.apply": "تطبيق", "d.selected": "المحدَّد",
    "d.ocrBtn": "التعرّف على النص (OCR)", "d.exportBtn": "التصدير إلى 12 صيغة", "d.expTitle": "تصدير", "d.expSub": "اختر صيغة، وستُضمَّن تعديلاتك في كل تصدير.",

    "st.title": "صفحة ممسوحة، من البداية إلى النهاية",
    "s1.t": "تبدأ كصورة.", "s1.d": "الفاتورة الممسوحة ضوئيًا مجرد صورة لورقة، ولا يمكنك النقر على أي كلمة فيها.",
    "s2.t": "يقرؤها OCR.", "s2.d": "يحوِّل Inkly الصورة إلى نص حقيقي باستخدام OCR المدمج في ويندوز، بالعربية والإنجليزية.",
    "s3.t": "الإجمالي خاطئ. صحِّحه.", "s3.d": "انقر على السطر، واكتب، ثم اضغط Enter. ويحافظ Inkly على الخط الأصلي متى أمكن.",
    "s4.t": "أضف سطرًا بالعربية.", "s4.d": "تتصل الحروف ويسير السطر من اليمين إلى اليسار، في الصفحة نفسها مع الإنجليزية.",
    "s5.t": "ظلِّل، ثم وقِّع.", "s5.d": "ارسم توقيعك أو اكتبه أو أضفه كصورة مرة واحدة، فيبقى على جهازك جاهزًا للصفحة التالية.",
    "s6.t": "أرسله بأي صيغة.", "s6.d": "صدِّر إلى 12 صيغة، وكل تعديل أجريته ينتقل معها.",

    "ar.title": "عربية تُقرأ كما يجب",
    "ar.sub": "في برامج كثيرة تتفكك الحروف وتنعكس، فتصبح كلمة <bdi>حبر</bdi> كأنها <bdi>ربح</bdi>. أما Inkly فيصل الحروف ويكتبها من اليمين إلى اليسار.",
    "ar.bad": "مفككة", "ar.good": "في Inkly", "ar.slide": "قارن بين العربية المفككة والعربية في Inkly",

    "sh.title": "وهذا هو البرنامج الحقيقي", "sh.zoom": "افتح الصورة بالحجم الكامل", "sh.close": "إغلاق",
    "g0": "التعديل", "g1": "التظليل", "g2": "التوقيع", "g3": "OCR", "g4": "التصدير", "g5": "التواقيع",

    "to.title": "بقية الأدوات",
    "t1.t": "انقل أي شيء", "t1.d": "اسحب النصوص والصور والأشكال والتواقيع، وغيِّر حجمها أو لونها أو احذفها.",
    "t2.t": "تعبئة النماذج", "t2.d": "اكتب في الحقول، وحدِّد المربعات، واختر التواريخ. مفتاح Tab ينقلك إلى التالي.",
    "t3.t": "بحث واستبدال", "t3.d": "غيِّر كلمة في المستند كله دفعة واحدة.",
    "t4.t": "تبييض ومسح", "t4.d": "غطِّ أي جزء أو أزِله، وتراجع متى شئت.",
    "t5.t": "ترتيب الصفحات", "t5.d": "دوِّر الصفحات وكرِّرها واستخرجها وادمجها واسحبها إلى ترتيبها.",
    "t6.t": "حماية بكلمة مرور", "t6.d": "احمِ الملف قبل أن ترسله.",
    "t7.t": "تصغير الملفات", "t7.d": "اضغط ملف PDF الكبير ليناسب البريد الإلكتروني.",
    "t8.t": "الطباعة", "t8.d": "اختر الصفحات وعدد النسخ والألوان أو الرمادي، مع معاينة أولًا.",
    "t9.t": "فاتح وداكن", "t9.d": "بدِّل مظهر البرنامج كله بنقرة واحدة.",
    "t10.t": "يحدِّث نفسه", "t10.d": "يخبرك Inkly بالنسخة الجديدة ويثبِّتها بنقرة واحدة.",
    "fm.in": "يفتح", "fm.out": "يصدِّر",

    "pr.title": "افصل الإنترنت.<br>سيبقى يعمل.",
    "pr.sub": "كل شيء يتم على جهازك. لا رفع للملفات ولا سحابة ولا حساب. حرِّك المفتاح لترى ما الذي يتغيّر.",
    "pr.net": "الإنترنت",
    "j0": "تعديل صفحة", "j1": "الكتابة بالعربية", "j2": "قراءة صفحة ممسوحة", "j3": "توقيع عقد", "j4": "التصدير إلى Word", "j5": "البحث عن نسخة جديدة",

    "in.title": "ملف واحد. بلا تثبيت.",
    "i1.t": "حمِّله", "i1.d": "احفظ <b>" + L("Inkly.exe") + "</b> في أي مكان. حجمه حوالي 167 ميغابايت.",
    "i2.t": "انقر عليه مرتين", "i2.d": "يفتح مباشرة. اتركه على سطح المكتب أو على فلاشة USB.",
    "i3.t": "إذا سألك ويندوز، وافق مرة واحدة", "i3.d": "Inkly برنامج جديد، لذلك قد توقفه أداة SmartScreen أول مرة. اضغط <b>" + L("More info") + "</b> ثم <b>" + L("Run anyway") + "</b>.",
    "in.cap": "هكذا تبدو الرسالة. جرّب الضغط على «" + L("More info") + "».",

    "faq.title": "أسئلة",
    "q1": "هل هو مجاني فعلًا؟", "a1": "نعم، للاستخدام الشخصي وللعمل. بلا فترة تجريبية ولا علامة مائية ولا حساب، وتموّله التبرعات الاختيارية.",
    "q2": "هل تُرفع ملفاتي إلى أي مكان؟", "a2": "لا. التعديل وOCR والتصدير كلها تتم على جهازك. يتصل Inkly بالإنترنت لشيء واحد فقط: البحث عن نسخة جديدة، ويمكنك إيقاف ذلك.",
    "q3": "لماذا يعرض ويندوز تحذيرًا؟", "a3": "تضع SmartScreen علامة على البرامج الجديدة من المطوّرين المستقلين حتى يحمّلها عدد كافٍ من الناس. اضغط «" + L("More info") + "» ثم «" + L("Run anyway") + "».",
    "q4": "ما إصدارات ويندوز المدعومة؟", "a4": "ويندوز 10 وويندوز 11، بنظام 64 بت. لا توجد نسخة لماك أو لينكس حتى الآن.",
    "q5": "هل يعدِّل ملفات PDF الممسوحة ضوئيًا؟", "a5": "نعم. تحوِّل أداة التعرّف على النص (OCR) الصفحة الممسوحة إلى نص حقيقي، إما قابل للتعديل، أو كطبقة مخفية قابلة للبحث مع بقاء الصورة كما هي.",
    "q6": "هل يحافظ على الخطوط الأصلية؟", "a6": "يحافظ على الخط الأصلي متى أمكن، ويمكنك أيضًا اختيار الخط والحجم والخط العريض واللون بنفسك.",
    "q7": "كيف أحذفه؟", "a7": "احذف ملف " + L("Inkly.exe") + ". تبقى تواقيعك المحفوظة في مجلد Inkly داخل AppData إلى أن تحذفه أيضًا.",

    "don.title": "هل أفادك؟ اشترِ له حبرًا.", "don.sub": "لا إعلانات في Inkly ولا شيء يبيعه لك. التبرعات تغطي الوقت اللازم لتطويره.",
    "don.btn": "ادعم Inkly", "don.soon": "رابط التبرع سيتوفر قريبًا. شكرًا لرغبتك في المساعدة.", "don.fine": "دفع آمن عبر Stripe. اختر المبلغ الذي يناسبك.",
    "foot.tag": "محرِّر PDF مجاني لويندوز، بالعربية والإنجليزية.", "foot.donate": "تبرّع", "foot.rel": "كل الإصدارات", "foot.contact": "تواصل معنا"
  };

  var X = {
    en: { soon: "Soon", meta: "Version {v}, {n} MB, Windows 10 and 11", lang: "العربية", langAria: "التبديل إلى العربية", theme: "Switch between light and dark",
      on: "on", off: "off", ok: "Works", check: "Checks", wait: "Waits for you", title: "Inkly | Free PDF editor for Windows, Arabic & English",
      caps: ["Click a line and a small editor opens on it, with font, size, bold and colour.", "Select text to highlight, underline, strike, copy or edit it.",
        "Place your saved signature, then move or resize it.", "A scanned invoice after OCR. Every line is now text you can edit.",
        "Twelve formats, with pages, compression and a password.", "Draw a signature, type it, or use a picture of it."] },
    ar: { soon: "قريبًا", meta: "الإصدار {v}، {n} ميغابايت، ويندوز 10 و11", lang: "English", langAria: "Switch to English", theme: "التبديل بين الفاتح والداكن",
      on: "متصل", off: "مفصول", ok: "يعمل", check: "يبحث", wait: "ينتظر عودته", title: "Inkly | محرِّر PDF مجاني لويندوز، بالعربية والإنجليزية",
      caps: ["انقر على سطر فيُفتح فوقه محرِّر صغير فيه الخط والحجم والخط العريض واللون.", "حدِّد نصًا لتظليله أو وضع خط تحته أو شطبه أو نسخه أو تعديله.",
        "ضع توقيعك المحفوظ، ثم انقله أو غيِّر حجمه.", "فاتورة ممسوحة بعد OCR: أصبح كل سطر نصًا يمكنك تعديله.",
        "اثنتا عشرة صيغة، مع اختيار الصفحات والضغط وكلمة المرور.", "ارسم توقيعك أو اكتبه أو استخدم صورة له."] }
  };

  var EN = {}, EN_ARIA = {};
  all("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); if (!(k in EN)) EN[k] = el.innerHTML; });
  all("[data-i18n-aria]").forEach(function (el) { EN_ARIA[el.getAttribute("data-i18n-aria")] = el.getAttribute("aria-label"); });
  var lang = root.lang === "ar" ? "ar" : "en";

  function applyLang() {
    root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
    all("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); el.innerHTML = lang === "ar" ? AR[k] || EN[k] : EN[k]; });
    all("[data-i18n-aria]").forEach(function (el) { var k = el.getAttribute("data-i18n-aria"); el.setAttribute("aria-label", lang === "ar" ? AR[k] : EN_ARIA[k]); });
    var x = X[lang];
    document.querySelector("#langToggle .lang-label").textContent = x.lang;
    $("langToggle").setAttribute("aria-label", x.langAria);
    $("langToggle").lang = lang === "ar" ? "en" : "ar";
    $("themeToggle").setAttribute("aria-label", x.theme);
    document.title = x.title;
    applyLinks(); showShot(shot); plugLabels(); watchMarks(); fitHeadline(); story(); keepClear();
    document.dispatchEvent(new CustomEvent("ps:lang", { detail: lang }));
  }

  /* ------------------------ Links from config.js ----------------------- */
  function real(u) { return typeof u === "string" && /^https:\/\//i.test(u) && u.indexOf("PASTE_") === -1; }
  function link(a, url, ok, fallback, blank) {
    a.href = ok ? url : fallback;
    a.classList.toggle("is-soon", !ok);
    if (ok) a.removeAttribute("aria-disabled"); else a.setAttribute("aria-disabled", "true");
    if (ok && blank) { a.target = "_blank"; a.rel = "noopener"; }
    var chip = a.querySelector(".soon-chip");
    if (ok) { if (chip) chip.remove(); return; }
    if (!chip) { chip = document.createElement("span"); chip.className = "soon-chip"; a.appendChild(chip); }
    chip.textContent = X[lang].soon;
  }
  function applyLinks() {
    var dl = CFG.DOWNLOAD_URL, dlOk = real(dl), don = CFG.STRIPE_DONATE_URL, donOk = real(don);
    all(".js-download").forEach(function (a) { link(a, dl, dlOk, "#install"); });
    all(".js-download-soon").forEach(function (p) { p.hidden = dlOk; });
    all(".js-donate").forEach(function (a) { link(a, don, donOk, "#donate", true); });
    all(".js-donate-soon").forEach(function (p) { p.hidden = donOk; });
    all(".js-donate-fine").forEach(function (p) { p.hidden = !donOk; });
    all(".js-donate-plain").forEach(function (a) { if (donOk) { a.href = don; a.target = "_blank"; a.rel = "noopener"; } });
    var m = CFG.CONTACT_EMAIL, mOk = typeof m === "string" && /.+@.+\..+/.test(m) && !/example\.com$/i.test(m);
    all(".js-contact").forEach(function (a) { a.hidden = !mOk; if (mOk) a.href = "mailto:" + m; });
    all(".js-size").forEach(function (s) { s.textContent = X[lang].meta.replace("{v}", CFG.VERSION).replace("{n}", CFG.FILE_SIZE_MB); });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".is-soon");
    if (!a) return;
    e.preventDefault();
    var n = a.closest("section") && a.closest("section").querySelector(".note:not([hidden])");
    if (n && n.animate) n.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 400 });
    else $("install").scrollIntoView();
  });

  /* ------------------------------- Ink --------------------------------- */
  var inks = [];
  function inkColors() { return root.getAttribute("data-theme") === "dark" ? ["#0c0a1c", "#2a16d9"] : ["#eef0f6", "#2a16d9"]; }
  function startInk() {
    if (!window.InkField) return;
    var c = inkColors();
    inks.push({ f: new InkField($("heroInk"), { paper: c[0], ink: c[1], area: $("top") }), hero: true });
    inks.push({ f: new InkField($("footInk"), { paper: "#2a16d9", ink: "#d5e926", area: document.querySelector(".foot"), left: .58, right: .42, flow: .62, dose: 1.5, cover: .2 }) });
    window.__inks = inks;
  }

  function keepClear() {
    if (inks[0] && inks[0].f.keepClear) inks[0].f.keepClear([document.querySelector(".lead"), 76, document.querySelector(".hero-meta")]);
    if (inks[1] && inks[1].f.keepClear) inks[1].f.keepClear([document.querySelector(".foot-row")]);
  }

  /* ------------------------------ Theme -------------------------------- */
  $("themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark", b = this.getBoundingClientRect();
    function set() {
      root.setAttribute("data-theme", next);
      document.querySelector('meta[name="theme-color"]').content = next === "dark" ? "#0c0a1c" : "#eef0f6";
      try { localStorage.setItem("inkly-theme", next); } catch (e) {}
      var c = inkColors();
      inks.forEach(function (i) { if (i.hero && i.f.colors) i.f.colors(c[0], c[1]); });
      showShot(shot);
    }
    if (still || !document.startViewTransition) { set(); return; }
    var x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(set).ready.then(function () {
      root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(.5,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
  });
  $("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("ps-lang", lang); } catch (e) {}
    applyLang();
  });

  /* ------------------- The headline is editable, like a PDF ------------ */
  var ht = $("heroText"), he = $("heroEdit");
  ht.setAttribute("contenteditable", "plaintext-only");
  if (ht.contentEditable !== "plaintext-only") ht.setAttribute("contenteditable", "true");
  ht.setAttribute("spellcheck", "false"); ht.setAttribute("role", "textbox"); ht.setAttribute("aria-labelledby", "heroTip");
  function fitHeadline() {
    ht.style.fontSize = "";
    var room = he.parentNode.clientWidth - 24, w = ht.offsetWidth;
    if (w > room) ht.style.fontSize = Math.max(.16, room / w) + "em";
  }
  he.addEventListener("click", function (e) { if (e.target !== ht) ht.focus(); });
  ht.addEventListener("focus", function () {
    he.classList.add("used");
    var r = document.createRange(), s = getSelection(); r.selectNodeContents(ht); s.removeAllRanges(); s.addRange(r);
  });
  ht.addEventListener("beforeinput", function (e) {
    if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") { e.preventDefault(); ht.blur(); return; }
    if (e.data && ht.textContent.length + e.data.length > 34 && getSelection().isCollapsed) e.preventDefault();
  });
  ht.addEventListener("input", function () {
    if (ht.textContent.length > 60) ht.textContent = ht.textContent.slice(0, 60);
    ht.dir = "auto"; fitHeadline();
    var f = inks[0] && inks[0].f, r = ht.getBoundingClientRect(), h = $("top").getBoundingClientRect();
    if (!f || !f.burst || still) return;
    var rtl = getComputedStyle(ht).direction === "rtl";
    f.burst(clamp(((rtl ? r.left : r.right) - h.left) / h.width, .02, .98), (r.top + r.height * .55 - h.top) / h.height, .006);
  });
  ht.addEventListener("blur", function () { if (!ht.textContent.trim()) { ht.innerHTML = lang === "ar" ? AR["hero.t2"] : EN["hero.t2"]; fitHeadline(); } getSelection().removeAllRanges(); });
  ht.addEventListener("keydown", function (e) { if (e.key === "Escape") ht.blur(); });

  /* ------------------------------- Nav --------------------------------- */
  var nav = $("nav"), hero = $("top"), lastY = 0;
  function navState() {
    var y = scrollY, solid = y > hero.offsetHeight - 76;
    nav.classList.toggle("solid", solid);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle("away", y > 160 && y > lastY && !nav.contains(document.activeElement)); lastY = y; }
  }
  nav.addEventListener("focusin", function () { nav.classList.remove("away"); });

  /* ---------------- Story: one page, driven by the scroll --------------- */
  var sec = $("story"), doc = $("stDoc"), fan = $("stFan"), pills = all(".fmt", fan), steps = all(".st", sec);
  var tot = $("stTot"), arT = $("stAr"), arFull = arT.textContent, sig = $("stSig").querySelector("path");
  var scan = $("stScan"), copy = $("stClean").cloneNode(true);
  copy.removeAttribute("id"); all("[id]", copy).forEach(function (n) { n.removeAttribute("id"); });
  all(".iv-ar, .iv-sig svg, .iv-due i, .hd", copy).forEach(function (n) { n.style.visibility = "hidden"; });
  scan.appendChild(copy);
  var ramp = function (s, a, b) { return clamp((s - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var lastTot = "", lastAr = -1;
  function story() {
    var r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    var s = clamp(-r.top / span, 0, 1) * 6, cur = Math.min(5, Math.floor(s + .02));
    steps.forEach(function (el, i) { el.classList.toggle("on", i === cur); el.classList.toggle("past", i < cur); });
    $("stBar").style.width = s / 6 * 100 + "%";
    /* read */
    var o = ramp(s, 1.12, 1.85), flat = ease(ramp(s, .85, 1.3));
    scan.style.clipPath = "inset(" + o * 100 + "% 0 0 0)"; scan.style.visibility = o >= 1 ? "hidden" : "";
    $("stBeam").style.top = o * 100 + "%"; $("stBeam").style.opacity = o > 0 && o < 1 ? 1 : 0;
    /* correct the total */
    $("stEdit").style.setProperty("--sel", ramp(s, 2.08, 2.16) * (1 - ramp(s, 2.93, 3)));
    var d = ramp(s, 2.22, 2.44), t = ramp(s, 2.5, 2.8), was = "$507.00", now = "$705.00";
    var txt = t > 0 ? now.slice(0, 1 + Math.round(t * 6)) : was.slice(0, 7 - Math.round(d * 6)), car = s > 2.16 && s < 2.93;
    if (txt + car !== lastTot) { tot.textContent = txt; tot.classList.toggle("caret", car); lastTot = txt + car; }
    /* write Arabic */
    var n = Math.round(ramp(s, 3.1, 3.82) * arFull.length), ac = s > 3.04 && s < 3.95, key = n + (ac ? .5 : 0);
    if (key !== lastAr) { arT.textContent = arFull.slice(0, n); arT.classList.toggle("caret", ac); lastAr = key; }
    /* highlight and sign */
    $("stHl").style.transform = "scaleX(" + ease(ramp(s, 4.08, 4.34)) + ")";
    var g = ramp(s, 4.4, 4.88); sig.style.strokeDashoffset = 1 - g; sig.style.opacity = g > 0 ? 1 : 0;
    /* export */
    var e = ease(ramp(s, 5.02, 5.6)), narrow = innerWidth <= 860;
    doc.style.transform = "rotate(" + (-4.5 * (1 - flat)) + "deg) scale(" + (.95 + .05 * flat - e * (narrow ? .44 : .5)) + ")";
    var w = fan.clientWidth, h = fan.clientHeight, rx = Math.min(w * (narrow ? .4 : .4), 330), ry = Math.min(h * (narrow ? .43 : .365), 350);
    pills.forEach(function (p, i) {
      var a = (i + .5) / 12 * Math.PI * 2 - Math.PI / 2, q = ease(ramp(s, 5.08 + i * .022, 5.42 + i * .022));
      p.style.opacity = ramp(q, .25, .8);
      p.style.transform = "translate(-50%,-50%) translate(" + Math.cos(a) * rx * q + "px," + Math.sin(a) * ry * q + "px) scale(" + (.5 + .5 * q) + ")";
    });
  }

  var tick = 0;
  function onScroll() { if (!tick) tick = requestAnimationFrame(function () { tick = 0; navState(); story(); }); }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { fitHeadline(); keepClear(); onScroll(); });

  /* ------------------------- Highlighter swipes ------------------------ */
  var marks = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); marks.unobserve(x.target); } });
  }, { rootMargin: "0px 0px -22% 0px" }) : null;
  function watchMarks() { all("mark").forEach(function (m) { if (marks) marks.observe(m); else m.classList.add("in"); }); }

  /* --------------------------- Arabic slider --------------------------- */
  var cmp = $("cmp"), cr = $("cmpRange"), touched = false;
  function cut() { cmp.style.setProperty("--cut", cr.value + "%"); cmp.classList.toggle("far-r", cr.value > 84); cmp.classList.toggle("far-l", cr.value < 16); }
  cr.addEventListener("input", function () { touched = true; cut(); });
  cut();
  if (!still && "IntersectionObserver" in window) new IntersectionObserver(function (en, ob) {
    if (!en[0].isIntersecting) return; ob.disconnect();
    var t0 = performance.now();
    (function go(t) { if (touched) return; var k = clamp((t - t0) / 1900, 0, 1); cr.value = 96 - 54 * ease(k); cut(); if (k < 1) requestAnimationFrame(go); })(t0);
  }, { threshold: .45 }).observe(cmp);

  /* ---------------------------- Screenshots ---------------------------- */
  var SHOTS = [["edit"], ["mark"], ["sign"], ["ocr"], ["export", 1584, 968], ["sigdialog", 1280, 1100, true]], shot = 0;
  function shotSrc(i) { var s = SHOTS[i]; return "assets/app/" + s[0] + "-" + (root.getAttribute("data-theme") === "dark" && !s[3] ? "dark" : "light") + ".webp"; }
  function showShot(i) {
    shot = i; var s = SHOTS[i], im = $("shotImg"), src = shotSrc(i);
    if (im.getAttribute("src") !== src) im.src = src;
    im.width = s[1] || 2160; im.height = s[2] || 1350; im.alt = X[lang].caps[i];
    $("shotCap").textContent = X[lang].caps[i];
    $("shotOpen").classList.toggle("dlg", !!s[1]);
    $("shotPanel").setAttribute("aria-labelledby", "tab" + i);
    all("[role=tab]", $("shotTabs")).forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
  }
  $("shotTabs").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) showShot(+b.getAttribute("data-i")); });
  $("shotTabs").addEventListener("keydown", function (e) {
    var fwd = { ArrowDown: 1, ArrowUp: -1, ArrowRight: lang === "ar" ? -1 : 1, ArrowLeft: lang === "ar" ? 1 : -1 }[e.key];
    if (!fwd) return;
    e.preventDefault(); showShot((shot + fwd + SHOTS.length) % SHOTS.length); $("tab" + shot).focus();
  });
  var lb = $("lightbox");
  $("shotOpen").addEventListener("click", function () { $("lbImg").src = shotSrc(shot); $("lbImg").alt = X[lang].caps[shot]; if (lb.showModal) lb.showModal(); });
  lb.addEventListener("click", function () { lb.close(); });

  /* ------------------------- Unplug, SmartScreen ------------------------ */
  var plug = $("plug");
  function plugLabels() {
    var on = plug.getAttribute("aria-checked") === "true", x = X[lang];
    $("plugState").textContent = on ? x.on : x.off;
    all("#jobs .ok").forEach(function (b) { b.textContent = x.ok; });
    document.querySelector("#jobs .chk").textContent = on ? x.check : x.wait;
    $("privacy").classList.toggle("off", !on);
  }
  plug.addEventListener("click", function () { plug.setAttribute("aria-checked", plug.getAttribute("aria-checked") === "true" ? "false" : "true"); plugLabels(); });
  $("ssMore").addEventListener("click", function () { $("ss").classList.add("open"); });

  /* Buttons fill with ink from the point where the pointer enters. */
  all(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); });
  });

  $("year").textContent = new Date().getFullYear();
  startInk(); applyLang(); navState();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitHeadline(); keepClear(); });
})();
