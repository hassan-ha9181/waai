// WAAI accounts — Supabase auth + data. Loaded only on account pages.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SUPABASE_URL = "https://wsxmyfffltmeasfoczcn.supabase.co";
const SUPABASE_KEY = "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-";
const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const AR = document.documentElement.lang === "ar";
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
    ? { new: "جديد", review: "قيد المراجعة", in_progress: "جاري التنفيذ", needs_info: "يحتاج استكمال بيانات", completed: "مكتمل", delivered: "اتسلّم", closed: "مقفول", cancelled: "ملغي" }
    : { new: "New", review: "In review", in_progress: "In progress", needs_info: "Needs information", completed: "Completed", delivered: "Delivered", closed: "Closed", cancelled: "Cancelled" },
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
    const { data, error } = await db.auth.signUp({ email, password: pass, options: { data: { full_name: name, phone } } });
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
    const { error } = await db.auth.signInWithPassword({ email: loginForm.email.value.trim(), password: loginForm.password.value });
    loginForm.querySelector("button").disabled = false;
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
    if (!data.length) { box.innerHTML = '<p class="muted">' + T.empty + '</p><a class="btn btn-gold btn-sm" href="../order/">' + (AR ? "اطلب خدمتك" : "Order a service") + "</a>"; return; }
    box.innerHTML = data.map((r) => `
      <article class="req" data-req="${r.id}">
        <div class="req-top">
          <span class="req-ref" dir="ltr">${r.ref}</span>
          <span class="pill st-${r.status}">${T.statuses[r.status] || r.status}</span>
        </div>
        <h3>${T.services[r.service] || r.service}</h3>
        <p class="muted">${when(r.created_at)}${r.price ? " · " + money(r.price) + (AR ? " جنيه" : " EGP") : ""}</p>
        <p class="req-details">${(r.details || "").slice(0, 220)}</p>
        ${r.admin_note ? `<p class="req-note"><strong>${AR ? "ملاحظة المكتب" : "Office note"}:</strong> ${r.admin_note}</p>` : ""}
        <div class="req-files" data-files="${r.id}"></div>
        <label class="btn btn-ghost btn-sm file-btn">${T.upload}<input type="file" hidden data-up="${r.id}"></label>
        <span class="muted small" data-upmsg="${r.id}"></span>
      </article>`).join("");
    $$("[data-up]").forEach((inp) => inp.addEventListener("change", () => upload(inp)));
    data.forEach((r) => listFiles(r.id));
  }

  async function listFiles(reqId) {
    const box = $(`[data-files="${reqId}"]`);
    const { data } = await db.from("waai_files").select("*").eq("request_id", reqId).order("created_at");
    if (!data || !data.length) return;
    box.innerHTML = data.map((f) => `<a class="file-chip" href="#" data-dl="${f.path}">${f.filename}</a>`).join("");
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
    if (p.profile?.role !== "admin") { admin.innerHTML = '<p class="muted">' + T.adminOnly + "</p>"; return; }
    $("[data-admin-body]").hidden = false;
    $("[data-who]").textContent = p.profile.full_name || p.session.user.email;
    await load();
  })();

  async function load() {
    const { data, error } = await db.from("waai_requests").select("*").order("created_at", { ascending: false });
    if (error) { $("[data-rows]").innerHTML = '<tr><td colspan="7">' + error.message + "</td></tr>"; return; }
    const counts = { total: data.length, open: 0, done: 0 };
    data.forEach((r) => { if (["new", "quoted", "in_progress", "review"].includes(r.status)) counts.open++; if (r.status === "delivered" || r.status === "closed") counts.done++; });
    $("[data-c-total]").textContent = counts.total;
    $("[data-c-open]").textContent = counts.open;
    $("[data-c-done]").textContent = counts.done;
    $("[data-c-clients]").textContent = new Set(data.map((r) => r.user_id).filter(Boolean)).size;
    $("[data-rows]").innerHTML = data.map((r) => `
      <tr data-id="${r.id}">
        <td dir="ltr"><strong>${r.ref}</strong><div class="muted small">${when(r.created_at)}</div></td>
        <td>${T.services[r.service] || r.service}</td>
        <td>${r.name}<div class="muted small" dir="ltr">${r.phone}</div></td>
        <td class="cell-details">${(r.details || "").slice(0, 160)}</td>
        <td><select data-status>${Object.entries(T.statuses).map(([k, v]) => `<option value="${k}"${k === r.status ? " selected" : ""}>${v}</option>`).join("")}</select></td>
        <td><input data-price class="mini" inputmode="decimal" value="${r.price ?? ""}" placeholder="—"></td>
        <td><button class="btn btn-gold btn-sm" data-save>${AR ? "حفظ" : "Save"}</button></td>
      </tr>`).join("");
    $$("[data-save]").forEach((b) => b.addEventListener("click", () => save(b.closest("tr"))));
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
    const note = document.createElement("p");
    note.className = "muted small";
    note.textContent = T.saving;
    box.appendChild(note);
    const { error } = await db.from("waai_requests").insert(payload);
    note.textContent = error ? (AR ? "الطلب ما اتسجلش في النظام: " : "Could not save the request: ") + error.message
                             : (AR ? "الطلب اتسجل في النظام." : "Request saved in the system.");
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
          <strong>${j.title}</strong>
          <span class="muted small"> · ${j.employer} · ${j.sector === "government" ? (AR ? "حكومي" : "Government") : (AR ? "خاص" : "Private")}${j.deadline ? " · " + String(j.deadline).slice(0, 10) : ""}</span>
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
