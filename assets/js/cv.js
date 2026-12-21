// WAAI CV — builder, preview, print-to-PDF, saved data, old-CV review request
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const root = $("[data-cv]");
if (root) {
  let session = null, savedId = null;
  const form = $("[data-cv-form]");
  const preview = $("[data-cv-preview]");
  const msg = $("[data-cv-msg]");
  const TPL = ["classic", "modern", "compact"];
  let tpl = "classic", lang = AR ? "ar" : "en";

  const readList = (sel) => $$(sel, form).map((row) => {
    const o = {};
    row.querySelectorAll("input,textarea").forEach((i) => { o[i.dataset.k] = i.value.trim(); });
    return o;
  }).filter((o) => Object.values(o).some(Boolean));

  const collect = () => ({
    name: form.name.value.trim(), title: form.title.value.trim(), email: form.email.value.trim(),
    phone: form.phone.value.trim(), city: form.city.value.trim(), summary: form.summary.value.trim(),
    skills: form.skills.value.split(",").map((s) => s.trim()).filter(Boolean),
    languages: form.languages.value.split(",").map((s) => s.trim()).filter(Boolean),
    experience: readList("[data-exp-row]"), education: readList("[data-edu-row]")
  });

  const render = () => {
    const d = collect();
    const L = lang === "ar";
    const expHtml = d.experience.map((e) => `<div class="cv-item"><div class="cv-item-head"><strong>${esc(e.role)}</strong>${e.period ? `<span>${esc(e.period)}</span>` : ""}</div>${e.company ? `<div class="cv-sub">${esc(e.company)}</div>` : ""}${e.details ? `<p>${esc(e.details).replace(/\n/g, "<br>")}</p>` : ""}</div>`).join("");
    const eduHtml = d.education.map((e) => `<div class="cv-item"><div class="cv-item-head"><strong>${esc(e.degree)}</strong>${e.period ? `<span>${esc(e.period)}</span>` : ""}</div>${e.school ? `<div class="cv-sub">${esc(e.school)}</div>` : ""}</div>`).join("");
    preview.dir = L ? "rtl" : "ltr";
    preview.className = "cv-preview tpl-" + tpl + (L ? " rtl" : "");
    preview.innerHTML = `
      <header class="cv-head">
        <h1>${esc(d.name) || (L ? "اسمك هنا" : "Your name")}</h1>
        ${d.title ? `<p class="cv-role">${esc(d.title)}</p>` : ""}
        <p class="cv-contact">${[d.email, d.phone, d.city].filter(Boolean).map(esc).join(" · ") || (L ? "الإيميل · الموبايل · المدينة" : "Email · phone · city")}</p>
      </header>
      ${d.summary ? `<section class="cv-sec"><h2>${L ? "نبذة" : "Summary"}</h2><p>${esc(d.summary).replace(/\n/g, "<br>")}</p></section>` : ""}
      ${expHtml ? `<section class="cv-sec"><h2>${L ? "الخبرة" : "Experience"}</h2>${expHtml}</section>` : ""}
      ${eduHtml ? `<section class="cv-sec"><h2>${L ? "التعليم" : "Education"}</h2>${eduHtml}</section>` : ""}
      ${d.skills.length ? `<section class="cv-sec"><h2>${L ? "المهارات" : "Skills"}</h2><p>${d.skills.map(esc).join(" · ")}</p></section>` : ""}
      ${d.languages.length ? `<section class="cv-sec"><h2>${L ? "اللغات" : "Languages"}</h2><p>${d.languages.map(esc).join(" · ")}</p></section>` : ""}`;
  };

  const addRow = (box, keys) => {
    const row = document.createElement("div");
    row.className = "cv-row";
    row.innerHTML = keys.map(([k, ph, wide]) => wide
      ? `<textarea data-k="${k}" placeholder="${ph}" rows="2"></textarea>`
      : `<input data-k="${k}" placeholder="${ph}">`).join("") + `<button type="button" class="btn btn-ghost btn-sm" data-del-row>${AR ? "حذف" : "Remove"}</button>`;
    row.querySelector("[data-del-row]").addEventListener("click", () => { row.remove(); render(); });
    row.querySelectorAll("input,textarea").forEach((i) => i.addEventListener("input", render));
    box.appendChild(row);
  };
  const expBox = $("[data-exp]"), eduBox = $("[data-edu]");
  $("[data-add-exp]").addEventListener("click", () => addRow(expBox, [["role", AR ? "المسمى الوظيفي" : "Role"], ["company", AR ? "جهة العمل" : "Company"], ["period", AR ? "الفترة" : "Period"], ["details", AR ? "أهم المهام" : "Key duties", 1]]));
  $("[data-add-edu]").addEventListener("click", () => addRow(eduBox, [["degree", AR ? "المؤهل" : "Degree"], ["school", AR ? "الجهة" : "Institution"], ["period", AR ? "الفترة" : "Period"]]));

  form.addEventListener("input", render);
  $$("[data-tpl]").forEach((b) => b.addEventListener("click", () => { $$("[data-tpl]").forEach((x) => x.classList.remove("is-on")); b.classList.add("is-on"); tpl = b.dataset.tpl; render(); }));
  $$("[data-cv-lang]").forEach((b) => b.addEventListener("click", () => { $$("[data-cv-lang]").forEach((x) => x.classList.remove("is-on")); b.classList.add("is-on"); lang = b.dataset.cvLang; render(); }));

  async function loadSaved() {
    const { data: s } = await db.auth.getSession();
    session = s.session || null;
    if (!session) { if (msg) msg.textContent = AR ? "سجّل دخول عشان تحفظ سيرتك وترجع تعدّلها." : "Sign in to save and edit your CV later."; return; }
    const { data } = await db.from("waai_cvs").select("*").eq("user_id", session.user.id).maybeSingle();
    if (!data) return;
    savedId = data.id; tpl = data.template || "classic"; lang = data.lang || lang;
    const d = data.data || {};
    ["name", "title", "email", "phone", "city", "summary"].forEach((k) => { if (form[k] && d[k]) form[k].value = d[k]; });
    form.skills.value = (d.skills || []).join(", "); form.languages.value = (d.languages || []).join(", ");
    expBox.innerHTML = ""; (d.experience || []).forEach((e) => { addRow(expBox, [["role", AR ? "المسمى الوظيفي" : "Role"], ["company", AR ? "جهة العمل" : "Company"], ["period", AR ? "الفترة" : "Period"], ["details", AR ? "أهم المهام" : "Key duties", 1]]); const row = expBox.lastChild; Object.entries(e).forEach(([k, v]) => { const i = row.querySelector(`[data-k="${k}"]`); if (i) i.value = v; }); });
    eduBox.innerHTML = ""; (d.education || []).forEach((e) => { addRow(eduBox, [["degree", AR ? "المؤهل" : "Degree"], ["school", AR ? "الجهة" : "Institution"], ["period", AR ? "الفترة" : "Period"]]); const row = eduBox.lastChild; Object.entries(e).forEach(([k, v]) => { const i = row.querySelector(`[data-k="${k}"]`); if (i) i.value = v; }); });
    $$("[data-tpl]").forEach((x) => x.classList.toggle("is-on", x.dataset.tpl === tpl));
    $$("[data-cv-lang]").forEach((x) => x.classList.toggle("is-on", x.dataset.cvLang === lang));
    if (msg) msg.textContent = AR ? "لقينا سيرتك المحفوظة، عدّلها زي ما تحب." : "We loaded your saved CV.";
    render();
  }

  $("[data-cv-save]").addEventListener("click", async () => {
    if (!session) { msg.textContent = AR ? "سجّل دخول الأول." : "Sign in first."; return; }
    msg.textContent = AR ? "بيتحفظ…" : "Saving…";
    const payload = { user_id: session.user.id, lang, template: tpl, data: collect() };
    const { error } = await db.from("waai_cvs").upsert(payload, { onConflict: "user_id" });
    msg.textContent = error ? error.message : (AR ? "سيرتك اتحفظت. ترجع تعدّلها في أي وقت." : "Saved. You can come back and edit any time.");
  });

  $("[data-cv-print]").addEventListener("click", () => {
    const d = collect();
    if (!d.name) { msg.textContent = AR ? "اكتب اسمك الأول." : "Add your name first."; return; }
    document.body.classList.add("cv-printing");
    window.print();
    setTimeout(() => document.body.classList.remove("cv-printing"), 800);
  });

  const upInput = $("[data-cv-upload]");
  if (upInput) upInput.addEventListener("change", async () => {
    const file = upInput.files[0]; if (!file) return;
    const form = $("[data-cv-form]");
    const resetTs = () => { try { const id = form && form.dataset.tsWidget; if (id && window.turnstile) window.turnstile.reset(id); } catch (e) {} };
    const fail = (t) => { msg.textContent = t; upInput.value = ""; resetTs(); };
    if (!session) return fail(AR ? "سجّل دخول عشان تبعت ملفك وتاخد رقم مرجعي." : "Sign in to send your file and get a reference.");
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) return fail(AR ? "الملف لازم يكون PDF أو صورة JPG/PNG." : "The file must be PDF, JPG or PNG.");
    if (file.size > 5 * 1024 * 1024) return fail(AR ? "حجم الملف أكبر من ٥ ميجا." : "The file is larger than 5 MB.");
    if (!form.name.value.trim()) return fail(AR ? "اكتب اسمك في النموذج الأول، وبعدين ارفع الملف." : "Fill in your name in the form first, then upload.");
    if (!/^01[0125][0-9]{8}$/.test((form.phone.value || "").replace(/[\s-]/g, ""))) return fail(AR ? "اكتب رقم موبايل مصري صحيح في النموذج الأول، وبعدين ارفع الملف." : "Add a valid Egyptian mobile number in the form first, then upload.");

    msg.textContent = AR ? "بنتحقق…" : "Verifying…";
    const ref = "WAAI-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    // The request is verified server-side first: nothing is uploaded unless it is accepted.
    const res = await (window.waaiSubmit ? window.waaiSubmit("order", {
      ref, service: "cv",
      name: form.name.value.trim() || session.user.email, phone: form.phone.value.trim() || "",
      email: form.email.value.trim() || session.user.email,
      details: (AR ? "طلب مراجعة وتحسين سيرة ذاتية مرفوعة." : "Review and improve an uploaded CV.") + " [" + file.name + "]",
      timeline: AR ? "خلال أسبوع" : "Within a week"
    }, form) : Promise.resolve({ ok: false, error: "no-guard" }));
    if (!res.ok) {
      return fail(res.error === "no-token"
        ? (AR ? "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع." : "The security check has not finished. Wait a moment and try again.")
        : (AR ? "الملف ماتبعتش. جرب تبع." : "The file was not sent. Try again."));
    }
    const request = res.data && res.data.request;
    if (!request || !request.id) return fail(AR ? "حصلت مشكلة. جرب تبع." : "Something went wrong. Try again.");

    msg.textContent = AR ? "بيرفع…" : "Uploading…";
    const safe = file.name.replace(/[^\w.\-]/g, "_");
    const path = `${session.user.id}/cv/${Date.now()}-${safe}`;
    const up = await db.storage.from("waai-files").upload(path, file, { upsert: false });
    if (up.error) return fail(up.error.message);
    const ins = await db.from("waai_files").insert({ request_id: request.id, user_id: session.user.id, path, filename: file.name, size_bytes: file.size });
    if (ins.error) {
      // Never leave a file with no record behind.
      try { await db.storage.from("waai-files").remove([path]); } catch (e) {}
      return fail(ins.error.message);
    }
    msg.textContent = AR ? "وصلنا ملفك. رقم الطلب: " + ref : "Got your file. Reference: " + ref;
    const box = $("[data-cv-ref]"); if (box) { box.hidden = false; box.innerHTML = `<div class="ref-box"><div class="ref-code" dir="ltr">${esc(ref)}</div><p class="muted small">${AR ? "تابع الطلب من حسابك أو من صفحة المتابعة." : "Track it from your account or the tracking page."}</p></div>`; }
    upInput.value = ""; resetTs();
  });

  render(); setTimeout(loadSaved, 600);
}
