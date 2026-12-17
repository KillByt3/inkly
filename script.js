/* Inkly website: theme, language, links, screenshots. No build step. */
(function () {
  "use strict";

  var CFG = window.PDFSTUDIO_CONFIG || {};
  var root = document.documentElement;

  /* ------------------------------------------------------------------
   * Translations. English is read from the HTML itself; Arabic is here.
   * ------------------------------------------------------------------ */
  var AR = {
    "skip": "تخطَّ إلى المحتوى",
    "nav.features": "المزايا",
    "nav.screens": "العرض التجريبي",
    "nav.install": "التثبيت",
    "nav.faq": "الأسئلة الشائعة",
    "nav.donate": "ادعمنا",
    "nav.download": "تحميل",

    "hero.pill": "مجاني · بدون حساب · بدون علامة مائية",
    "hero.title": "محرِّر PDF المجاني<br>لنظام ويندوز",
    "strip.label": "يفتح ويصدِّر الملفات التي تستخدمها يوميًا",
    "more.title": "وكل ما تتوقعه من محرِّر PDF",
    "why.sub": "يعمل Inkly دون اتصال بالإنترنت تمامًا. التعديل والتعرّف على النصوص والتصدير، كلها تتم على جهازك، بالعربية والإنجليزية.",
    "p1.t": "يعمل دون إنترنت",
    "p1.d": "لا حاجة إلى الاتصال بالإنترنت أبدًا.",
    "p2.t": "بلا رفع للملفات",
    "p2.d": "لا يُرسَل أي شيء إلى خادم أو سحابة.",
    "p3.t": "بلا حساب",
    "p3.d": "افتح البرنامج وابدأ، دون تسجيل أو بريد إلكتروني.",
    "p4.t": "العربية والإنجليزية",
    "p4.d": "الواجهة والكتابة والتعرّف على النصوص باللغتين.",
    "foot.product": "المنتج",
    "foot.help": "المساعدة",
    "hero.lead": "مع Inkly، انقر على أي نص لتعديله، واكتب بالعربية من اليمين إلى اليسار، ووقِّع مستنداتك، وحوِّل الصفحات الممسوحة ضوئيًا إلى نص، وصدِّر إلى ١٢ صيغة. كل ذلك على جهازك.",
    "hero.download": "حمِّل لويندوز",
    "hero.secondary": "جرِّب العرض التجريبي",
    "hero.meta": "ويندوز 10 و11 · 64 بت · ملف EXE واحد بدون تثبيت",
    "hero.soon": "رابط التحميل سيتوفر قريبًا. عُد إلينا بعد قليل.",
    "alt.hero": "برنامج Inkly أثناء تعديل سطر في تقرير سنوي، مع نافذة تعديل النص مفتوحة",

    "feat.eyebrow": "المزايا",
    "feat.title": "كل ما تحتاجه لتعديل ملفات PDF",
    "feat.sub": "بلا اشتراكات ولا رفع للملفات ولا إعلانات. افتح الملف وابدأ التعديل.",
    "f1.t": "عدِّل النص بنقرة",
    "f1.d": "انقر على كلمة أو سطر أو فقرة وغيِّرها، واختر الخط والحجم والخط العريض واللون من نافذة صغيرة.",
    "f2.t": "اسحب لتنقل",
    "f2.d": "اسحب النصوص والصور إلى أي مكان في الصفحة. ويمكنك نقل الأشكال والرسومات والتظليل والتوقيعات وتغيير حجمها ولونها أو حذفها.",
    "f3.t": "عربية حقيقية من اليمين إلى اليسار",
    "f3.d": "اكتب بالعربية كما ينبغي أن تظهر: حروف متصلة واتجاه صحيح، جنبًا إلى جنب مع الإنجليزية في الصفحة نفسها.",
    "f4.t": "التعرّف الضوئي على النصوص (OCR)",
    "f4.d": "حوِّل الصفحات الممسوحة ضوئيًا إلى نص حقيقي باستخدام OCR المدمج في ويندوز، بالعربية والإنجليزية. اجعله قابلًا للتعديل أو للبحث فقط.",
    "f5.t": "توقيعات محفوظة",
    "f5.d": "ارسم توقيعك أو اكتبه أو أضفه كصورة مرة واحدة، فيُحفظ على جهازك ويكون جاهزًا لكل مستند.",
    "f6.t": "يفتح كل الملفات تقريبًا",
    "f6.d": "PDF وWord وExcel وCSV وPowerPoint والصور وEPUB وTXT وMarkdown وHTML وXPS.",
    "f7.t": "التصدير إلى ١٢ صيغة",
    "f7.d": "PDF وDOCX وXLSX وPPTX وPNG وJPG وTIFF وSVG وHTML وMD وTXT وEPUB، وتعديلاتك محفوظة في كل صيغة.",
    "f8.t": "تبييض ومسح وبحث واستبدال",
    "f8.d": "غطِّ أي جزء أو امسحه، واستبدل كلمة في المستند كله دفعة واحدة، مع تراجع وإعادة بلا حدود.",
    "f9.t": "أدوات الصفحات",
    "f9.d": "تدوير الصفحات وتكرارها واستخراجها ودمج الملفات وإعادة ترتيب الصفحات من الشريط الجانبي.",
    "f10.t": "وضع داكن وفاتح",
    "f10.d": "واجهة عصرية أنيقة بشريط عنوان مخصص، وتبديل بين الوضع الداكن والفاتح بنقرة واحدة.",
    "f11.t": "كلمة مرور وضغط الملفات",
    "f11.d": "احمِ ملف PDF بكلمة مرور، وصغِّر حجم الملفات الكبيرة قبل إرسالها.",
    "f12.t": "تعبئة نماذج PDF",
    "f12.d": "اكتب في حقول النماذج، وحدِّد المربعات، واختر التواريخ، بالعربية أو الإنجليزية. اضغط Tab للانتقال إلى الحقل التالي.",
    "f13.t": "الطباعة",
    "f13.d": "اضغط Ctrl+P لاختيار الصفحات وعدد النسخ والألوان أو الرمادي، مع معاينة قبل الطباعة.",
    "f14.t": "يحدِّث نفسه",
    "f14.d": "يخبرك Inkly عند صدور نسخة جديدة ويثبِّتها لك بنقرة واحدة.",

    "shots.eyebrow": "عرض تجريبي مباشر",
    "shots.title": "شاهده أثناء العمل",
    "shots.sub": "جرّبه هنا مباشرة: انقر على النص لتعديله، واسحب العناصر، ووقِّع، وظلِّل، وشغِّل OCR. كل ذلك يعمل داخل متصفحك.",
    "s5": "نافذة التوقيع",
    "s6": "نافذة OCR",
    "g.title": "لقطات من البرنامج الحقيقي",
    "d.export": "تصدير",
    "d.editText": "تعديل النص",
    "d.popHint": "Enter للتطبيق · Esc للإلغاء",
    "d.fontOrig": "الخط الأصلي",
    "d.delete": "حذف",
    "d.cancel": "إلغاء",
    "d.apply": "تطبيق",
    "d.tool": "الأداة",
    "d.selected": "المحدَّد",
    "d.document": "المستند",
    "d.ocrBtn": "التعرّف على النص (OCR)",
    "d.exportBtn": "التصدير إلى ١٢ صيغة",
    "d.expTitle": "تصدير المستند",
    "d.expSub": "اختر صيغة، وستُضمَّن تعديلاتك في كل تصدير.",
    "d.note": "هذا عرض مبسَّط على الويب، أما البرنامج الحقيقي فيعمل على ملفات PDF الخاصة بك.",
    "s0": "تعديل النص",
    "s1": "إضافة صورة",
    "s7": "التظليل",
    "s2": "التوقيع",
    "s3": "OCR",
    "s4": "التصدير",
    "alt.sig": "نافذة التوقيع: ارسم أو اكتب أو أضف صورة",
    "cap.sig": "أنشئ توقيعك مرة واحدة واستخدمه دائمًا.",
    "alt.ocr": "نافذة التعرّف على النص مع اختيار العربية والإنجليزية",
    "cap.ocr": "تعرّف على النصوص العربية والإنجليزية على جهازك.",

    "why.eyebrow": "الخصوصية",
    "why.title": "ملفاتك لا تغادر جهازك أبدًا",
    "w1.t": "العربية والإنجليزية",
    "w1.d": "صُمِّم للغتين منذ اليوم الأول. يُكتب النص العربي من اليمين إلى اليسار بحروف متصلة صحيحة، ويقرأ OCR اللغتين معًا.",
    "w2.t": "خصوصيتك أولًا",
    "w2.d": "يعمل دون اتصال بالإنترنت تمامًا، وملفاتك لا تغادر جهازك أبدًا: لا رفع ولا سحابة ولا حساب ولا تتبُّع.",
    "w3.t": "صيغ كثيرة للفتح والتصدير",
    "w3.d": "افتح أكثر من ١٠ أنواع من الملفات وصدِّر إلى ١٢ صيغة، من Word وExcel إلى الصور والكتب الإلكترونية.",

    "ins.eyebrow": "طريقة التثبيت",
    "ins.title": "جاهز للعمل خلال دقيقة",
    "i1.t": "حمِّل البرنامج",
    "i1.d": "اضغط «تحميل» واحفظ الملف <b><bdi dir=\"ltr\">Inkly.exe</bdi></b>. إنه ملف واحد بحجم 167 ميغابايت تقريبًا.",
    "i2.t": "افتحه",
    "i2.d": "انقر على الملف نقرًا مزدوجًا، فلا حاجة إلى أي تثبيت. يمكنك إبقاؤه على سطح المكتب أو على فلاشة USB.",
    "i3.t": "إذا ظهر تحذير من ويندوز",
    "i3.d": "قد تعرض أداة SmartScreen رسالة «<bdi dir=\"ltr\">Windows protected your PC</bdi>» لأن البرنامج جديد ولم يُحمَّل كثيرًا بعد. اضغط <b><bdi dir=\"ltr\">More info</bdi></b> (مزيد من المعلومات) ثم <b><bdi dir=\"ltr\">Run anyway</bdi></b> (تشغيل على أي حال).",

    "faq.eyebrow": "الأسئلة الشائعة",
    "faq.title": "أسئلة وأجوبة",
    "q1": "هل Inkly مجاني فعلًا؟",
    "a1": "نعم، مجاني للجميع للاستخدام الشخصي وفي العمل، بلا فترة تجريبية ولا علامة مائية ولا حساب. ويعتمد على التبرعات الاختيارية.",
    "q2": "هل تُرفع ملفاتي إلى أي مكان؟",
    "a2": "لا. كل شيء يتم على جهازك، بما في ذلك التعرّف على النصوص، والبرنامج يعمل دون إنترنت.",
    "q3": "لماذا يظهر تحذير SmartScreen من ويندوز؟",
    "a3": "يضع ويندوز علامة على البرامج الجديدة من المطوّرين المستقلين حتى يحمّلها عدد كافٍ من الناس. اضغط «<bdi dir=\"ltr\">More info</bdi>» ثم «<bdi dir=\"ltr\">Run anyway</bdi>»، وسيختفي التحذير مع الوقت.",
    "q4": "ما إصدارات ويندوز المدعومة؟",
    "a4": "ويندوز 10 وويندوز 11، بنظام 64 بت.",
    "q5": "هل يمكنه تعديل ملفات PDF الممسوحة ضوئيًا؟",
    "a5": "نعم. استخدم «التعرّف على النص (OCR)» لتحويل الصفحة الممسوحة إلى نص حقيقي، إما قابل للتعديل، أو مع إبقاء الصورة الأصلية وإضافة طبقة نص مخفية قابلة للبحث. العربية والإنجليزية مدعومتان.",
    "q6": "هل يحافظ على الخطوط الأصلية؟",
    "a6": "يحافظ Inkly على الخط الأصلي متى أمكن، ويمكنك أيضًا اختيار الخط والحجم والخط العريض واللون بنفسك من نافذة التعديل.",
    "q7": "هل يتوفر لنظام ماك أو لينكس؟",
    "a7": "ليس بعد. Inkly متاح لويندوز فقط حاليًا.",
    "q8": "كيف أحذف البرنامج؟",
    "a8": "احذف ملف EXE فقط، فلا يوجد مثبِّت ولا شيء آخر لإزالته.",

    "don.title": "Inkly مجاني",
    "don.sub": "إذا كان مفيدًا لك، يمكنك دعمه. التبرعات تغطي وقت التطوير وتُبقي البرنامج مجانيًا للجميع وبلا إعلانات.",
    "don.btn": "ادعم Inkly",
    "don.soon": "رابط التبرع سيتوفر قريبًا. شكرًا لرغبتك في المساعدة!",
    "don.fine": "دفع آمن عبر Stripe. اختر المبلغ الذي يناسبك.",

    "foot.tag": "محرِّر PDF مجاني لويندوز، بالعربية والإنجليزية.",
    "foot.contact": "تواصل معنا",
    "foot.made": "صُنع بعناية. ملفاتك تبقى على جهازك."
  };

  var EXTRA = {
    en: {
      soon: "Soon",
      size: "about {n} MB",
      langBtn: "العربية",
      langAria: "التبديل إلى العربية",
      themeAria: "Toggle light / dark theme",
      caps: [
        "Click any text to edit it. Font, size, bold and color are right there.",
        "Select text to highlight, underline, strike, copy or edit it. Shown in the light theme.",
        "Drop in a photo, resize it with the handles, and add a caption with Add text below.",
        "Place your saved signature, then move or resize it. Your signatures stay in the side panel.",
        "A scanned invoice after OCR: every line, Arabic too, is now real text you can edit.",
        "Export to 12 formats, with page range and image quality.",
        "Create a signature once by drawing, typing or importing an image, and reuse it.",
        "OCR in Arabic and English, using the OCR built into Windows, on your PC."
      ]
    },
    ar: {
      soon: "قريبًا",
      size: "حوالي {n} ميغابايت",
      langBtn: "English",
      langAria: "Switch to English",
      themeAria: "التبديل بين الوضع الفاتح والداكن",
      caps: [
        "انقر على أي نص لتعديله، والخط والحجم واللون في متناول يدك.",
        "حدِّد نصًا لتظليله أو وضع خط تحته أو شطبه أو نسخه أو تعديله. في الوضع الفاتح.",
        "أضف صورة، وغيِّر حجمها بالمقابض، وأضف تحتها تعليقًا بزر «إضافة نص أسفلها».",
        "ضع توقيعك المحفوظ ثم انقله أو غيِّر حجمه، وتواقيعك محفوظة في اللوحة الجانبية.",
        "فاتورة ممسوحة ضوئيًا بعد OCR: كل سطر، حتى العربي، أصبح نصًا حقيقيًا قابلًا للتعديل.",
        "صدِّر إلى ١٢ صيغة مع اختيار الصفحات وجودة الصور.",
        "أنشئ توقيعك مرة واحدة بالرسم أو الكتابة أو من صورة، واستخدمه دائمًا.",
        "التعرّف على النصوص العربية والإنجليزية باستخدام OCR المدمج في ويندوز، على جهازك."
      ]
    }
  };

  var SHOTS = [
    { src: "assets/edit-text.webp", w: 1600, h: 1000 },
    { src: "assets/highlight.webp", w: 1600, h: 1000 },
    { src: "assets/photo.webp", w: 1600, h: 1000 },
    { src: "assets/signature.webp", w: 1600, h: 1000 },
    { src: "assets/ocr.webp", w: 1600, h: 1000 },
    { src: "assets/export.webp", w: 714, h: 644 },
    { src: "assets/signature-dialog.webp", w: 612, h: 451 },
    { src: "assets/ocr-dialog.webp", w: 396, h: 444 }
  ];

  /* Capture the English text from the page so it can be restored. */
  var EN = {};
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var k = el.getAttribute("data-i18n");
    if (!(k in EN)) EN[k] = el.innerHTML;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    EN[el.getAttribute("data-i18n-alt")] = el.getAttribute("alt");
  });

  var lang = root.lang === "ar" ? "ar" : "en";
  var shotIndex = 0;

  function t(key) { return (lang === "ar" ? AR[key] : EN[key]) || EN[key] || ""; }

  function applyLang() {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
    });
    var x = EXTRA[lang];
    var lb = document.querySelector("#langToggle .lang-label");
    lb.textContent = x.langBtn;
    document.getElementById("langToggle").setAttribute("aria-label", x.langAria);
    document.getElementById("themeToggle").setAttribute("aria-label", x.themeAria);
    document.title = lang === "ar" ? "Inkly | محرِّر PDF مجاني لويندوز، بالعربية والإنجليزية" : "Inkly | Free PDF editor for Windows, Arabic & English";
    applyLinks();
    labelThumbs();
    document.dispatchEvent(new CustomEvent("ps:lang", { detail: lang }));
  }

  /* ------------------------------------------------------------------
   * Links from config.js, with "coming soon" states for placeholders.
   * ------------------------------------------------------------------ */
  function isRealUrl(u) {
    return typeof u === "string" && /^https:\/\//i.test(u) && u.indexOf("PASTE_") === -1;
  }

  /* Add or remove a small "Soon" badge inside a button. */
  function setChip(a, on) {
    var chip = a.querySelector(".soon-chip");
    if (on && !chip) { chip = document.createElement("span"); chip.className = "soon-chip"; a.appendChild(chip); }
    if (chip) { if (on) chip.textContent = EXTRA[lang].soon; else chip.remove(); }
  }

  function applyLinks() {
    var x = EXTRA[lang];
    var dl = CFG.DOWNLOAD_URL, dlOk = isRealUrl(dl);
    document.querySelectorAll(".js-download").forEach(function (a) {
      if (dlOk) {
        a.href = dl; a.classList.remove("is-soon"); a.removeAttribute("aria-disabled");
        setChip(a, false);
      } else {
        a.href = "#install"; a.classList.add("is-soon"); a.setAttribute("aria-disabled", "true");
        setChip(a, true);
      }
    });
    document.querySelectorAll(".js-download-soon").forEach(function (p) { p.hidden = dlOk; });

    var don = CFG.STRIPE_DONATE_URL, donOk = isRealUrl(don);
    document.querySelectorAll(".js-donate").forEach(function (a) {
      if (donOk) {
        a.href = don; a.target = "_blank"; a.rel = "noopener"; a.classList.remove("is-soon"); a.removeAttribute("aria-disabled");
        setChip(a, false);
      } else {
        a.href = "#donate"; a.removeAttribute("target"); a.classList.add("is-soon"); a.setAttribute("aria-disabled", "true");
        setChip(a, true);
      }
    });
    document.querySelectorAll(".js-donate-soon").forEach(function (p) { p.hidden = donOk; });
    document.querySelectorAll(".js-donate-fine").forEach(function (p) { p.hidden = !donOk; });
    document.querySelectorAll(".js-donate-plain").forEach(function (a) {
      if (donOk) { a.href = don; a.target = "_blank"; a.rel = "noopener"; } else { a.href = "#donate"; }
    });

    var mail = CFG.CONTACT_EMAIL;
    var mailOk = typeof mail === "string" && /.+@.+\..+/.test(mail) && !/example\.com$/i.test(mail);
    document.querySelectorAll(".js-contact").forEach(function (a) {
      a.hidden = !mailOk;
      if (mailOk) a.href = "mailto:" + mail;
    });

    var size = CFG.FILE_SIZE_MB ? x.size.replace("{n}", CFG.FILE_SIZE_MB) : "";
    var ver = CFG.VERSION ? (lang === "ar" ? "الإصدار " : "v") + CFG.VERSION : "";
    document.querySelectorAll(".js-size").forEach(function (s) {
      s.textContent = [ver, size].filter(Boolean).join(" · ");
    });
  }

  /* Keep "coming soon" buttons from jumping the page around. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".is-soon");
    if (!a) return;
    e.preventDefault();
    var section = a.closest("section");
    var note = section && section.querySelector(".js-download-soon:not([hidden]), .js-donate-soon:not([hidden])");
    if (a.classList.contains("nav-dl")) {
      document.getElementById("install").scrollIntoView({ behavior: "smooth" });
    } else if (note) {
      note.animate && note.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 400 });
    }
  });

  /* ------------------------------------------------------------------
   * Screenshot gallery + lightbox
   * ------------------------------------------------------------------ */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");

  function showShot(i) {
    shotIndex = (i + SHOTS.length) % SHOTS.length;
    var s = SHOTS[shotIndex], text = EXTRA[lang].caps[shotIndex];
    lbImg.src = s.src; lbImg.width = s.w; lbImg.height = s.h; lbImg.alt = text;
    lbCap.textContent = text;
  }
  function labelThumbs() {
    document.querySelectorAll("#gallery .thumb").forEach(function (b, i) {
      b.querySelector("img").alt = EXTRA[lang].caps[i];
    });
    if (lb.open) showShot(shotIndex);
  }
  document.getElementById("gallery").addEventListener("click", function (e) {
    var b = e.target.closest(".thumb");
    if (!b) return;
    showShot(+b.getAttribute("data-i"));
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
  });
  lb.addEventListener("click", function (e) {
    var act = e.target.closest("[data-lb]");
    if (act) {
      var a = act.getAttribute("data-lb");
      if (a === "close") lb.close();
      else showShot(shotIndex + (a === "next" ? 1 : -1));
      return;
    }
    if (e.target === lb) lb.close(); // click on the backdrop
  });
  lb.addEventListener("keydown", function (e) {
    var fwd = lang === "ar" ? "ArrowLeft" : "ArrowRight", back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) showShot(shotIndex + 1);
    if (e.key === back) showShot(shotIndex - 1);
  });

  /* ------------------------------------------------------------------
   * Theme + language toggles
   * ------------------------------------------------------------------ */
  document.getElementById("themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "light" ? "#ffffff" : "#09090b";
    try { localStorage.setItem("ps-theme", next); } catch (e) {}
  });

  document.getElementById("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("ps-lang", lang); } catch (e) {}
    applyLang();
  });

  /* Feature tiles: a soft light follows the pointer. */
  document.querySelectorAll(".tile").forEach(function (tile) {
    tile.addEventListener("pointermove", function (e) {
      var r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", (e.clientX - r.left) + "px");
      tile.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  applyLang();
})();
