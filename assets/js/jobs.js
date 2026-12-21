// WAAI — public jobs board and reference tracking
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const day = (d) => (d ? new Date(d).toLocaleDateString(AR ? "ar-EG" : "en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

const ST = AR
  ? { new: "جديد", review: "قيد المراجعة", in_progress: "جاري التنفيذ", needs_info: "يحتاج استكمال بيانات", completed: "مكتمل", delivered: "اتسلّم", closed: "مقفول", cancelled: "ملغي" }
  : { new: "New", review: "In review", in_progress: "In progress", needs_info: "Needs information", completed: "Completed", delivered: "Delivered", closed: "Closed", cancelled: "Cancelled" };
const SV = AR
  ? { job: "تقديم على وظيفة", website: "تصميم موقع", app: "إنشاء تطبيق", ad: "تصميم إعلان", video: "إنتاج فيديو", research: "بحث أو تقرير", image: "صورة أو بوستر" }
  : { job: "Job application", website: "Website", app: "App", ad: "Ad design", video: "Video", research: "Research", image: "Image" };

const list = $("[data-jobs]");
if (list) {
  let all = [], sector = "all", q = "";

  const load = async () => {
    const { data, error } = await db.from("waai_jobs").select("*").order("created_at", { ascending: false });
    if (error) { list.innerHTML = '<p class="muted">' + esc(error.message) + "</p>"; return; }
    all = data || [];
    render();
  };

  const render = () => {
    const rows = all.filter((j) => (sector === "all" || j.sector === sector) &&
      (!q || [j.title, j.employer, j.governorate].join(" ").toLowerCase().includes(q)));
    if (!rows.length) {
      list.innerHTML = `<div class="empty-box"><p class="muted">${AR ? "مفيش وظائف منشورة مطابقة دلوقتي." : "No matching vacancies published right now."}</p>
        <a class="btn btn-ghost btn-sm" href="../order/?type=job">${AR ? "ابعت طلب تقديم على وظيفة" : "Send an application request"}</a></div>`;
      return;
    }
    list.innerHTML = rows.map((j) => `
      <article class="job">
        <div class="job-top">
          <span class="pill ${j.sector === "government" ? "pill-gov" : "pill-priv"}">${j.sector === "government" ? (AR ? "حكومي" : "Government") : (AR ? "خاص" : "Private")}</span>
          ${j.deadline ? `<span class="job-deadline">${AR ? "آخر موعد" : "Deadline"} <bdi>${day(j.deadline)}</bdi></span>` : ""}
        </div>
        <h3>${esc(j.title)}</h3>
        <p class="job-employer">${esc(j.employer)}${j.governorate ? " · " + esc(j.governorate) : ""}</p>
        ${j.description ? `<p class="job-desc">${esc(j.description)}</p>` : ""}
        <ul class="job-meta">
          ${j.qualification ? `<li><strong>${AR ? "المؤهل" : "Qualification"}:</strong> ${esc(j.qualification)}</li>` : ""}
          ${(j.age_min || j.age_max) ? `<li><strong>${AR ? "السن" : "Age"}:</strong> ${j.age_min || "—"}${j.age_max ? " – " + j.age_max : ""}</li>` : ""}
        </ul>
        <div class="job-actions">
          <a class="btn btn-gold btn-sm" href="../order/?type=job&job=${encodeURIComponent(j.title)}&employer=${encodeURIComponent(j.employer)}">${AR ? "قدّم على الوظيفة" : "Apply for this job"}</a>
          ${j.source_url ? `<a class="btn btn-ghost btn-sm" href="${esc(j.source_url)}" target="_blank" rel="noopener">${AR ? "الإعلان الأصلي" : "Original posting"}</a>` : ""}
        </div>
      </article>`).join("");
  };

  document.querySelectorAll("[data-sector]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-sector]").forEach((x) => x.classList.remove("is-on"));
    b.classList.add("is-on");
    sector = b.dataset.sector;
    render();
  }));
  const search = $("[data-jobs-search]");
  if (search) search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); render(); });
  load();
}

const trackForm = $("[data-track]");
if (trackForm) {
  const msg = $("[data-track-msg]");
  const out = $("[data-track-result]");
  trackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ref = trackForm.ref.value.trim().toUpperCase();
    msg.hidden = true; out.innerHTML = "";
    if (!/^WAAI-\d{6}-[A-Z0-9]{4}$/.test(ref)) {
      msg.textContent = AR ? "الرقم مش في الشكل الصحيح. مثال: WAAI-261221-AB12" : "That is not the right format. Example: WAAI-261221-AB12";
      msg.className = "notice-line bad"; msg.hidden = false; return;
    }
    const { data, error } = await db.rpc("waai_track", { p_ref: ref });
    if (error) { msg.textContent = error.message; msg.className = "notice-line bad"; msg.hidden = false; return; }
    if (!data || !data.length) {
      msg.textContent = AR ? "مفيش طلب بالرقم ده. راجع الرقم أو كلمنا على واتساب." : "No request with that reference. Check the number or message us on WhatsApp.";
      msg.className = "notice-line bad"; msg.hidden = false; return;
    }
    const r = data[0];
    out.innerHTML = `<div class="track-card">
      <div class="req-top"><span class="req-ref" dir="ltr">${esc(r.ref)}</span>
        <span class="pill st-${esc(r.status)}">${ST[r.status] || esc(r.status)}</span></div>
      <h3>${SV[r.service] || esc(r.service)}</h3>
      <p class="muted"><bdi>${AR ? "اتفتح" : "Opened"} ${day(r.created_at)}</bdi> · <bdi>${AR ? "آخر تحديث" : "Last update"} ${day(r.updated_at)}</bdi></p>
      ${r.price ? `<p><strong>${AR ? "السعر" : "Price"}:</strong> ${Number(r.price).toLocaleString("en-US")} ${AR ? "جنيه" : "EGP"}</p>` : ""}
      <p class="muted small">${AR ? "التفاصيل الكاملة وملفاتك في حسابك." : "Full details and your files are in your account."} <a href="../dashboard/" style="color:#e0b256">${AR ? "افتح حسابي" : "Open my account"}</a></p>
    </div>`;
  });
}
