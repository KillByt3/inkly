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
    "nav.story": "كيف يعمل", "nav.tools": "الأدوات", "nav.privacy": "الخصوصية", "nav.faq": "الأسئلة", "nav.download": "تحميل",
    "hero.t1": "أعد كتابة", "hero.t2": "أي ملف PDF", "hero.tip": "انقر لتعديل هذا العنوان",
    "hero.lead": "Inkly محرِّر PDF مجاني لويندوز. انقر على أي سطر وغيِّره، بالعربية أو الإنجليزية. وقِّع مستنداتك، واقرأ الصفحات الممسوحة ضوئيًا، وصدِّر إلى 12 صيغة.",
    "hero.free": "مجاني، بلا حساب ولا علامة مائية.",
    "cta.download": "حمِّل لويندوز", "cta.try": "جرّبه في هذه الصفحة", "dl.soon": "رابط التحميل سيتوفر قريبًا.",

    "ft.title": "ملف PDF يمكنك تغييره.",
    "ft1.t": "عدِّل النص", "ft1.d": "انقر على أي سطر واكتب.",
    "ft2.t": "وقِّع", "ft2.d": "ارسم توقيعك مرة، ثم ضعه أينما تريد.",
    "ft3.t": "اقرأ صفحة ممسوحة", "ft3.d": "يحوِّل OCR صورة الصفحة إلى نص.",
    "ft4.t": "اكتب بالعربية", "ft4.d": "تتصل الحروف وتُكتب من اليمين إلى اليسار.",

    "try.title": "هذا يعمل فعلًا. <mark>انقر على أي سطر.</mark>",
    "try.sub": "غيِّر النص، وانقل الصورة، ووقِّع، أو شغِّل OCR على الإيصال.",
    "d.export": "تصدير", "d.editText": "تعديل النص", "d.popHint": "Enter للتطبيق · Esc للإلغاء", "d.fontOrig": "الخط الأصلي",
    "d.delete": "حذف", "d.cancel": "إلغاء", "d.apply": "تطبيق", "d.selected": "المحدَّد",
    "d.ocrBtn": "التعرّف على النص (OCR)", "d.exportBtn": "التصدير إلى 12 صيغة", "d.expTitle": "تصدير", "d.expSub": "اختر صيغة، وستُضمَّن تعديلاتك في كل تصدير.",

    "st.title": "صفحة ممسوحة، من البداية إلى النهاية",
    "s1.t": "تبدأ كصورة.", "s1.d": "الفاتورة الممسوحة مجرد صورة لورقة، ولا توجد فيها كلمة واحدة يمكنك النقر عليها.",
    "s2.t": "ثم تُضاء الأنوار.", "s2.d": "يقرأ OCR الصفحة بالعربية والإنجليزية، ويترك مكانها نصًا حقيقيًا.",
    "s3.t": "الإجمالي خاطئ. صحِّحه.", "s3.d": "انقر على الرقم، واكتب الصحيح، ثم اضغط Enter. ويبقى الخط كما هو متى أمكن.",
    "s4.t": "أضف سطرًا بالعربية.", "s4.d": "تتصل الحروف ويسير السطر من اليمين إلى اليسار، في الصفحة نفسها مع الإنجليزية.",
    "s5.t": "ظلِّل، ثم وقِّع.", "s5.d": "توقيعك محفوظ على جهازك، وجاهز للصفحة التالية.",
    "s6.t": "أرسله بأي صيغة.", "s6.d": "اثنتا عشرة صيغة، وكل تعديل أجريته ينتقل معها.",

    "ar.title": "اكتب شيئًا بالعربية.", "ar.label": "نص عربي",
    "ar.sub": "في برامج كثيرة تتفكك الحروف وتنعكس. أما Inkly فيصلها ويكتبها من اليمين إلى اليسار.",
    "ar.bad": "في برامج أخرى كثيرة", "ar.good": "في Inkly",

    "to.title": "كل ما تحتاجه الصفحة", "sh.cap": "صور حقيقية من Inkly 1.1. انقر لترى النافذة كاملة.", "sh.zoom": "اعرض النافذة كاملة", "sh.close": "إغلاق",
    "g0": "تعديل سطر", "gd0": "انقر على النص فيُفتح فوقه محرِّر صغير فيه الخط والحجم والخط العريض واللون.",
    "g1": "التظليل", "gd1": "حدِّد كلمات لتظليلها أو وضع خط تحتها أو شطبها أو نسخها أو تعديلها.",
    "g2": "التوقيع", "gd2": "ارسم توقيعك مرة واحدة، أو اكتبه، أو استخدم صورة له، ثم ضعه حيث تريد.",
    "g3": "قراءة صفحة ممسوحة", "gd3": "يحوِّل OCR الصفحة الممسوحة إلى نص يمكنك النقر عليه وتصحيحه.",
    "g4": "تعبئة نموذج", "gd4": "اكتب في الحقول، وحدِّد المربعات، واختر التواريخ. مفتاح Tab ينقلك إلى التالي.",
    "g5": "بحث واستبدال", "gd5": "غيِّر كلمة أو اسمًا في المستند كله دفعة واحدة.",
    "g6": "ترتيب الصفحات", "gd6": "اسحب الصفحات إلى ترتيبها، ودوِّرها وكرِّرها وادمجها واستخرجها أو احذفها.",
    "g7": "حماية بكلمة مرور", "gd7": "تشفير AES-256، وأنت تقرّر من يمكنه الطباعة أو النسخ أو التعديل.",
    "g8": "تصغير الملف", "gd8": "ثلاثة مستويات، وتُحفظ نسخة أصغر بجانب الملف الأصلي.",
    "g9": "الطباعة", "gd9": "اختر الصفحات وعدد النسخ والألوان، وشاهد المعاينة أولًا.",
    "fm.in": "يفتح", "fm.out": "يصدِّر",

    "pr.title": "انزع القابس.<br><mark>سيبقى يعمل.</mark>",
    "pr.sub": "كل تعديل وقراءة وتصدير يتم على جهازك. لا رفع للملفات ولا سحابة ولا حساب.",
    "pr.net": "الإنترنت",
    "j0": "تعديل صفحة", "j2": "قراءة صفحة ممسوحة", "j3": "توقيع عقد", "j4": "التصدير إلى Word", "j5": "البحث عن نسخة جديدة",

    "in.title": "ملف واحد.<br><mark>بلا تثبيت.</mark>",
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
      on: "on", off: "off", ok: "Works", check: "Checks", wait: "Waits for you", title: "Inkly | Free PDF editor for Windows, Arabic & English" },
    ar: { soon: "قريبًا", meta: "الإصدار {v}، {n} ميغابايت، ويندوز 10 و11", lang: "English", langAria: "Switch to English", theme: "التبديل بين الفاتح والداكن",
      on: "متصل", off: "مفصول", ok: "يعمل", check: "يبحث", wait: "ينتظر عودته", title: "Inkly | محرِّر PDF مجاني لويندوز، بالعربية والإنجليزية" }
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
    applyLinks(); showShot(shot); plugLabels(); cable && cable.reset();
    watchMarks(); fitHeadline(); keepClear(); Scenes.refresh();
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
  var footInk = null, foot = $("foot");
  function inkColors() { return root.getAttribute("data-theme") === "dark" ? { wall: "#0c0a1c" } : { wall: "#eef0f6" }; }
  function startInk() {
    if (!window.InkField) return; var c = inkColors();
    window.HeroInk = new InkField($("heroInk"), { paper: c.wall, ink: "#2a16d9", area: $("top") });
    /* The last screen begins as a wave of ink that runs into the yellow above it. */
    footInk = new InkField($("footInk"), { paper: "#2a16d9", ink: "#d5e926", rim: "#d5e926", area: foot, left: .58, right: .46, flow: .62, dose: 1.5, cover: .2, lip: function () { return parseFloat(getComputedStyle(foot).getPropertyValue("--lip")) / 100 * innerHeight / foot.offsetHeight; }, onfail: function () { foot.classList.add("dry"); } });
  }
  function keepClear() {
    if (window.HeroInk && HeroInk.keepClear) HeroInk.keepClear([document.querySelector(".lead"), 76, document.querySelector(".hero-meta")]);
    if (footInk && footInk.keepClear) footInk.keepClear([document.querySelector(".foot-row")]);
  }

  /* ------------------------- Highlighter swipes ------------------------ */
  var marks = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); marks.unobserve(x.target); } });
  }, { rootMargin: "0px 0px -22% 0px" }) : null;
  function watchMarks() { all("mark").forEach(function (m) { if (marks) marks.observe(m); else m.classList.add("in"); }); }

  /* ------------------------------ Theme -------------------------------- */
  $("themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark", b = this.getBoundingClientRect();
    function set() {
      root.setAttribute("data-theme", next);
      document.querySelector('meta[name="theme-color"]').content = next === "dark" ? "#0c0a1c" : "#eef0f6";
      try { localStorage.setItem("inkly-theme", next); } catch (e) {}
      var c = inkColors(); if (HeroInk.colors) HeroInk.colors(c.wall, "#2a16d9"); 
      showShot(shot); Scenes.refresh();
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
    var f = window.HeroInk, r = ht.getBoundingClientRect(), h = $("top").getBoundingClientRect();
    if (!f || !f.burst || still) return;
    var rtl = getComputedStyle(ht).direction === "rtl";
    f.burst(clamp(((rtl ? r.left : r.right) - h.left) / h.width, .02, .98), (r.top + r.height * .55 - h.top) / h.height, .006);
  });
  ht.addEventListener("blur", function () { if (!ht.textContent.trim()) { ht.innerHTML = lang === "ar" ? AR["hero.t2"] : EN["hero.t2"]; fitHeadline(); } getSelection().removeAllRanges(); });
  ht.addEventListener("keydown", function (e) { if (e.key === "Escape") ht.blur(); });

  /* ------------------------------- Nav --------------------------------- */
  var nav = $("nav"), lastY = 0, tick = 0;
  function navState() {
    tick = 0; var y = scrollY; nav.classList.toggle("solid", y > 60);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle("off", y > 60 && y > lastY && !nav.contains(document.activeElement)); lastY = y; }
  }
  addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(navState); }, { passive: true });
  nav.addEventListener("focusin", function () { nav.classList.remove("off"); });
  /* "Try it here" scrolls to the moment the page has landed. */
  all('a[href="#try"]').forEach(function (a) { a.addEventListener("click", function (e) {
    if (Scenes.still || !root.classList.contains("threed")) return; e.preventDefault();
    var f = $("film"); scrollTo({ top: f.offsetTop + f.offsetHeight - $("filmStage").offsetHeight, behavior: "smooth" });
  }); });

  /* ------------------------- Arabic, typed by hand --------------------- */
  var arIn = $("arIn");
  function broken() { /* what an editor without Arabic shaping does: single letters, left to right */
    var b = $("arBad"); b.textContent = "";
    Array.from(arIn.value).forEach(function (c) { if (/[\u064B-\u0652]/.test(c)) { if (b.lastChild) b.lastChild.textContent += c; return; } var i = document.createElement("i"); i.textContent = c === " " ? "\u00a0" : c; b.appendChild(i); });
    fitArabic();
  }
  function fitArabic() {
    arIn.style.fontSize = ""; var z = parseFloat(getComputedStyle(arIn).fontSize), w = arIn.scrollWidth, room = arIn.clientWidth;
    if (w > room) arIn.style.fontSize = Math.max(28, z * room / w * .98) + "px";
  }
  arIn.addEventListener("input", broken); arIn.addEventListener("keydown", function (e) { if (e.key === "Enter") arIn.blur(); });
  addEventListener("resize", function () { fitArabic(); fitHeadline(); keepClear(); Scenes.measure(); }); broken();

  /* ---------------------------- Screenshots ---------------------------- */
  /* name, then where the camera goes: centre x, centre y, zoom */
  var SHOTS = [["edit", .46, .3, 1.75], ["mark", .44, .24, 1.8], ["sign", .42, .78, 1.75], ["ocr", .46, .55, 1.6], ["form", .46, .34, 1.75], ["find", .9, .72, 2.1], ["pages", .22, .55, 1.6], ["lock", .5, .5, 1.75], ["shrink", .5, .5, 1.75], ["print", .5, .5, 1.75]], shot = 0, push = 0;
  function shotSrc(i) { return "assets/app/" + SHOTS[i][0] + "-" + (root.getAttribute("data-theme") === "dark" ? "dark" : "light") + ".webp"; }
  function camera(i) {
    var s = SHOTS[i], z = s[3], x = clamp(.5 - s[1] * z, 1 - z, 0), y = clamp(.5 - s[2] * z, 1 - z, 0);
    $("shotImg").style.transform = "translate(" + x * 100 + "%," + y * 100 + "%) scale(" + z + ")";
  }
  function showShot(i) {
    var changed = i !== shot, im = $("shotImg"), src = shotSrc(i); shot = i;
    im.alt = $("tab" + i).querySelector("b").textContent + ". " + $("tab" + i).querySelector("span").textContent;
    if (im.getAttribute("src") !== src) {
      if (changed && !still && im.animate) { /* cut to the whole window, then move in */
        im.style.transition = "none"; im.style.transform = "none"; im.src = src; clearTimeout(push);
        im.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 260 });
        push = setTimeout(function () { im.style.transition = ""; camera(i); }, 420);
      } else { im.src = src; camera(i); }
    } else if (!changed) camera(i);
    $("shotPanel").setAttribute("aria-labelledby", "tab" + i);
    all("[role=tab]", $("shotTabs")).forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    var t = $("tab" + i), box = $("shotTabs"); if (changed && box.scrollWidth > box.clientWidth + 4) box.scrollTo({ left: t.offsetLeft - (box.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  }
  $("shotTabs").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) showShot(+b.getAttribute("data-i")); });
  $("shotTabs").addEventListener("keydown", function (e) {
    var fwd = { ArrowDown: 1, ArrowUp: -1, ArrowRight: lang === "ar" ? -1 : 1, ArrowLeft: lang === "ar" ? 1 : -1 }[e.key];
    if (!fwd) return;
    e.preventDefault(); showShot((shot + fwd + SHOTS.length) % SHOTS.length); $("tab" + shot).focus();
  });
  var lb = $("lightbox");
  $("shotOpen").addEventListener("click", function () { $("lbImg").src = shotSrc(shot); $("lbImg").alt = $("shotImg").alt; if (lb.showModal) lb.showModal(); });
  lb.addEventListener("click", function () { lb.close(); });

  /* ------------------------------ The cable ---------------------------- */
  var plug = $("plug"), cable = null;
  function plugLabels() {
    var on = plug.getAttribute("aria-checked") === "true", x = X[lang];
    $("plugState").textContent = on ? x.on : x.off;
    all("#jobs .ok").forEach(function (b) { b.textContent = x.ok; });
    document.querySelector("#jobs .chk").textContent = on ? x.check : x.wait;
    $("privacy").classList.toggle("off", !on);
  }
  function setPlug(on) { plug.setAttribute("aria-checked", on); plugLabels(); }

  cable = (function () { /* a rope of small segments with a network plug on the end */
    var sec = $("privacy"), svg = $("cable"), box = $("socket"), G = $("plugG"), paths = all("path[class^=c]", svg), N = 26, n = [], seg = 16, port = { x: 0, y: 0 }, m = 1, W = 0, H = 0, floor = 0, inn = true, hold = null, wall = null, ang = 0, seen = false, on = false, last = 0;
    function reset() {
      var a = sec.getBoundingClientRect(), b = box.getBoundingClientRect(); W = a.width; H = a.height; if (!W) return; m = root.dir === "rtl" ? -1 : 1; svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      port = { x: (m > 0 ? b.left : b.right) - a.left - m * 20, y: b.top - a.top + b.height * .5 }; floor = H - 34;
      var j = $("jobs").getBoundingClientRect(); wall = (m > 0 ? j.right < b.left : j.left > b.right) ? (m > 0 ? j.right : j.left) - a.left + m * 70 : null; /* stay off the list */
      var end = { x: port.x - m * 62, y: port.y }, root0 = { x: port.x - m * Math.min(360, W * .55), y: H + 30 }; seg = Math.hypot(end.x - root0.x, end.y - root0.y) * 1.22 / (N - 1); n = [];
      for (var i = 0; i < N; i++) { var t = i / (N - 1), x = root0.x + (end.x - root0.x) * t, y = root0.y + (end.y - root0.y) * t; n.push({ x: x, y: y, px: x, py: y }); }
      inn = plug.getAttribute("aria-checked") === "true"; for (i = 0; i < 160; i++) sim(1 / 60); draw();
    }
    function sim(dt) {
      var i, k, a, b, tail = n[N - 1];
      for (i = 1; i < N; i++) { a = n[i]; var vx = (a.x - a.px) * .985, vy = (a.y - a.py) * .985; a.px = a.x; a.py = a.y; a.x += vx; a.y += vy + 1500 * dt * dt * (i > N - 3 ? 1.6 : 1); }
      for (k = 0; k < 18; k++) {
        for (i = 0; i < N - 1; i++) { a = n[i]; b = n[i + 1]; var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d, wa = i ? .5 : 0, wb = i ? .5 : 1; a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; }
        if (hold) { tail.x = hold.x; tail.y = hold.y; } else if (inn) { tail.x = port.x - m * 62; tail.y = port.y; n[N - 2].y += (port.y + 1 - n[N - 2].y) * .6; }
        if (wall !== null) for (i = 1; i < N; i++) if ((n[i].x - wall) * m < 0) n[i].x = wall;
        for (i = 1; i < N; i++) if (n[i].y > floor && i > 5) { n[i].y = floor; n[i].x -= (n[i].x - n[i].px) * .4; }
      }
      var p = n[N - 3], want = Math.atan2(tail.y - p.y, (tail.x - p.x) * m); if (inn) want = 0; if (hold) { var near = clamp(1 - Math.hypot(hold.x - (port.x - m * 62), hold.y - port.y) / 190, 0, 1); want *= 1 - near; }
      var df = Math.atan2(Math.sin(want - ang), Math.cos(want - ang)); ang += df * (inn ? .5 : .16);
    }
    function draw() {
      var s = "M" + n[0].x.toFixed(1) + " " + n[0].y.toFixed(1), i; for (i = 1; i < N - 1; i++) s += "Q" + n[i].x.toFixed(1) + " " + n[i].y.toFixed(1) + " " + ((n[i].x + n[i + 1].x) / 2).toFixed(1) + " " + ((n[i].y + n[i + 1].y) / 2).toFixed(1); s += "L" + n[N - 1].x.toFixed(1) + " " + n[N - 1].y.toFixed(1);
      paths.forEach(function (p) { p.setAttribute("d", s); });
      G.setAttribute("transform", "translate(" + n[N - 1].x.toFixed(1) + " " + n[N - 1].y.toFixed(1) + ") scale(" + m + " 1) rotate(" + (ang * 57.2958).toFixed(2) + ") translate(62 0)");
    }
    function loop(t) { if (!seen) { on = false; return; } requestAnimationFrame(loop); var c = Math.min(3, Math.max(1, Math.round((t - last) / 16.7))); last = t; while (c--) sim(1 / 60); draw(); }
    function pt(e) { var a = sec.getBoundingClientRect(); return { x: e.clientX - a.left, y: e.clientY - a.top }; }
    var off = null;
    G.addEventListener("pointerdown", function (e) { e.preventDefault(); G.setPointerCapture(e.pointerId); var p = pt(e), a = n[N - 1]; off = { x: a.x - p.x, y: a.y - p.y }; hold = { x: a.x, y: a.y }; root.classList.add("grabbing"); });
    G.addEventListener("pointermove", function (e) {
      if (!hold) return; var p = pt(e), x = p.x + off.x, y = p.y + off.y, hx = port.x - m * 62, d = Math.hypot(x - hx, y - port.y), a = n[0], reach = seg * (N - 1) * .99, l = Math.hypot(x - a.x, y - a.y);
      if (inn && d < 46) { hold = { x: hx + (x - hx) * .25 * (((x - hx) * m) < 0 ? 1 : 0), y: port.y }; return; } /* it holds on for a moment */
      if (inn) { inn = false; setPlug(false); }
      if (l > reach) { x = a.x + (x - a.x) / l * reach; y = a.y + (y - a.y) / l * reach; }
      if (wall !== null && (x - wall) * m < 0) x = wall;
      if ((x - hx) * m > 0 && Math.abs(y - port.y) < 160) x = hx; hold = { x: x, y: Math.min(y, floor) };
    });
    function drop() { if (!hold) return; var hx = port.x - m * 62; if (!inn && Math.hypot(hold.x - hx, hold.y - port.y) < 58) { inn = true; setPlug(true); } hold = null; root.classList.remove("grabbing"); }
    G.addEventListener("pointerup", drop); G.addEventListener("pointercancel", drop);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting && !still; if (seen && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(sec);
    if (window.ResizeObserver) new ResizeObserver(reset).observe(sec);
    return { reset: reset, set: function (v) { inn = v; if (!v && n.length) { n[N - 1].px += m * 9; n[N - 1].py += 5; } if (still) for (var i = 0; i < 200; i++) sim(1 / 60); draw(); } };
  })();
  plug.addEventListener("click", function () { var v = plug.getAttribute("aria-checked") !== "true"; setPlug(v); cable.set(v); });
  $("ssMore").addEventListener("click", function () { $("ss").classList.add("open"); });

  /* Buttons fill with ink from the point where the pointer enters. */
  all(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); });
  });

  $("year").textContent = new Date().getFullYear();
  startInk(); Scenes.start(); applyLang(); navState();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitArabic(); fitHeadline(); keepClear(); Scenes.measure(); cable.reset(); });
})();
