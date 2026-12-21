(function () {
  "use strict";
  var AR = document.documentElement.lang === "ar";
  var T = {
    ref: AR ? "رقم الطلب" : "Reference",
    service: AR ? "الخدمة" : "Service",
    name: AR ? "الاسم" : "Name",
    phone: AR ? "الموبايل" : "Mobile",
    email: AR ? "الإيميل" : "Email",
    details: AR ? "التفاصيل" : "Details",
    when: AR ? "الميعاد" : "Timeline",
    budget: AR ? "الميزانية" : "Budget",
    head: AR ? "طلب جديد — WAAI" : "New request — WAAI",
    copied: AR ? "تم النسخ" : "Copied",
    copyFail: AR ? "انسخ الرقم يدوي" : "Copy it manually",
    msg: AR ? "رسالة من الموقع" : "Message from the site"
  };

  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll(".has-menu").forEach(function (wrap) {
    var btn = wrap.querySelector("button");
    function set(open) { wrap.setAttribute("aria-expanded", open ? "true" : "false"); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(wrap.getAttribute("aria-expanded") !== "true"); });
    wrap.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".has-menu").forEach(function (w) { w.setAttribute("aria-expanded", "false"); });
  });

  var burger = document.querySelector("[data-burger]");
  var drawer = document.getElementById("drawer");
  if (burger && drawer) {
    drawer.hidden = false;
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  var items = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  var chips = document.querySelectorAll("[data-chips] .order-chip");
  var pvTitle = document.querySelector("[data-pv-title]");
  var pvLink = document.querySelector("[data-pv-link]");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      c.setAttribute("aria-pressed", "true");
      if (pvTitle) pvTitle.textContent = c.querySelector("span").textContent;
      if (pvLink && pvLink.tagName === "A") {
        pvLink.setAttribute("href", pvLink.getAttribute("href").split("?")[0] + "?type=" + c.dataset.type);
      }
    });
  });

  var orderForm = document.querySelector("[data-order-form]");
  if (orderForm) {
    var typeInput = orderForm.querySelector("[data-type-input]");
    var extraWrap = orderForm.querySelector("[data-extra]");
    var typeChips = orderForm.querySelectorAll("[data-chips] .order-chip");
    var refBox = document.querySelector("[data-ref-box]");
    var refCode = document.querySelector("[data-ref-code]");
    var waLink = document.querySelector("[data-wa-link]");
    var copyBtn = document.querySelector("[data-copy]");

    var EXTRA = {
      docs: [
        { id: "x-docs", label: AR ? "المستندات اللي عندك" : "Documents you have", select: AR ? ["كل المستندات", "بعضها", "مفيش، محتاج مساعدة"] : ["All of them", "Some of them", "None yet"] },
        { id: "x-target", label: AR ? "الوظيفة أو الجهة المستهدفة" : "Target job or employer", ph: AR ? "مثال: وظيفة فنية في شركة..." : "e.g. technician role at ..." }
      ],
      cv: [
        { id: "x-field", label: AR ? "تخصصك" : "Your field", ph: AR ? "مثال: فني كهرباء" : "e.g. electrical technician" },
        { id: "x-years", label: AR ? "سنين الخبرة" : "Years of experience", ph: AR ? "مثال: ٣" : "e.g. 3" },
        { id: "x-has", label: AR ? "عندك CV قديم؟" : "Do you have an old CV?", select: AR ? ["أيوه", "لأ"] : ["Yes", "No"] }
      ],
      job: [
        { id: "x-job", label: AR ? "الوظيفة وجهة العمل" : "Job and employer", ph: AR ? "مثال: فني صيانة — الشركة" : "e.g. Maintenance technician" },
        { id: "x-link", label: AR ? "رابط إعلان الوظيفة" : "Job post link", ph: "https://" },
        { id: "x-qual", label: AR ? "مؤهلك الدراسي" : "Your qualification", ph: AR ? "مثال: دبلوم صناعي" : "e.g. industrial diploma" },
        { id: "x-age", label: AR ? "سنك" : "Your age", ph: AR ? "مثال: ٢٦" : "e.g. 26" }
      ],
      website: [
        { id: "x-kind", label: AR ? "نوع الموقع" : "Site type", select: AR ? ["موقع شركة", "متجر", "موقع شخصي", "صفحة تعريفية", "حاجة تانية"] : ["Company site", "Store", "Personal site", "Landing page", "Something else"] },
        { id: "x-pages", label: AR ? "عدد الصفحات المتوقع" : "Roughly how many pages", ph: AR ? "مثال: ٥" : "e.g. 5" },
        { id: "x-domain", label: AR ? "عندك دومين؟" : "Do you have a domain?", select: AR ? ["أيوه", "لأ", "مش متأكد"] : ["Yes", "No", "Not sure"] }
      ],
      app: [
        { id: "x-plat", label: AR ? "المنصة" : "Platform", select: ["Android", "iOS", AR ? "الاثنين" : "Both"] },
        { id: "x-idea", label: AR ? "فكرة التطبيق في سطر" : "The app idea in one line", ph: AR ? "مثال: متابعة حضور الموظفين" : "e.g. staff attendance" }
      ],
      ad: [
        { id: "x-plat", label: AR ? "المنصة" : "Platform", select: ["Facebook", "Instagram", "TikTok", "LinkedIn", AR ? "أكتر من واحدة" : "More than one"] },
        { id: "x-goal", label: AR ? "هدف الإعلان" : "The goal", ph: AR ? "مثال: زيادة رسائل واتساب" : "e.g. more WhatsApp messages" },
        { id: "x-size", label: AR ? "المقاس المطلوب" : "Size needed", ph: AR ? "مثال: 1080×1080" : "e.g. 1080×1080" }
      ],
      video: [
        { id: "x-kind", label: AR ? "نوع الفيديو" : "Video type", select: AR ? ["إعلان قصير", "موشن جرافيك", "ريلز / شورتس", "مونتاج مواد موجودة"] : ["Short ad", "Motion graphics", "Reels / Shorts", "Editing existing footage"] },
        { id: "x-len", label: AR ? "المدة التقريبية" : "Rough length", ph: AR ? "مثال: ٣٠ ثانية" : "e.g. 30 seconds" },
        { id: "x-mat", label: AR ? "عندك مواد مصوّرة؟" : "Do you have footage?", select: AR ? ["أيوه", "لأ", "جزئياً"] : ["Yes", "No", "Partly"] }
      ],
      research: [
        { id: "x-topic", label: AR ? "موضوع البحث" : "Topic", ph: AR ? "مثال: سوق التوصيل في مصر" : "e.g. delivery market in Egypt" },
        { id: "x-pages", label: AR ? "عدد الصفحات التقريبي" : "Rough page count", ph: AR ? "مثال: ١٥" : "e.g. 15" },
        { id: "x-for", label: AR ? "الجهة اللي هتقدم له" : "Who it is for", ph: AR ? "مثال: جهة عمل" : "e.g. employer" }
      ],
      image: [
        { id: "x-kind", label: AR ? "نوع التصميم" : "Design type", select: AR ? ["بوستر", "صورة منتج", "منشور سوشيال", "تعديل صورة"] : ["Poster", "Product image", "Social post", "Photo edit"] },
        { id: "x-size", label: AR ? "المقاس" : "Size", ph: AR ? "مثال: A2 أو 1080×1350" : "e.g. A2 or 1080×1350" },
        { id: "x-use", label: AR ? "للطبع ولا للنشر؟" : "Print or screen?", select: AR ? ["طبع", "نشر", "الاثنين"] : ["Print", "Screen", "Both"] }
      ]
    };

    function renderExtra(type) {
      if (!extraWrap) return;
      extraWrap.innerHTML = "";
      (EXTRA[type] || []).forEach(function (f) {
        var d = document.createElement("div");
        d.className = "field";
        var lab = document.createElement("label");
        lab.setAttribute("for", f.id);
        lab.textContent = f.label;
        d.appendChild(lab);
        var el;
        if (f.select) {
          el = document.createElement("select");
          el.id = f.id;
          f.select.forEach(function (o) { var op = document.createElement("option"); op.textContent = o; el.appendChild(op); });
        } else {
          el = document.createElement("input");
          el.id = f.id;
          el.type = "text";
          if (f.ph) el.placeholder = f.ph;
        }
        el.dataset.label = f.label;
        d.appendChild(el);
        extraWrap.appendChild(d);
      });
    }

    function setType(id) {
      if (typeInput) typeInput.value = id;
      typeChips.forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.type === id ? "true" : "false"); });
      renderExtra(id);
    }
    typeChips.forEach(function (c) { c.addEventListener("click", function () { setType(c.dataset.type); }); });
    var params = new URLSearchParams(location.search);
    var initial = params.get("type");
    setType(EXTRA[initial] ? initial : "job");

    function bad(field, isBad) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("invalid", isBad);
      return isBad;
    }
    function phoneOk(v) { return /^01[0125][0-9]{8}$/.test((v || "").replace(/\s|-/g, "")); }

    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var badAny = false;
      var name = orderForm.querySelector("[name=name]");
      var phone = orderForm.querySelector("[name=phone]");
      var email = orderForm.querySelector("[name=email]");
      var details = orderForm.querySelector("[name=details]");
      badAny = bad(name, (name.value || "").trim().length < 3) || badAny;
      badAny = bad(phone, !phoneOk(phone.value)) || badAny;
      badAny = bad(email, !!(email.value || "").trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) || badAny;
      badAny = bad(details, (details.value || "").trim().length < 10) || badAny;
      var termsEl = orderForm.querySelector("[name=terms]");
      if (termsEl && !termsEl.checked) { termsEl.closest(".check-line").classList.add("invalid"); badAny = true; }
      else if (termsEl) { termsEl.closest(".check-line").classList.remove("invalid"); }
      if (badAny) {
        var first = orderForm.querySelector(".field.invalid");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      var d = new Date();
      var ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
      var rnd = "", chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      for (var i = 0; i < 4; i++) rnd += chars[Math.floor(Math.random() * chars.length)];
      var ref = "WAAI-" + ymd + "-" + rnd;

      var chip = orderForm.querySelector(".order-chip[aria-pressed=true] span");
      var typeLabel = chip ? chip.textContent : typeInput.value;
      var lines = [T.head, T.ref + ": " + ref, T.service + ": " + typeLabel, T.name + ": " + name.value.trim(), T.phone + ": " + phone.value.trim()];
      if (email.value.trim()) lines.push(T.email + ": " + email.value.trim());
      extraWrap.querySelectorAll("input,select").forEach(function (el) {
        if (el.value.trim()) lines.push(el.dataset.label + ": " + el.value.trim());
      });
      lines.push(T.details + ": " + details.value.trim());
      lines.push(T.when + ": " + orderForm.querySelector("[name=when]").value);
      var budget = orderForm.querySelector("[name=budget]");
      if (budget.value.trim()) lines.push(T.budget + ": " + budget.value.trim());

      if (refCode) refCode.textContent = ref;
      if (waLink) waLink.href = "https://wa.me/201015431627?text=" + encodeURIComponent(lines.join("\n"));
      if (refBox) { refBox.classList.add("show"); refBox.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var v = refCode ? refCode.textContent : "";
        function done() { copyBtn.textContent = T.copied; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(done, function () { window.prompt(T.copyFail, v); });
        } else { window.prompt(T.copyFail, v); }
      });
    }
  }

  var cf = document.querySelector("[data-contact-form]");
  if (cf) {
    var methodSel = cf.querySelector("[name=method]");
    var contactIn = cf.querySelector("[name=contact_value]");
    var contactLabel = cf.querySelector("[data-contact-label]");
    var contactErr = cf.querySelector("[data-contact-err]");
    var sendBtn = cf.querySelector("button[type=submit]");
    var sending = false;

    function phoneOk(v) { return /^01[0125][0-9]{8}$/.test((v || "").replace(/[\s-]/g, "")); }
    function emailOk(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || ""); }

    function syncMethod() {
      var m = methodSel.value;
      if (m === "email") {
        contactLabel.innerHTML = (AR ? "الإيميل" : "Email") + ' <span class="req">*</span>';
        contactIn.type = "email";
        contactIn.placeholder = "name@example.com";
        contactErr.textContent = AR ? "اكتب إيميل صحيح" : "Enter a valid email";
      } else {
        contactLabel.innerHTML = (AR ? (m === "phone" ? "رقم التليفون" : "رقم الواتساب") : (m === "phone" ? "Phone number" : "WhatsApp number")) + ' <span class="req">*</span>';
        contactIn.type = "tel";
        contactIn.setAttribute("inputmode", "tel");
        contactIn.placeholder = "01xxxxxxxxx";
        contactErr.textContent = AR ? "رقم مصري من ١١ رقم يبدأ بـ 01" : "Egyptian 11-digit number starting with 01";
      }
      contactIn.dir = "ltr";
    }
    if (methodSel) { syncMethod(); methodSel.addEventListener("change", function () { syncMethod(); contactIn.closest(".field").classList.remove("invalid"); }); }

    function note(kind, text) {
      var el = cf.querySelector("[data-contact-note]");
      if (!el) { el = document.createElement("p"); el.setAttribute("data-contact-note", ""); cf.insertBefore(el, cf.querySelector(".form-actions")); }
      el.className = "notice-line " + kind;
      el.textContent = text;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    cf.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (sending) return;
      var name = cf.querySelector("[name=name]");
      var inquiry = cf.querySelector("[name=inquiry]");
      var msg = cf.querySelector("[name=message]");
      var badAny = false;
      function bad2(f, b) { var w = f.closest(".field"); if (w) w.classList.toggle("invalid", b); return b; }
      badAny = bad2(name, (name.value || "").trim().length < 3) || badAny;
      badAny = bad2(inquiry, !(inquiry.value || "").trim()) || badAny;
      badAny = bad2(contactIn, methodSel.value === "email" ? !emailOk(contactIn.value.trim()) : !phoneOk(contactIn.value)) || badAny;
      badAny = bad2(msg, (msg.value || "").trim().length < 10) || badAny;
      if (badAny) {
        var first = cf.querySelector(".field.invalid");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      sending = true;
      var old = sendBtn.innerHTML;
      sendBtn.disabled = true;
      sendBtn.setAttribute("aria-busy", "true");
      sendBtn.textContent = AR ? "بيتبعت…" : "Sending…";

      var payload = {
        name: name.value.trim(),
        method: methodSel.value,
        contact_value: contactIn.value.trim(),
        inquiry: (inquiry.value || "").trim(),
        body: msg.value.trim()
      };
      var res = await (window.waaiSubmit ? window.waaiSubmit("contact", payload, cf) : Promise.resolve({ ok: false, error: "no-guard" }));

      if (!res.ok) {
        sending = false;
        sendBtn.disabled = false;
        sendBtn.removeAttribute("aria-busy");
        sendBtn.innerHTML = old;
        var code = res.error || "";
        var text;
        if (code === "no-token") text = AR ? "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع، أو كلمنا على واتساب: 01015431627." : "The security check has not finished yet. Wait a moment and try again, or message us on WhatsApp: 01015431627.";
        else if (code === "turnstile-rejected") text = AR ? "فحص الأمان فشل. جرب تبع، ولو مازال بيفشل كلمنا على واتساب: 01015431627." : "The security check failed. Try again, and if it keeps failing message us on WhatsApp: 01015431627.";
        else if (code === "network") text = AR ? "مشكلة في الاتصال. جرب تبع." : "Connection problem. Please try again.";
        else if (code === "name") text = AR ? "اكتب اسمك صح." : "Check your name.";
        else if (code === "contact") text = AR ? "رقم أو إيميل التواصل مش صح." : "Check your contact details.";
        else if (code === "message") text = AR ? "الرسالة قصيرة جدًا." : "The message is too short.";
        else text = AR ? "الرسالة ماتسجلتش. جرب تبع، ولو مازالت المشكلة كلمنا على واتساب: 01015431627." : "The message was not saved. Try again, and if it keeps failing message us on WhatsApp: 01015431627.";
        note("bad", text);
        return;
      }

      var c = (res.data && res.data.contact) || {};
      var ref = c.ref || "";
      var dup = !!(res.data && res.data.duplicate);
      var methodLabel = methodSel.options[methodSel.selectedIndex].text;
      var waText = [T.msg, (AR ? "الرقم المرجعي: " : "Reference: ") + ref, T.name + ": " + payload.name, (AR ? "رسالتي: " : "My message: ") + payload.body].join("\n");

      var box = document.querySelector("[data-contact-result]");
      if (!box) {
        box = document.createElement("div");
        box.className = "ref-box";
        box.setAttribute("data-contact-result", "");
        box.innerHTML = '<p style="font-size:14px;color:#c8d2e4;margin:0 0 12px"></p>' +
          '<div style="margin:0 0 12px;font-size:13px;color:#9bacc9"></div>' +
          '<div class="form-actions" style="margin:0 0 10px"><a class="btn btn-gold" data-contact-wa target="_blank" rel="noopener"></a>' +
          '<button class="btn btn-ghost" type="button" data-contact-copy></button></div>' +
          '<p style="font-size:14px;color:#c8d2e4;margin:0" data-contact-num></p>';
        cf.parentNode.insertBefore(box, cf.nextSibling);
      }
      var link = box.querySelector("[data-contact-wa]");
      link.href = "https://wa.me/201015431627?text=" + encodeURIComponent(waText);
      link.textContent = AR ? "تكمل على واتساب (اختياري)" : "Continue on WhatsApp (optional)";
      box.querySelector("p").innerHTML = (dup ? (AR ? "الرسالة دي مسجلة عندنا بالفعل." : "This message is already recorded.") : (AR ? "تم استلام رسالتك واتسجلت." : "Your message is received and recorded.")) +
        ' <bdi dir="ltr" style="color:#e0b256;font-weight:700">' + ref + '</bdi>';
      box.querySelector("div").textContent = AR
        ? "هيوصلك رد على " + methodLabel + " اللي كتبته. زر واتساب تحت اختياري لو حبيت تكمل معانا أسرع."
        : "We will reply on the " + methodLabel + " you gave. The WhatsApp button below is optional if you want a faster reply.";
      box.querySelector("[data-contact-num]").innerHTML = (AR ? "الرقم: " : "Number: ") + '<bdi dir="ltr" style="color:#e0b256;font-weight:700">01015431627</bdi>';
      var copy2 = box.querySelector("[data-contact-copy]");
      copy2.textContent = AR ? "انسخ الرقم" : "Copy the number";
      copy2.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("201015431627").then(function () { copy2.textContent = AR ? "اتنسخ" : "Copied"; }, function () { window.prompt("", "01015431627"); });
        } else { window.prompt("", "01015431627"); }
      };
      box.classList.add("show");
      cf.querySelectorAll("input,textarea,select,button").forEach(function (el) { el.disabled = true; });
      sendBtn.textContent = AR ? "تم الإرسال" : "Sent";
      sending = true;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
