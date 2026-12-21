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
  let all = [], sector = "all", q = "", match = null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const norm = (x) => String(x || "").trim().toLowerCase();
  const stOf = (j) => j.status === "stopped" ? "stopped" : (j.deadline && new Date(j.deadline) < today ? "expired" : "open");
  const stLabel = (s) => s === "stopped" ? (AR ? "تم إيقاف الإعلان" : "Stopped") : s === "expired" ? (AR ? "انتهى التقديم" : "Applications closed") : (AR ? "متاحة" : "Open");
  const uniq = (k) => [...new Set(all.map((j) => j[k]).filter(Boolean))];
  const fill = (sel, vals) => { const el = $(sel); if (!el) return; el.querySelectorAll("option:not(:first-child)").forEach((o) => o.remove()); vals.sort().forEach((v) => { const o = document.createElement("option"); o.value = v; o.textContent = v; el.appendChild(o); }); };

  const load = async () => {
    const { data, error } = await db.from("waai_jobs").select("*").order("created_at", { ascending: false });
    if (error) { list.innerHTML = '<p class="muted">' + esc(error.message) + "</p>"; return; }
    all = data || [];
    fill("[data-f-gov]", uniq("governorate")); fill("[data-f-qual]", uniq("qualification"));
    fill("[data-f-type]", uniq("job_type")); fill("[data-f-place]", uniq("workplace"));
    render();
  };

  const reasons = (j, m) => {
    const out = [];
    if (norm(m.governorate)) out.push({ ok: !j.governorate || norm(j.governorate).includes(norm(m.governorate)) || norm(m.governorate).includes(norm(j.governorate)), t: AR ? "المحافظة" : "Governorate" });
    if (norm(m.qualification)) out.push({ ok: !j.qualification || norm(j.qualification).includes(norm(m.qualification)) || norm(m.qualification).includes(norm(j.qualification)), t: AR ? "المؤهل" : "Qualification" });
    const age = Number(m.age) || 0;
    if (age) out.push({ ok: (!j.age_min || age >= j.age_min) && (!j.age_max || age <= j.age_max), t: AR ? "السن" : "Age" });
    if (norm(m.specialty)) out.push({ ok: norm([j.specialty, j.title, j.requirements, j.description].join(" ")).includes(norm(m.specialty)), t: AR ? "التخصص" : "Specialty" });
    return out;
  };

  const card = (j) => {
    const st = stOf(j);
    return `<article class="job">
      <div class="job-top">
        <span class="pill ${j.sector === "government" ? "pill-gov" : "pill-priv"}">${j.sector === "government" ? (AR ? "حكومي" : "Government") : (AR ? "خاص" : "Private")}</span>
        <span class="pill st-${st === "open" ? "completed" : st === "expired" ? "closed" : "cancelled"}">${stLabel(st)}</span>
        ${j.deadline ? `<span class="job-deadline">${AR ? "آخر موعد" : "Deadline"} <bdi>${day(j.deadline)}</bdi></span>` : ""}
      </div>
      <h3>${esc(j.title)}</h3>
      <p class="job-employer">${esc(j.employer)}${j.governorate ? " · " + esc(j.governorate) : ""}${j.workplace ? " · " + esc(j.workplace) : ""}</p>
      ${j.description ? `<p class="job-desc">${esc(j.description)}</p>` : ""}
      <ul class="job-meta">
        ${j.qualification ? `<li><strong>${AR ? "المؤهل" : "Qualification"}:</strong> ${esc(j.qualification)}</li>` : ""}
        ${(j.age_min || j.age_max) ? `<li><strong>${AR ? "السن" : "Age"}:</strong> ${j.age_min || "—"}${j.age_max ? " – " + j.age_max : ""}</li>` : ""}
        ${j.job_type ? `<li><strong>${AR ? "نوع الوظيفة" : "Type"}:</strong> ${esc(j.job_type)}</li>` : ""}
        ${j.specialty ? `<li><strong>${AR ? "التخصص" : "Specialty"}:</strong> ${esc(j.specialty)}</li>` : ""}
        ${j.apply_start ? `<li><strong>${AR ? "بداية التقديم" : "Opens"}:</strong> <bdi>${day(j.apply_start)}</bdi></li>` : ""}
      </ul>
      ${j.requirements ? `<details class="job-req"><summary>${AR ? "الشروط بالتفصيل" : "Full requirements"}</summary><p>${esc(j.requirements).replace(/\n/g, "<br>")}</p></details>` : ""}
      ${j._r ? `<p class="job-match">${j._r.map((r) => `${r.ok ? "✓" : "✗"} ${r.t}`).join(" · ")}</p>` : ""}
      <p class="muted small">${AR ? "آخر تحديث" : "Last updated"} <bdi>${day(j.updated_at || j.published_at || j.created_at)}</bdi></p>
      <div class="job-actions">
        <a class="btn btn-gold btn-sm" href="../order/?type=job&job=${encodeURIComponent(j.title)}&employer=${encodeURIComponent(j.employer)}">${AR ? "قدّم على الوظيفة" : "Apply for this job"}</a>
        ${j.source_url ? `<a class="btn btn-ghost btn-sm" href="${esc(j.source_url)}" target="_blank" rel="noopener">${AR ? "الإعلان الأصلي" : "Original posting"}</a>` : ""}
      </div>
    </article>`;
  };

  const render = () => {
    const val = (s) => norm($(s) && $(s).value);
    const f = { gov: val("[data-f-gov]"), qual: val("[data-f-qual]"), type: val("[data-f-type]"), place: val("[data-f-place]"), age: Number(($("[data-f-age]") || {}).value) || 0 };
    let rows = all.filter((j) => (sector === "all" || j.sector === sector) &&
      (!q || [j.title, j.employer, j.governorate, j.qualification, j.specialty, j.job_type].join(" ").toLowerCase().includes(q)) &&
      (!f.gov || norm(j.governorate).includes(f.gov)) &&
      (!f.qual || norm(j.qualification).includes(f.qual)) &&
      (!f.type || norm(j.job_type).includes(f.type)) &&
      (!f.place || norm(j.workplace).includes(f.place)) &&
      (!f.age || ((!j.age_min || f.age >= j.age_min) && (!j.age_max || f.age <= j.age_max))));
    if (match) rows = rows.map((j) => Object.assign({}, j, { _r: reasons(j, match) })).filter((j) => j._r.every((r) => r.ok));
    const note = $("[data-match-note]");
    if (note && match) { note.hidden = false; note.className = "notice-line ok"; note.textContent = rows.length ? (AR ? rows.length + " وظيفة مطابقة لبياناتك." : rows.length + " vacancies match your details.") : (AR ? "مفيش وظيفة مطابقة دلوقتي. سجّل تنبيه من حسابك ونبهك أول ما تنزل حاجة." : "Nothing matches right now. Save an alert in your account and we will show it here."); }
    if (!rows.length) {
      list.innerHTML = `<div class="empty-box"><p class="muted">${AR ? "مفيش وظائف منشورة مطابقة دلوقتي." : "No matching vacancies published right now."}</p>
        <a class="btn btn-ghost btn-sm" href="../order/?type=job">${AR ? "ابعت طلب تقديم على وظيفة" : "Send an application request"}</a></div>`;
      return;
    }
    list.innerHTML = rows.map(card).join("");
  };

  document.querySelectorAll("[data-sector]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-sector]").forEach((x) => x.classList.remove("is-on"));
    b.classList.add("is-on"); sector = b.dataset.sector; render();
  }));
  const search = $("[data-jobs-search]");
  if (search) search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); render(); });
  ["[data-f-gov]", "[data-f-qual]", "[data-f-type]", "[data-f-place]", "[data-f-age]"].forEach((sel) => { const el = $(sel); if (el) el.addEventListener("input", render); });
  const mf = $("[data-match]");
  if (mf) mf.addEventListener("submit", (e) => { e.preventDefault(); match = { qualification: mf.qualification.value, specialty: mf.specialty.value, governorate: mf.governorate.value, age: mf.age.value }; render(); list.scrollIntoView({ behavior: "smooth", block: "start" }); });
  const mr = $("[data-match-reset]");
  if (mr) mr.addEventListener("click", () => { match = null; if (mf) mf.reset(); const note = $("[data-match-note]"); if (note) note.hidden = true; render(); });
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
