// WAAI accounts — Supabase auth + data. Loaded only on account pages.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SUPABASE_URL = "https://wsxmyfffltmeasfoczcn.supabase.co";
const SUPABASE_KEY = "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-";
const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const AR = document.documentElement.lang === "ar";
const emptyState = (title, body, ctaText, ctaHref) => `<div class="empty-state">
  <svg viewBox="0 0 24 24" fill="none" stroke="#e0b256" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h7" stroke-linecap="round"/><circle cx="18" cy="16" r="3.2"/></svg>
  <strong>${esc(title)}</strong><span>${esc(body)}</span>${ctaText ? `<a href="${ctaHref}">${esc(ctaText)}</a>` : ""}</div>`;
const T = {
  needLogin: AR ? "لازم تسجل دخول الأول." : "Sign in first.",
  badEmail: AR ? "الإيميل مش مظبوط." : "That email does not look right.",
  shortPass: AR ? "كلمة السر لازم ٨ حروف على الأقل." : "Password needs at least 8 characters.",
  badPhone: AR ? "رقم مصري من ١١ رقم يبدأ بـ 01." : "Egyptian 11-digit number starting with 01.",
  nameShort: AR ? "اكتب اسمك." : "Enter your name.",
  created: AR ? "الحساب اتعمل. ابعتلنا طلبك من صفحة اطلب خدمتك." : "Account created. Send your request from the order page.",
  checkMail: AR ? "بعتنالك لينك تأكيد على الإيميل. افتحه وبعدها سجّل دخول." : "We sent a confirmation link to your email. Open it, then sign in.",
  wrong: AR ? "الإيميل أو كلمة السر غلط." : "Wrong email or password.",
  empty: AR ? "مفيش طلبات لسه." : "No requests yet.",
  saving: AR ? "جاري الحفظ..." : "Saving...",
  saved: AR ? "تم الحفظ" : "Saved",
  failed: AR ? "حصلت مشكلة، جرب تاني." : "Something went wrong, try again.",
  adminOnly: AR ? "الصفحة دي للمشرفين بس." : "This page is for admins only.",
  upload: AR ? "ارفع ملف" : "Upload a file",
  uploaded: AR ? "الملف اترفع" : "File uploaded",
  statuses: AR
    ? { new: "جديد", review: "قيد المراجعة", needs_info: "في انتظار استكمال بيانات العميل", awaiting_confirm: "في انتظار تأكيد الخدمة أو الرسوم", in_progress: "جاري التنفيذ", completed: "مكتمل", delivered: "اتسلّم", closed: "مقفول", cancelled: "ملغي" }
    : { new: "New", review: "In review", needs_info: "Waiting for client information", awaiting_confirm: "Waiting for service/fee confirmation", in_progress: "In progress", completed: "Completed", delivered: "Delivered", closed: "Closed", cancelled: "Cancelled" },
  services: AR
    ? { job: "تقديم على وظيفة", docs: "مراجعة مستندات التقديم", cv: "إعداد أو تحسين CV", website: "موقع", app: "تطبيق", ad: "إعلان", video: "فيديو", research: "بحث أو تقرير", image: "صورة أو بوستر" }
    : { job: "Job application", docs: "Document review", cv: "CV preparation", website: "Website", app: "App", ad: "Ad", video: "Video", research: "Research", image: "Image or poster" }
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const money = (n) => (n == null ? "—" : Number(n).toLocaleString("en-US"));
const when = (s) => new Date(s).toLocaleDateString(AR ? "ar-EG" : "en-GB", { day: "2-digit", month: "short", year: "numeric" });

function flash(el, msg, kind) {
  if (!el) return;
  el.textContent = msg;
  el.className = "notice-line " + (kind || "");
  el.hidden = false;
}

async function profile() {
  const { data: s } = await db.auth.getSession();
  if (!s.session) return null;
  const { data } = await db.from("waai_profiles").select("*").eq("id", s.session.user.id).maybeSingle();
  return { session: s.session, profile: data };
}

/* ---------------- signup ---------------- */
const signupForm = $("[data-signup]");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-msg]");
    const name = signupForm.name.value.trim();
    const phone = signupForm.phone.value.replace(/[\s-]/g, "");
    const email = signupForm.email.value.trim();
    const pass = signupForm.password.value;
    let bad = false;
    const mark = (el, on) => { el.closest(".field").classList.toggle("invalid", on); bad = bad || on; };
    mark(signupForm.name, name.length < 3);
    mark(signupForm.phone, !/^01[0125][0-9]{8}$/.test(phone));
    mark(signupForm.email, !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email));
    mark(signupForm.password, pass.length < 8);
    if (bad) return;
    signupForm.querySelector("button").disabled = true;
    const res = await (window.waaiSubmit ? window.waaiSubmit("signup", { email, password: pass, name, phone }, signupForm) : Promise.resolve({ ok: false, error: "no-guard" }));
    if (!res.ok) {
      signupForm.querySelector("button").disabled = false;
      flash(msg, res.error === "no-token" ? (AR ? "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع." : "The security check has not finished. Wait a moment and try again.") : String(res.error || ""), "bad");
      return;
    }
    const { data, error } = await db.auth.signInWithPassword({ email, password: pass });
    signupForm.querySelector("button").disabled = false;
    if (error) { flash(msg, error.message, "bad"); return; }
    if (data.session) { location.href = "../dashboard/"; }
    else { flash(msg, T.checkMail, "ok"); signupForm.reset(); }
  });
}

/* ---------------- login ---------------- */
const loginForm = $("[data-login]");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-msg]");
    loginForm.querySelector("button").disabled = true;
    const emailIn = loginForm.email.value.trim();
    const { error } = await db.auth.signInWithPassword({ email: emailIn, password: loginForm.password.value });
    loginForm.querySelector("button").disabled = false;
    try {
      await db.rpc("waai_log_login", { p_email: emailIn, p_outcome: error ? "failure" : "success", p_reason: error ? String(error.message || "").slice(0, 100) : null, p_agent: navigator.userAgent });
    } catch (err) { window.__waaiLoginLogError = String(err && (err.message || err)); /* never block sign-in on the audit log */ }
    if (error) { flash(msg, T.wrong, "bad"); return; }
    const next = new URLSearchParams(location.search).get("next");
    location.href = next === "admin" ? "../admin/" : "../dashboard/";
  });
}

$$("[data-logout]").forEach((b) => b.addEventListener("click", async (e) => {
  e.preventDefault();
  await db.auth.signOut();
  location.href = "../login/";
}));

/* ---------------- client dashboard ---------------- */
const dash = $("[data-dashboard]");
if (dash) {
  (async () => {
    const p = await profile();
    if (!p) { location.href = "../login/"; return; }
    $("[data-who]").textContent = p.profile?.full_name || p.session.user.email;
    $("[data-who-mail]").textContent = p.session.user.email;
    await loadRequests();
  })();

  async function loadRequests() {
    const box = $("[data-requests]");
    const { data, error } = await db.from("waai_requests").select("*").order("created_at", { ascending: false });
    if (error) { box.innerHTML = '<p class="muted">' + error.message + "</p>"; return; }
    if (!data.length) { box.innerHTML = emptyState(AR ? "لسه مفيش طلبات" : "No requests yet", AR ? "ابدأ طلبك الأول واختار الخدمة اللي محتاجها، وهنرد عليك بالسعر والمدة." : "Start your first request and pick the service you need; we will reply with price and timeline.", AR ? "اطلب خدمتك" : "Start a request", "../order/"); return; }
    box.innerHTML = data.map((r) => `
      <article class="req" data-req="${r.id}">
        <div class="req-top">
          <span class="req-ref" dir="ltr">${esc(r.ref)}</span>
          <span class="pill st-${r.status}">${T.statuses[r.status] || r.status}</span>
        </div>
        <h3>${esc(T.services[r.service] || r.service)}</h3>
        <p class="muted">${when(r.created_at)}${r.price ? " · " + money(r.price) + (AR ? " جنيه" : " EGP") : ""}</p>
        <p class="req-details">${esc((r.details || "").slice(0, 220))}</p>
        ${r.admin_note ? `<p class="req-note"><strong>${AR ? "ملاحظة المكتب" : "Office note"}:</strong> ${esc(r.admin_note)}</p>` : ""}
        <div class="req-files" data-files="${r.id}"></div>
        <div data-quote-box="${r.id}"></div>
        <div data-timeline="${r.id}"></div>
        <div data-msgs="${r.id}"></div>
        <form class="msg-form" data-msgform="${r.id}"><input name="body" placeholder="${AR ? 'اكتب رسالة للإدارة عن الطلب ده' : 'Message the office about this request'}" required><button class="btn btn-ghost btn-sm" type="submit">${AR ? 'إرسال' : 'Send'}</button></form>
        <label class="btn btn-ghost btn-sm file-btn">${T.upload}<input type="file" hidden data-up="${r.id}"></label>
        <span class="muted small" data-upmsg="${r.id}"></span>
      </article>`).join("");
    $$("[data-up]").forEach((inp) => inp.addEventListener("change", () => upload(inp)));
    data.forEach((r) => { listFiles(r.id); loadTimeline(r.id); loadMessages(r.id); loadQuote(r.id); });
    $$("[data-msgform]").forEach((f) => f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = f.dataset.msgform; const body = f.body.value.trim(); if (!body) return;
      const { data: s } = await db.auth.getSession();
      const ins = await db.from("waai_request_messages").insert({ request_id: id, author: "client", author_id: s.session.user.id, body });
      if (!ins.error) { f.reset(); loadMessages(id); }
    }));
  }

  async function listFiles(reqId) {
    const box = $(`[data-files="${reqId}"]`);
    const { data } = await db.from("waai_files").select("*").eq("request_id", reqId).order("created_at");
    if (!data || !data.length) return;
    box.innerHTML = data.map((f) => `<a class="file-chip" href="#" data-dl="${esc(f.path)}">${esc(f.filename)}</a>`).join("");
    $$("[data-dl]", box).forEach((a) => a.addEventListener("click", async (e) => {
      e.preventDefault();
      const { data: s } = await db.storage.from("waai-files").createSignedUrl(a.dataset.dl, 60);
      if (s?.signedUrl) window.open(s.signedUrl, "_blank", "noopener");
    }));
  }

  async function upload(inp) {
    const id = inp.dataset.up;
    const msg = $(`[data-upmsg="${id}"]`);
    const file = inp.files[0];
    if (!file) return;
    msg.textContent = T.saving;
    const { data: s } = await db.auth.getSession();
    const path = `${s.session.user.id}/${id}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    const up = await db.storage.from("waai-files").upload(path, file, { upsert: false });
    if (up.error) { msg.textContent = up.error.message; return; }
    const ins = await db.from("waai_files").insert({ request_id: id, user_id: s.session.user.id, path, filename: file.name, size_bytes: file.size });
    msg.textContent = ins.error ? ins.error.message : T.uploaded;
    if (!ins.error) listFiles(id);
  }
}

/* ---------------- admin ---------------- */
const admin = $("[data-admin]");
if (admin) {
  (async () => {
    const p = await profile();
    if (!p) { location.href = "../login/?next=admin"; return; }
    if (!["admin", "owner"].includes(p.profile?.role)) { admin.innerHTML = '<p class="muted">' + T.adminOnly + "</p>"; return; }
    $("[data-admin-body]").hidden = false;
    $("[data-who]").textContent = p.profile.full_name || p.session.user.email;
    await load();
  })();

  async function load() {
    const { data, error } = await db.from("waai_requests").select("*").order("created_at", { ascending: false });
    if (error) { $("[data-rows]").innerHTML = '<tr><td colspan="7">' + error.message + "</td></tr>"; return; }
    const counts = { total: data.length, open: 0, done: 0, cancelled: 0, revenue: 0, overdue: 0 };
    data.forEach((r) => {
      if (["new", "quoted", "in_progress", "review", "needs_info", "awaiting_confirm"].includes(r.status)) counts.open++;
      if (r.status === "delivered" || r.status === "closed" || r.status === "completed") counts.done++;
      if (r.status === "cancelled") counts.cancelled++;
      if (["delivered", "closed", "completed"].includes(r.status) && r.price) counts.revenue += Number(r.price);
      if (["new", "review", "needs_info", "awaiting_confirm", "in_progress"].includes(r.status) && (Date.now() - new Date(r.created_at).getTime()) > 7 * 864e5) counts.overdue++;
    });
    $("[data-c-total]").textContent = counts.total;
    $("[data-c-open]").textContent = counts.open;
    $("[data-c-done]").textContent = counts.done;
    $("[data-c-clients]").textContent = new Set(data.map((r) => r.user_id).filter(Boolean)).size;
    if ($("[data-c-cancelled]")) $("[data-c-cancelled]").textContent = counts.cancelled;
    if ($("[data-c-revenue]")) $("[data-c-revenue]").textContent = money(counts.revenue) + (AR ? " جنيه" : " EGP");
    if ($("[data-c-overdue]")) $("[data-c-overdue]").textContent = counts.overdue;
    renderTop(data); renderMonths(data); renderClients(data);
    $("[data-rows]").innerHTML = data.map((r) => `
      <tr data-id="${r.id}">
        <td dir="ltr"><strong>${esc(r.ref)}</strong><div class="muted small">${when(r.created_at)}</div></td>
        <td>${T.services[r.service] || r.service}</td>
        <td>${esc(r.name)}<div class="muted small" dir="ltr">${esc(r.phone)}</div></td>
        <td class="cell-details">${esc((r.details || "").slice(0, 160))}</td>
        <td><select data-status>${Object.entries(T.statuses).map(([k, v]) => `<option value="${k}"${k === r.status ? " selected" : ""}>${v}</option>`).join("")}</select></td>
        <td><input data-price class="mini" inputmode="decimal" value="${r.price ?? ""}" placeholder="—"></td>
        <td><button class="btn btn-gold btn-sm" data-save>${AR ? "حفظ" : "Save"}</button>
          <button class="btn btn-ghost btn-sm" data-quote="${r.id}">${AR ? "عرض سعر" : "Quote"}</button></td>
      </tr>`).join("");
    $$("[data-save]").forEach((b) => b.addEventListener("click", () => save(b.closest("tr"))));
    $$("[data-quote]").forEach((b) => b.addEventListener("click", () => {
      const tr = b.closest("tr");
      if (tr.nextElementSibling && tr.nextElementSibling.hasAttribute("data-quote-row")) {
        tr.nextElementSibling.remove();
        return;
      }
      const row = document.createElement("tr");
      row.setAttribute("data-quote-row", "");
      row.innerHTML = `<td colspan="6" style="background:rgba(224,178,86,.06)">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          <input data-q-amount class="mini" inputmode="decimal" placeholder="${AR ? "المبلغ بالجنيه" : "Amount EGP"}" style="max-width:120px">
          <input data-q-covers class="mini" placeholder="${AR ? "العرض بيشمل إيه؟ (اختياري)" : "What it covers (optional)"}" style="flex:1;min-width:180px">
          <button class="btn btn-gold btn-sm" data-q-send type="button">${AR ? "إرسال العرض" : "Send quote"}</button>
          <button class="btn btn-ghost btn-sm" data-q-cancel type="button">${AR ? "إلغاء" : "Cancel"}</button>
          <span class="muted small" data-q-msg></span>
        </div></td>`;
      tr.after(row);
      const msg = row.querySelector("[data-q-msg]");
      row.querySelector("[data-q-cancel]").addEventListener("click", () => row.remove());
      row.querySelector("[data-q-send]").addEventListener("click", async () => {
        const amount = row.querySelector("[data-q-amount]").value.trim();
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
          msg.className = "notice-line bad"; msg.textContent = AR ? "اكتب مبلغ صحيح." : "Enter a valid amount."; return;
        }
        const covers = row.querySelector("[data-q-covers]").value.trim();
        const btn = row.querySelector("[data-q-send]");
        btn.disabled = true; msg.className = "muted small"; msg.textContent = T.saving;
        const { error } = await db.from("waai_quotes").insert({ request_id: b.dataset.quote, amount: Number(amount), covers, note: null, created_by: null });
        btn.disabled = false;
        if (error) { msg.className = "notice-line bad"; msg.textContent = error.message; return; }
        msg.className = "notice-line ok"; msg.textContent = AR ? "العرض اتبعت وبيظهر في حساب العميل." : "Quote sent; it shows in the client account.";
        row.querySelector("[data-q-amount]").value = ""; row.querySelector("[data-q-covers]").value = "";
      });
    }));
  }

  async function save(tr) {
    const id = tr.dataset.id;
    const status = $("[data-status]", tr).value;
    const priceRaw = $("[data-price]", tr).value.trim();
    const patch = { status, price: priceRaw === "" ? null : Number(priceRaw) };
    const btn = $("[data-save]", tr);
    btn.disabled = true; btn.textContent = T.saving;
    const { error } = await db.from("waai_requests").update(patch).eq("id", id);
    btn.disabled = false; btn.textContent = error ? T.failed : T.saved;
    if (!error) setTimeout(() => { btn.textContent = AR ? "حفظ" : "Save"; }, 1600);
    await load();
  }
}

/* ---------------- order form → database ---------------- */
const orderForm = document.querySelector("[data-order-form]");
if (orderForm) {
  orderForm.addEventListener("submit", () => setTimeout(saveOrder, 80));
    // runs after the existing app.js handler builds the reference; read it back
  async function saveOrder() {
    const refEl = document.querySelector("[data-ref-code]");
    const ref = refEl ? refEl.textContent.trim() : null;
    if (!ref || !/^WAAI-\d{6}-/.test(ref)) return;
    const { data: s } = await db.auth.getSession();
    const chip = orderForm.querySelector(".order-chip[aria-pressed=true] span");
    const extra = {};
    orderForm.querySelectorAll("[data-extra] input,[data-extra] select").forEach((el) => {
      if (el.value.trim()) extra[el.dataset.label] = el.value.trim();
    });
    const payload = {
      ref,
      user_id: s.session ? s.session.user.id : null,
      service: orderForm.querySelector("[data-type-input]").value,
      name: orderForm.querySelector("[name=name]").value.trim(),
      phone: orderForm.querySelector("[name=phone]").value.trim(),
      email: orderForm.querySelector("[name=email]").value.trim() || null,
      details: orderForm.querySelector("[name=details]").value.trim(),
      extra,
      timeline: orderForm.querySelector("[name=when]").value,
      budget: orderForm.querySelector("[name=budget]").value.trim() || null
    };
    const box = document.querySelector("[data-ref-box]");
    const submitBtn = orderForm.querySelector("button[type=submit]");
    if (submitBtn) submitBtn.setAttribute("aria-busy", "true");
    const note = document.createElement("p");
    note.className = "muted small";
    note.textContent = T.saving;
    box.appendChild(note);
    const res = await (window.waaiSubmit ? window.waaiSubmit("order", payload, orderForm) : Promise.resolve({ ok: false, error: "no-guard" }));
    if (submitBtn) submitBtn.removeAttribute("aria-busy");
    note.textContent = res.ok ? (AR ? "الطلب اتسجل في النظام." : "Request saved in the system.")
      : res.error === "no-token" ? (AR ? "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع، أو كلمنا على واتساب 01015431627." : "The security check has not finished. Wait a moment and try again, or WhatsApp 01015431627.")
      : (AR ? "الطلب ما اتسجلش في النظام: " : "Could not save the request: ") + String(res.error || "");
  }
}


/* ================= admin: jobs, fees, export, notifications ================= */
const adminRoot = document.querySelector("[data-admin]");
if (adminRoot) {
  const jobsBox = document.querySelector("[data-admin-jobs]");
  const feesBox = document.querySelector("[data-admin-fees]");
  const jobForm = document.querySelector("[data-job-form]");

  async function loadJobs() {
    if (!jobsBox) return;
    const { data, error } = await db.from("waai_jobs").select("*").order("created_at", { ascending: false });
    if (error) { jobsBox.innerHTML = '<p class="muted">' + error.message + "</p>"; return; }
    if (!data.length) { jobsBox.innerHTML = '<p class="muted">' + (AR ? "مفيش وظائف مضافة." : "No jobs added yet.") + "</p>"; return; }
    jobsBox.innerHTML = data.map((j) => `
      <div class="job-row" data-job="${j.id}">
        <div>
          <strong>${esc(j.title)}</strong>
          <span class="muted small"> · ${esc(j.employer)} · ${j.sector === "government" ? (AR ? "حكومي" : "Government") : (AR ? "خاص" : "Private")}${j.deadline ? " · " + String(j.deadline).slice(0, 10) : ""}</span>
          ${j.published ? "" : '<span class="pill">' + (AR ? "مخفية" : "Hidden") + "</span>"}
        </div>
        <div class="job-row-actions">
          <button class="btn btn-ghost btn-sm" data-toggle="${j.id}" data-pub="${j.published}">${j.published ? (AR ? "إخفاء" : "Hide") : (AR ? "نشر" : "Publish")}</button>
          <button class="btn btn-ghost btn-sm" data-del="${j.id}">${AR ? "حذف" : "Delete"}</button>
        </div>
      </div>`).join("");
    jobsBox.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm(AR ? "تحذف الوظيفة دي؟" : "Delete this job?")) return;
      await db.from("waai_jobs").delete().eq("id", b.dataset.del);
      loadJobs();
    }));
    jobsBox.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", async () => {
      await db.from("waai_jobs").update({ published: b.dataset.pub !== "true" }).eq("id", b.dataset.toggle);
      loadJobs();
    }));
  }

  if (jobForm) {
    jobForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = jobForm;
      const msg = document.querySelector("[data-job-msg]");
      const num = (v) => (v && v.trim() ? Number(v) : null);
      const row = {
        title: f.title.value.trim(), employer: f.employer.value.trim(), sector: f.sector.value,
        governorate: f.governorate.value.trim() || null, qualification: f.qualification.value.trim() || null,
        deadline: f.deadline.value || null, age_min: num(f.age_min.value), age_max: num(f.age_max.value),
        source_url: f.source_url.value.trim() || null, description: f.description.value.trim() || null,
        published_at: f.published_at && f.published_at.value ? f.published_at.value : null,
        job_type: f.job_type ? f.job_type.value.trim() || null : null,
        workplace: f.workplace ? f.workplace.value.trim() || null : null,
        apply_start: f.apply_start && f.apply_start.value ? f.apply_start.value : null,
        specialty: f.specialty ? f.specialty.value.trim() || null : null,
        requirements: f.requirements ? f.requirements.value.trim() || null : null,
        status: f.status ? f.status.value : "open",
        published: f.published.checked
      };
      if (!row.title || !row.employer) { msg.textContent = AR ? "اكتب اسم الوظيفة والجهة." : "Job title and employer are required."; return; }
      msg.textContent = T.saving;
      const { error } = await db.from("waai_jobs").insert(row);
      msg.textContent = error ? error.message : T.saved;
      if (!error) { f.reset(); f.published.checked = true; loadJobs(); }
    });
  }

  async function loadFees() {
    if (!feesBox) return;
    const { data, error } = await db.from("waai_services").select("*").order("sort");
    if (error) { feesBox.innerHTML = '<p class="muted">' + error.message + "</p>"; return; }
    feesBox.innerHTML = data.map((s) => `
      <div class="fee-row" data-fee="${s.id}">
        <span>${AR ? s.label_ar : s.label_en}</span>
        <input class="mini" inputmode="decimal" value="${s.fee_egp ?? ""}" placeholder="${AR ? "تُحدد بعد المراجعة" : "quoted after review"}">
        <label class="check-line" style="margin:0"><input type="checkbox" ${s.is_from ? "checked" : ""} data-from> ${AR ? "تبدأ من" : "starting from"}</label>
        <button class="btn btn-ghost btn-sm" data-savefee>${AR ? "حفظ" : "Save"}</button>
        <span class="muted small" data-feemsg></span>
      </div>`).join("");
    feesBox.querySelectorAll("[data-savefee]").forEach((b) => b.addEventListener("click", async () => {
      const row = b.closest(".fee-row");
      const val = row.querySelector("input").value.trim();
      const msg = row.querySelector("[data-feemsg]");
      const isFrom = row.querySelector("[data-from]").checked;
      const { error } = await db.from("waai_services").update({ fee_egp: val === "" ? null : Number(val), is_from: isFrom }).eq("id", row.dataset.fee);
      msg.textContent = error ? error.message : T.saved;
    }));
  }

  const exportBtn = document.querySelector("[data-export]");
  if (exportBtn) exportBtn.addEventListener("click", async () => {
    exportBtn.disabled = true;
    const { data, error } = await db.from("waai_requests").select("*").order("created_at", { ascending: false });
    exportBtn.disabled = false;
    if (error) { alert(error.message); return; }
    const rows = data.map((r) => ({
      "الرقم المرجعي": r.ref, "الخدمة": T.services[r.service] || r.service, "الاسم": r.name,
      "الموبايل": r.phone, "الإيميل": r.email || "", "التفاصيل": r.details,
      "الميعاد": r.timeline || "", "الميزانية": r.budget || "", "الحالة": T.statuses[r.status] || r.status,
      "السعر": r.price ?? "", "تاريخ الطلب": new Date(r.created_at).toISOString().slice(0, 10)
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    try {
      const XLSX = await import("https://esm.sh/xlsx@0.18.5");
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "requests");
      XLSX.writeFile(wb, "waai-requests-" + stamp + ".xlsx");
    } catch (err) {
      const head = Object.keys(rows[0] || { "الرقم المرجعي": "" });
      const csv = "\uFEFF" + [head.join(",")].concat(rows.map((r) => head.map((h) => '"' + String(r[h] ?? "").replace(/"/g, '""') + '"').join(","))).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "waai-requests-" + stamp + ".csv";
      a.click();
    }
  });

  const note = document.querySelector("[data-new-note]");
  const showNew = async () => {
    if (!note) return;
    const { count } = await db.from("waai_requests").select("id", { count: "exact", head: true }).eq("status", "new");
    note.textContent = count ? (AR ? "فيه " + count + " طلب جديد محتاج مراجعة." : count + " new requests need review.") : (AR ? "مفيش طلبات جديدة." : "No new requests.");
    note.style.color = count ? "#fbeec2" : "";
  };
  loadJobs(); loadFees(); showNew();
}

/* ================= order page: fee + job prefill ================= */
const of2 = document.querySelector("[data-order-form]");
if (of2) {
  const feeBox = document.createElement("p");
  feeBox.className = "fee-line muted small";
  feeBox.style.margin = "14px 0 0";
  of2.appendChild(feeBox);

  async function refreshFee() {
    const type = of2.querySelector("[data-type-input]").value;
    const { data } = await db.from("waai_services").select("fee_egp,is_from,label_ar,label_en").eq("id", type).maybeSingle();
    if (!data) { feeBox.textContent = ""; return; }
    const label = AR ? data.label_ar : data.label_en;
    const from = data.is_from;
    feeBox.textContent = data.fee_egp
      ? (AR
          ? "رسوم " + label + ": " + (from ? "تبدأ من " : "") + Number(data.fee_egp).toLocaleString("en-US") + " جنيه" + (from ? "، والسعر النهائي بيتأكد بعد مراجعة الطلب." : "، بتتأكد معاك قبل الدفع.")
          : label + " fee: " + (from ? "from " : "") + Number(data.fee_egp).toLocaleString("en-US") + " EGP" + (from ? ", final price confirmed after we review the request." : ", confirmed with you before payment."))
      : (AR ? "رسوم " + label + ": تُحدد بعد مراجعة الطلب، وقبل أي دفع." : label + " fee: quoted after we review the request, before any payment.");
  }
  of2.addEventListener("click", (e) => { if (e.target.closest(".order-chip")) setTimeout(refreshFee, 30); });
  refreshFee();

  const qp = new URLSearchParams(location.search);
  const job = qp.get("job"), emp = qp.get("employer");
  if (job) {
    setTimeout(() => {
      const field = document.querySelector("#x-job");
      if (field && !field.value) field.value = job + (emp ? " — " + emp : "");
    }, 120);
  }
}


/* ================= phase 2: timeline, messages, support, admin extras ================= */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtTs = (x) => new Date(x).toLocaleString(AR ? "ar-EG" : "en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

async function loadTimeline(id) {
  const box = $(`[data-timeline="${id}"]`);
  if (!box) return;
  const { data } = await db.from("waai_request_events").select("*").eq("request_id", id).order("created_at");
  if (!data || !data.length) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="tl"><span class="tl-label">' + (AR ? "مراحل الطلب" : "Progress") + '</span>' +
    data.map((e) => `<div class="tl-item"><span class="tl-dot"></span><span><strong>${T.statuses[e.status] || e.status}</strong> <span class="muted small">${fmtTs(e.created_at)}</span></span></div>`).join("") + "</div>";
}

async function loadMessages(id) {
  const box = $(`[data-msgs="${id}"]`);
  if (!box) return;
  const { data } = await db.from("waai_request_messages").select("*").eq("request_id", id).order("created_at");
  if (!data || !data.length) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="msgs">' + data.map((m) =>
    `<div class="msg ${m.author}"><span class="msg-who">${m.author === "admin" ? (AR ? "الإدارة" : "Office") : (AR ? "انت" : "You")}</span><p>${esc(m.body)}</p><span class="muted small">${fmtTs(m.created_at)}</span></div>`).join("") + "</div>";
}

/* ---------------- support (tickets) ---------------- */
const supportRoot = $("[data-support]");
if (supportRoot) {
  (async () => {
    const p = await profile();
    if (!p) { location.href = "../login/?next=support"; return; }
    $("[data-who]").textContent = p.profile?.full_name || p.session.user.email;
    await loadTickets();
  })();
  const tForm = $("[data-ticket-form]");
  if (tForm) tForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("[data-ticket-msg]"); msg.textContent = T.saving;
    const { data: s } = await db.auth.getSession();
    let reqId = null;
    const refIn = (tForm.request_ref.value || "").trim();
    if (refIn) {
      const { data: rr } = await db.from("waai_requests").select("id").ilike("ref", refIn).maybeSingle();
      reqId = rr ? rr.id : null;
      if (!reqId) { msg.textContent = AR ? "مفيش طلب بالرقم ده في حسابك." : "No request with that reference in your account."; return; }
    }
    const res = await (window.waaiSubmit ? window.waaiSubmit("ticket", {
      subject: tForm.subject.value.trim(), category: tForm.category.value, request_id: reqId,
      body: tForm.body.value.trim()
    }, tForm) : Promise.resolve({ ok: false, error: "no-guard" }));
    if (!res.ok) { msg.textContent = res.error === "no-token" ? (AR ? "فحص الأمان لسه ماخلصش، جرب تبع." : "The security check has not finished, try again.") : String(res.error || ""); return; }
    const t = res.data.ticket;
    msg.textContent = AR ? "التذكرة اتفتحت: " + t.ref : "Ticket opened: " + t.ref;
    tForm.reset(); await loadTickets();
  });
  async function loadTickets() {
    const box = $("[data-tickets]");
    const { data, error } = await db.from("waai_tickets").select("*").order("created_at", { ascending: false });
    if (error) { box.innerHTML = '<p class="muted">' + error.message + "</p>"; return; }
    if (!data.length) { box.innerHTML = emptyState(AR ? "مفيش تذاكر" : "No tickets", AR ? "لو عندك استفسار عن طلب أو مشكلة، افتح تذكرة من الفورم اللي فوق." : "If you have a question about a request or a problem, open a ticket with the form above."); return; }
    box.innerHTML = data.map((t) => `<article class="req" data-ticket="${t.id}">
      <div class="req-top"><span class="req-ref" dir="ltr">${t.ref}</span><span class="pill">${t.category === "complaint" ? (AR ? "شكوى" : "Complaint") : (AR ? "استفسار" : "Inquiry")}</span><span class="pill st-${t.status === "closed" ? "closed" : t.status === "answered" ? "completed" : "new"}">${t.status === "answered" ? (AR ? "اترد عليها" : "Answered") : t.status === "closed" ? (AR ? "مقفولة" : "Closed") : (AR ? "مفتوحة" : "Open")}</span></div>
      <h3>${esc(t.subject)}</h3>
      <p class="muted small">${fmtTs(t.created_at)}</p>
      <div data-thread="${t.id}"></div>
      <form class="msg-form" data-treply="${t.id}"><input name="body" placeholder="${AR ? "اكتب ردك" : "Write a reply"}" required><button class="btn btn-ghost btn-sm" type="submit">${AR ? "إرسال" : "Send"}</button></form>
    </article>`).join("");
    data.forEach((t) => loadThread(t.id));
    $$("[data-treply]").forEach((f) => f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = f.dataset.treply; const body = f.body.value.trim(); if (!body) return;
      const { data: s } = await db.auth.getSession();
      await db.from("waai_ticket_messages").insert({ ticket_id: id, author: "client", author_id: s.session.user.id, body });
      await db.from("waai_tickets").update({ status: "open" }).eq("id", id);
      f.reset(); loadThread(id);
    }));
  }
  async function loadThread(id) {
    const box = $(`[data-thread="${id}"]`);
    if (!box) return;
    const { data } = await db.from("waai_ticket_messages").select("*").eq("ticket_id", id).order("created_at");
    box.innerHTML = '<div class="msgs">' + (data || []).map((m) =>
      `<div class="msg ${m.author}"><span class="msg-who">${m.author === "admin" ? (AR ? "الإدارة" : "Office") : (AR ? "انت" : "You")}</span><p>${esc(m.body)}</p><span class="muted small">${fmtTs(m.created_at)}</span></div>`).join("") + "</div>";
  }
}

/* ---------------- admin extras ---------------- */
function renderTop(data) {
  const box = $("[data-top]"); if (!box) return;
  const m = {};
  data.forEach((r) => { const k = T.services[r.service] || r.service; m[k] = (m[k] || 0) + 1; });
  const rows = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
  box.innerHTML = rows.length ? rows.map(([k, v]) => `<div class="bar-row"><span>${k}</span><span class="bar" style="--w:${(v / rows[0][1]) * 100}%"></span><strong>${v}</strong></div>`).join("") : '<p class="muted small">—</p>';
}

function renderMonths(data) {
  const box = $("[data-months]"); if (!box) return;
  const now = new Date(); const out = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const k = d.toISOString().slice(0, 7);
    out.push([d.toLocaleDateString(AR ? "ar-EG" : "en-GB", { month: "short" }), data.filter((r) => String(r.created_at).slice(0, 7) === k).length]);
  }
  const max = Math.max(1, ...out.map((o) => o[1]));
  box.innerHTML = out.map(([k, v]) => `<div class="mcol"><span class="mbar" style="--h:${(v / max) * 100}%"></span><strong>${v}</strong><span class="muted small">${k}</span></div>`).join("");
}

async function renderClients(data) {
  const box = $("[data-clients-rows]"); if (!box) return;
  const { data: profs } = await db.from("waai_profiles").select("*");
  const by = {};
  data.forEach((r) => { if (r.user_id) { by[r.user_id] = by[r.user_id] || { n: 0, last: r.created_at }; by[r.user_id].n++; if (r.created_at > by[r.user_id].last) by[r.user_id].last = r.created_at; } });
  const rows = (profs || []).map((p) => ({ p, ...(by[p.id] || { n: 0, last: null }) }));
  box.innerHTML = rows.map(({ p, n, last }) => `<tr><td>${esc(p.full_name || "—")}</td><td dir="ltr">${esc(p.email || "—")}</td><td dir="ltr">${esc(p.phone || "—")}</td><td>${p.role}</td><td>${n}</td><td>${last ? fmtTs(last) : "—"}</td></tr>`).join("") || '<tr><td colspan="6">—</td></tr>';
}

const adminRoot2 = $("[data-admin]");
if (adminRoot2) {
  setTimeout(() => { loadAdminTickets(); loadAdminContacts(); loadAdminNotifLog(); loadAdminLog(); }, 600);
  const csvBtn = $("[data-export-csv]");
  if (csvBtn) csvBtn.addEventListener("click", async () => {
    const { data } = await db.from("waai_requests").select("*").order("created_at", { ascending: false });
    const cols = ["ref", "created_at", "service", "status", "name", "phone", "email", "price", "details"];
    const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const csv = [cols.join(",")].concat((data || []).map((r) => cols.map((c) => q(c === "service" ? (T.services[r[c]] || r[c]) : r[c])).join(","))).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "waai-requests-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
  });
}

let contactsFilter = "all";
async function loadAdminContacts() {
  const box = $("[data-admin-contacts]"); if (!box) return;
  let q = db.from("waai_contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  if (contactsFilter !== "all") q = q.eq("status", contactsFilter);
  const { data, error } = await q;
  if (error) { box.innerHTML = '<p class="notice-line bad">' + esc(error.message) + "</p>"; return; }
  const stLabel = { new: AR ? "جديد" : "New", follow_up: AR ? "تحت المتابعة" : "Under follow-up", answered: AR ? "تم الرد" : "Answered", closed: AR ? "مقفول" : "Closed" };
  const ntLabel = { queued: AR ? "في الانتظار" : "Queued", sent: AR ? "اتبعت (مزوّد الإيميل قبلها)" : "Sent (accepted by provider)", delivered: AR ? "اتسلّم" : "Delivered", bounced: AR ? "مرتجع" : "Bounced", failed: AR ? "فشل" : "Failed", delayed: AR ? "متأخر" : "Delayed" };
  if (!data || !data.length) {
    box.innerHTML = '<div class="empty-state"><strong>' + (AR ? "مفيش رسائل في القسم ده." : "No messages in this view.") + "</strong><p>" + (AR ? "أي رسالة تواصل جديدة بتظهر هنا أول ما تتبعت، والإشعار بيتبعت على إيميل الإدارة." : "Any new contact message appears here as soon as it is sent, and the admin email notification goes out with it.") + "</p></div>";
    return;
  }
  const opts = (cur) => Object.keys(stLabel).map((k) => `<option value="${k}"${k === cur ? " selected" : ""}>${stLabel[k]}</option>`).join("");
  box.innerHTML = data.map((m) => {
    const reply = m.method === "email"
      ? `<a class="btn btn-ghost btn-sm" href="mailto:${esc(m.contact_value)}">${AR ? "رد بالإيميل" : "Reply by email"}</a>`
      : `<a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(String(m.contact_value).replace(/[^0-9]/g, "").replace(/^0/, "20"))}?text=${encodeURIComponent((AR ? "بخصوص رسالتك على واعي (" : "About your message to WAAI (") + m.ref + ")")}">${AR ? "رد على واتساب" : "Reply on WhatsApp"}</a>`;
    return `<article class="req" data-contact-item="${m.id}">
    <div class="req-top"><span class="req-ref" dir="ltr">${esc(m.ref)}</span><span class="pill">${stLabel[m.status] || esc(m.status)}</span></div>
    <h3>${esc(m.name)}</h3>
    <p class="muted small">${m.method === "email" ? (AR ? "إيميل" : "Email") : m.method === "phone" ? (AR ? "تليفون" : "Phone") : (AR ? "واتساب" : "WhatsApp")}: <bdi dir="ltr">${esc(m.contact_value)}</bdi> · ${esc(m.inquiry)} · ${fmtTs(m.created_at)}</p>
    <div class="req-details" style="white-space:pre-wrap">${esc(m.body)}</div>
    <p class="muted small">${AR ? "إشعار الإيميل" : "Email notification"}: ${ntLabel[m.notify_status] || esc(m.notify_status)}${m.complained_at ? " · " + (AR ? "تم تقديم شكوى" : "Complaint received") : ""}${m.notify_detail && m.notify_status === "failed" ? ' <span dir="ltr" class="muted">' + esc(String(m.notify_detail).slice(0, 70)) + "</span>" : ""}</p>
    <div class="form-actions" style="margin:0 0 6px">
      <select data-contact-status="${m.id}" aria-label="${AR ? "حالة الرسالة" : "Message status"}">${opts(m.status)}</select>
      ${reply}
      <span class="muted small" data-contact-saved="${m.id}"></span>
    </div>
  </article>`;
  }).join("");
  $$("[data-contact-status]").forEach((sel) => sel.addEventListener("change", async () => {
    const id = sel.dataset.contactStatus;
    const note = $(`[data-contact-saved="${id}"]`);
    if (note) { note.className = "muted small"; note.textContent = T.saving; }
    const { error: err } = await db.from("waai_contact_messages").update({ status: sel.value, updated_at: new Date().toISOString() }).eq("id", id);
    if (note) {
      note.className = err ? "notice-line bad" : "notice-line ok";
      note.textContent = err ? err.message : (AR ? "الحالة اتحدثت." : "Status saved.");
    }
    if (!err) setTimeout(() => loadAdminContacts(), 700);
  }));
}

$$("[data-contacts-filter]").forEach((b) => b.addEventListener("click", () => {
  contactsFilter = b.dataset.contactsFilter;
  $$("[data-contacts-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  loadAdminContacts();
}));

async function loadAdminTickets() {
  const box = $("[data-admin-tickets]"); if (!box) return;
  const { data } = await db.from("waai_tickets").select("*").order("created_at", { ascending: false });
  if (!data || !data.length) { box.innerHTML = '<p class="muted small">' + (AR ? "مفيش تذاكر." : "No tickets.") + "</p>"; return; }
  box.innerHTML = data.map((t) => `<article class="req" data-aticket="${t.id}">
    <div class="req-top"><span class="req-ref" dir="ltr">${t.ref}</span><span class="pill">${t.category === "complaint" ? (AR ? "شكوى" : "Complaint") : (AR ? "استفسار" : "Inquiry")}</span><span class="pill">${t.status}</span></div>
    <h3>${esc(t.subject)}</h3><p class="muted small">${fmtTs(t.created_at)}</p>
    <div data-athread="${t.id}"></div>
    <form class="msg-form" data-areply="${t.id}"><input name="body" placeholder="${AR ? "رد الإدارة" : "Office reply"}" required><button class="btn btn-gold btn-sm" type="submit">${AR ? "رد" : "Reply"}</button></form>
    <button class="btn btn-ghost btn-sm" data-aclose="${t.id}">${AR ? "اقفل التذكرة" : "Close ticket"}</button>
  </article>`).join("");
  data.forEach((t) => loadAdminThread(t.id));
  $$("[data-areply]").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = f.dataset.areply;
    let note = f.querySelector("[data-reply-msg]");
    if (!note) { note = document.createElement("span"); note.setAttribute("data-reply-msg", ""); note.className = "muted small"; f.appendChild(note); }
    const body = f.body.value.trim();
    if (!body) { note.className = "notice-line bad"; note.textContent = AR ? "اكتب الرد الأول." : "Write the reply first."; return; }
    const { data: s } = await db.auth.getSession();
    note.className = "muted small"; note.textContent = T.saving;
    const ins = await db.from("waai_ticket_messages").insert({ ticket_id: id, author: "admin", author_id: s.session.user.id, body });
    if (ins.error) { note.className = "notice-line bad"; note.textContent = ins.error.message; return; }
    const up = await db.from("waai_tickets").update({ status: "answered" }).eq("id", id);
    if (up.error) { note.className = "notice-line bad"; note.textContent = up.error.message; return; }
    note.className = "notice-line ok"; note.textContent = AR ? "الرد اتبعت." : "Reply sent.";
    f.reset(); loadAdminThread(id); loadAdminTickets();
  }));
  $$("[data-aclose]").forEach((b) => b.addEventListener("click", async () => {
    await db.from("waai_tickets").update({ status: "closed" }).eq("id", b.dataset.aclose);
    loadAdminTickets();
  }));
}
async function loadAdminThread(id) {
  const box = $(`[data-athread="${id}"]`); if (!box) return;
  const { data } = await db.from("waai_ticket_messages").select("*").eq("ticket_id", id).order("created_at");
  box.innerHTML = '<div class="msgs">' + (data || []).map((m) => `<div class="msg ${m.author}"><span class="msg-who">${m.author === "admin" ? (AR ? "الإدارة" : "Office") : (AR ? "العميل" : "Client")}</span><p>${esc(m.body)}</p><span class="muted small">${fmtTs(m.created_at)}</span></div>`).join("") + "</div>";
}
async function loadAdminNotifLog() {
  const box = $("[data-admin-notiflog]"); if (!box) return;
  const { data, error } = await db.from("waai_notification_events").select("*").order("created_at", { ascending: false }).limit(30);
  if (error) { box.innerHTML = '<p class="notice-line bad">' + esc(error.message) + "</p>"; return; }
  const st = { sent: AR ? "اتبعت" : "Sent", delivered: AR ? "اتسلّم" : "Delivered", bounced: AR ? "مرتجع" : "Bounced", failed: AR ? "فشل" : "Failed", delayed: AR ? "متأخر" : "Delayed", complained: AR ? "شكوى" : "Complaint" };
  if (!data || !data.length) {
    box.innerHTML = '<div class="empty-state"><strong>' + (AR ? "مفيش أحداث إشعار لسه." : "No notification events yet.") + "</strong><p>" + (AR ? "لما مزوّد الإيميل يبلّغ بحالة التسليم، بتتسجل هنا تلقائيًا." : "When the email provider reports a delivery state, it is recorded here automatically.") + "</p></div>";
    return;
  }
  box.innerHTML = '<div class="table-wrap"><table class="adm"><thead><tr><th>' + (AR ? "الوقت" : "Time") + "</th><th>" + (AR ? "الرقم المرجعي" : "Reference") + "</th><th>" + (AR ? "النوع" : "Type") + "</th><th>" + (AR ? "الحالة" : "State") + "</th><th>" + (AR ? "الحدث" : "Event") + "</th></tr></thead><tbody>" +
    data.map((e) => "<tr><td class=\"muted small\">" + fmtTs(e.created_at) + "</td><td dir=\"ltr\">" + esc(e.ref || "—") + "</td><td>" + (e.kind === "contact" ? (AR ? "رسالة تواصل" : "Contact message") : e.kind === "request" ? (AR ? "طلب" : "Request") : "—") + "</td><td>" + (st[e.state] || esc(e.state)) + "</td><td class=\"muted small\" dir=\"ltr\">" + esc(e.event) + "</td></tr>").join("") + "</tbody></table></div>";
}

async function loadAdminLog() {
  const box = $("[data-log]"); if (!box) return;
  const { data } = await db.from("waai_admin_log").select("*").order("created_at", { ascending: false }).limit(30);
  if (!data || !data.length) { box.innerHTML = '<p class="muted small">' + (AR ? "مفيش عمليات مسجلة بعد." : "No logged actions yet.") + "</p>"; return; }
  box.innerHTML = '<div class="table-wrap"><table class="adm"><thead><tr><th>' + (AR ? "الوقت" : "Time") + '</th><th>' + (AR ? "العملية" : "Action") + '</th><th>' + (AR ? "الطلب" : "Request") + '</th><th>' + (AR ? "التفاصيل" : "Detail") + "</th></tr></thead><tbody>" +
    data.map((l) => `<tr><td class="muted small">${fmtTs(l.created_at)}</td><td>${l.action}</td><td dir="ltr">${esc(l.entity_id || "")}</td><td class="muted small">${esc(l.detail || "")}</td></tr>`).join("") + "</tbody></table></div>";
}


/* ---------------- WAAI ALERT (job alerts in the account) ---------------- */
const alertForm = $("[data-alert-form]");
if (alertForm) {
  let cur = null;
  const norm = (x) => String(x || "").trim().toLowerCase();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  async function loadAlert() {
    const { data: s } = await db.auth.getSession();
    if (!s.session) return;
    const { data } = await db.from("waai_job_alerts").select("*").eq("user_id", s.session.user.id).maybeSingle();
    cur = data || null;
    const st = $("[data-alert-state]");
    if (cur) {
      alertForm.governorate.value = cur.governorate || ""; alertForm.qualification.value = cur.qualification || "";
      alertForm.specialty.value = cur.specialty || ""; alertForm.age.value = cur.age || "";
      if (st) st.textContent = cur.active ? (AR ? "التنبيه مفعّل." : "Alerts are on.") : (AR ? "التنبيه متوقف." : "Alerts are off.");
    } else if (st) st.textContent = AR ? "مفيش تنبيه مسجل." : "No alert saved yet.";
    showMatches();
  }
  async function showMatches() {
    const box = $("[data-alert-jobs]"); if (!box) return;
    const { data } = await db.from("waai_jobs").select("*").eq("published", true).order("created_at", { ascending: false });
    const rows = (data || []).filter((j) => {
      if (j.status === "stopped") return false;
      if (j.deadline && new Date(j.deadline) < today) return false;
      if (!cur) return true;
      const okG = !cur.governorate || !j.governorate || norm(j.governorate).includes(norm(cur.governorate));
      const okQ = !cur.qualification || !j.qualification || norm(j.qualification).includes(norm(cur.qualification));
      const okA = !cur.age || ((!j.age_min || cur.age >= j.age_min) && (!j.age_max || cur.age <= j.age_max));
      const okS = !cur.specialty || norm([j.specialty, j.title, j.requirements].join(" ")).includes(norm(cur.specialty));
      return okG && okQ && okA && okS;
    }).slice(0, 5);
    box.innerHTML = rows.length ? rows.map((j) => `<article class="req"><div class="req-top"><span class="pill">${j.sector === "government" ? (AR ? "حكومي" : "Government") : (AR ? "خاص" : "Private")}</span></div><h3>${esc(j.title)}</h3><p class="muted small">${esc(j.employer)}${j.governorate ? " · " + esc(j.governorate) : ""}${j.deadline ? " · " + (AR ? "آخر موعد " : "deadline ") + String(j.deadline).slice(0, 10) : ""}</p><a class="btn btn-ghost btn-sm" href="../jobs/">${AR ? "افتح الوظائف" : "Open jobs"}</a></article>`).join("") : '<p class="muted small">' + (AR ? "مفيش وظائف مطابقة منشورة دلوقتي." : "No matching vacancies published right now.") + "</p>";
  }
  alertForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { data: s } = await db.auth.getSession();
    const payload = { user_id: s.session.user.id, governorate: alertForm.governorate.value.trim() || null, qualification: alertForm.qualification.value.trim() || null, specialty: alertForm.specialty.value.trim() || null, age: Number(alertForm.age.value) || null, active: true };
    const { error } = await db.from("waai_job_alerts").upsert(payload, { onConflict: "user_id" });
    const st = $("[data-alert-state]");
    if (st) st.textContent = error ? error.message : (AR ? "التنبيه اتفعّل. أي وظيفة مطابقة هتظهر هنا." : "Alerts are on. Matching vacancies appear here.");
    await loadAlert();
  });
  const off = $("[data-alert-off]");
  if (off) off.addEventListener("click", async () => {
    if (!cur) return;
    await db.from("waai_job_alerts").update({ active: false }).eq("id", cur.id);
    await loadAlert();
  });
  setTimeout(loadAlert, 700);
}


/* ---------------- custom quotes (client side) ---------------- */
async function loadQuote(reqId) {
  const box = $(`[data-quote-box="${reqId}"]`);
  if (!box) return;
  const { data } = await db.from("waai_quotes").select("*").eq("request_id", reqId).order("created_at", { ascending: false }).limit(1);
  const q = data && data[0];
  if (!q) { box.innerHTML = ""; return; }
  const st = q.status === "accepted" ? (AR ? "وافقت على السعر" : "Accepted") : q.status === "rejected" ? (AR ? "رفضت السعر" : "Rejected") : q.status === "withdrawn" ? (AR ? "اتسحب" : "Withdrawn") : (AR ? "عرض سعر بانتظار ردك" : "Quote awaiting your reply");
  const cls = q.status === "accepted" ? "pill-real" : q.status === "rejected" ? "pill-sample" : "";
  box.innerHTML = `<div class="quote-box">
    <div class="req-top"><span class="pill ${cls}">${st}</span><strong class="quote-amount">${Number(q.amount).toLocaleString("en-US")} ${AR ? "جنيه" : "EGP"}</strong></div>
    ${q.covers ? `<p class="muted small">${AR ? "بيشمل: " : "Covers: "}${esc(q.covers)}</p>` : ""}
    <p class="muted small">${AR ? "السعر ده مش بيبدأ أي تنفيذ لوحده. التنفيذ بيبدأ بعد موافقتك، والدفع مش على الموقع." : "This price does not start any work by itself. Work begins after you agree, and no payment is taken on the site."}</p>
    ${q.status === "sent" ? `<div class="form-actions" style="margin:0">
      <button class="btn btn-gold btn-sm" data-q-accept="${q.id}">${AR ? "أوافق على السعر" : "Accept the price"}</button>
      <button class="btn btn-ghost btn-sm" data-q-reject="${q.id}">${AR ? "أرفض" : "Reject"}</button></div>` : ""}
  </div>`;
  const act = async (id, status) => {
    await db.from("waai_quotes").update({ status, responded_at: new Date().toISOString() }).eq("id", id);
    await db.from("waai_request_messages").insert({ request_id: reqId, author: "client", body: status === "accepted" ? (AR ? "وافقت على عرض السعر." : "I accepted the quote.") : (AR ? "رفضت عرض السعر." : "I rejected the quote.") });
    loadQuote(reqId); loadMessages(reqId);
  };
  const a = box.querySelector("[data-q-accept]"), r = box.querySelector("[data-q-reject]");
  if (a) a.addEventListener("click", () => act(a.dataset.qAccept, "accepted"));
  if (r) r.addEventListener("click", () => act(r.dataset.qReject, "rejected"));
}


/* ---------------- admin: sign-in log and error log ---------------- */
const secRoot = $("[data-admin]");
if (secRoot) {
  setTimeout(async () => {
    const lb = $("[data-login-log]"), eb = $("[data-error-log]"), ab = $("[data-security-alerts]");
    if (lb) {
      const { data } = await db.from("waai_login_events").select("*").order("created_at", { ascending: false }).limit(20);
      lb.innerHTML = (data || []).length
        ? '<div class="table-wrap"><table class="adm"><thead><tr><th>' + (AR ? "الوقت" : "Time") + '</th><th>' + (AR ? "النتيجة" : "Outcome") + '</th><th>' + (AR ? "الإيميل (مشفّر)" : "Email (hashed)") + '</th><th>' + (AR ? "السبب" : "Reason") + '</th></tr></thead><tbody>' +
          data.map((l) => `<tr><td class="muted small">${fmtTs(l.created_at)}</td><td>${l.outcome === "success" ? (AR ? "نجح" : "Success") : (AR ? "فشل" : "Failed")}</td><td dir="ltr" class="muted small">${esc(l.email_hash || "")}</td><td class="muted small">${esc(l.reason || "")}</td></tr>`).join("") + '</tbody></table></div>'
        : '<p class="muted small">' + (AR ? "مفيش محاولات دخول مسجلة بعد." : "No sign-in attempts logged yet.") + "</p>";
    }
    if (eb) {
      const { data } = await db.from("waai_errors").select("*").order("created_at", { ascending: false }).limit(20);
      eb.innerHTML = (data || []).length
        ? '<div class="table-wrap"><table class="adm"><thead><tr><th>' + (AR ? "الوقت" : "Time") + '</th><th>' + (AR ? "الصفحة" : "Page") + '</th><th>' + (AR ? "الخطأ" : "Error") + '</th></tr></thead><tbody>' +
          data.map((e2) => `<tr><td class="muted small">${fmtTs(e2.created_at)}</td><td dir="ltr" class="muted small">${esc(e2.page || "")}</td><td class="muted small">${esc(e2.message || "")}</td></tr>`).join("") + '</tbody></table></div>'
        : '<p class="muted small">' + (AR ? "مفيش أخطاء مسجلة." : "No errors logged.") + "</p>";
    }
    if (ab) {
      const { data } = await db.from("waai_security_alerts").select("*").order("created_at", { ascending: false }).limit(15);
      ab.innerHTML = '<h3 class="adm-h">' + (AR ? "تنبيهات أمنية" : "Security alerts") + '</h3>' + ((data || []).length
        ? '<div class="table-wrap"><table class="adm"><thead><tr><th>' + (AR ? "الوقت" : "Time") + '</th><th>' + (AR ? "النوع" : "Type") + '</th><th>' + (AR ? "التفاصيل" : "Detail") + '</th></tr></thead><tbody>' +
          data.map((a) => `<tr><td class="muted small">${fmtTs(a.created_at)}</td><td dir="ltr" class="small">${esc(a.kind || "")}</td><td dir="ltr" class="muted small">${esc(a.detail || "")}</td></tr>`).join("") + '</tbody></table></div>'
        : '<p class="muted small">' + (AR ? "مفيش تنبيهات." : "No alerts.") + "</p>");
    }
  }, 1600);
}
