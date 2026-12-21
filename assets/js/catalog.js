// WAAI — portfolio and packages (public render + admin management)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = (n) => Number(n).toLocaleString("en-US");
const KIND = AR
  ? { website: "مواقع", app: "تطبيقات", design: "تصميمات", ad: "إعلانات", video: "فيديو", report: "تقارير", cv: "سير ذاتية" }
  : { website: "Websites", app: "Apps", design: "Designs", ad: "Ads", video: "Video", report: "Reports", cv: "CVs" };

/* ---------- public portfolio ---------- */
const pf = $("[data-portfolio]");
if (pf) {
  let all = [], kind = "all";
  const render = () => {
    const rows = all.filter((w) => kind === "all" || w.kind === kind);
    pf.innerHTML = rows.length ? rows.map((w) => `
      <article class="work">
        ${w.image_url ? `<div class="work-img"><img src="${esc(w.image_url)}" alt="${esc(w.title_ar)}" loading="lazy"></div>` : `<div class="work-img work-empty">${esc((KIND[w.kind] || "").slice(0, 2))}</div>`}
        <div class="work-body">
          <div class="work-top"><span class="pill">${KIND[w.kind] || w.kind}</span>${w.is_sample ? `<span class="pill pill-sample">${AR ? "نموذج توضيحي" : "Sample"}</span>` : `<span class="pill pill-real">${AR ? "عمل حقيقي" : "Real work"}</span>`}</div>
          <h3>${esc(AR ? w.title_ar : (w.title_en || w.title_ar))}</h3>
          ${(AR ? w.description_ar : (w.description_en || w.description_ar)) ? `<p class="muted">${esc(AR ? w.description_ar : (w.description_en || w.description_ar))}</p>` : ""}
          ${w.work_date ? `<p class="muted small">${new Date(w.work_date).toLocaleDateString(AR ? "ar-EG" : "en-GB", { month: "long", year: "numeric" })}</p>` : ""}
        </div>
      </article>`).join("") : `<div class="empty-box"><p class="muted">${AR ? "المعرض بيتجهز. الأعمال الحقيقية بس هي اللي بتتنشر هنا، وأي نموذج بيظهر معلّم إنه نموذج." : "The gallery is being prepared. Only real work is published here; any sample is labelled."}</p></div>`;
  };
  $$("[data-pf-kind]").forEach((b) => b.addEventListener("click", () => { $$("[data-pf-kind]").forEach((x) => x.classList.remove("is-on")); b.classList.add("is-on"); kind = b.dataset.pfKind; render(); }));
  db.from("waai_portfolio").select("*").eq("published", true).order("sort").order("created_at", { ascending: false }).then(({ data }) => { all = data || []; render(); });
}

/* ---------- public packages ---------- */
const pk = $("[data-packages]");
if (pk) {
  db.from("waai_packages").select("*").eq("active", true).order("sort").then(({ data }) => {
    const rows = data || [];
    pk.innerHTML = rows.length ? rows.map((p) => {
      const name = AR ? p.name_ar : (p.name_en || p.name_ar);
      const contents = (AR ? p.contents_ar : (p.contents_en || p.contents_ar)) || "";
      const turn = AR ? p.turnaround_ar : (p.turnaround_en || p.turnaround_ar);
      const ex = AR ? p.excludes_ar : (p.excludes_en || p.excludes_ar);
      return `<article class="pack">
        <h3>${esc(name)}</h3>
        <p class="pack-price">${p.price == null ? (AR ? "السعر يتحدد بعد المراجعة" : "Price confirmed after review") : (p.is_from ? (AR ? "تبدأ من " : "From ") : "") + money(p.price) + (AR ? " جنيه" : " EGP")}</p>
        ${contents ? `<ul class="cb-list">${contents.split(/[،,\n]/).map((c) => c.trim()).filter(Boolean).map((c) => `<li><span>${esc(c)}</span></li>`).join("")}</ul>` : ""}
        <p class="muted small">${AR ? "السعر بيتحدد بعد ما تراجع الإدارة طلبك، وبنبلغك بيه قبل التنفيذ. مفيش تنفيذ بيبدأ ومفيش رسوم بتتحصل قبل موافقتك." : "The price is set after the office reviews your request and is shared with you before work starts. No work begins and no fee is taken before you agree."}</p>
        ${turn ? `<p class="muted small">${AR ? "مدة التنفيذ: " : "Turnaround: "}${esc(turn)}</p>` : ""}
        ${ex ? `<p class="muted small">${AR ? "لا تشمل: " : "Does not include: "}${esc(ex)}</p>` : ""}
        <a class="btn btn-gold btn-sm" href="../order/">${AR ? "اطلب الباقة" : "Request this package"}</a>
      </article>`;
    }).join("") : `<div class="empty-box"><p class="muted">${AR ? "الباقات بتتجهز." : "Packages are being prepared."}</p></div>`;
  });
}

/* ---------- admin: portfolio + packages ---------- */
const adminRoot = $("[data-admin]");
if (adminRoot) {
  const pfForm = $("[data-pf-form]"), pfList = $("[data-pf-list]");
  const pkList = $("[data-pk-list]");

  async function loadPortfolio() {
    if (!pfList) return;
    const { data } = await db.from("waai_portfolio").select("*").order("sort");
    pfList.innerHTML = (data || []).map((w) => `<div class="job-row" data-w="${w.id}">
      <div><strong>${esc(w.title_ar)}</strong><span class="muted small"> · ${KIND[w.kind] || w.kind}${w.is_sample ? " · " + (AR ? "نموذج" : "sample") : " · " + (AR ? "حقيقي" : "real")}${w.published ? "" : " · " + (AR ? "مخفي" : "hidden")}</span></div>
      <div class="job-row-actions">
        <button class="btn btn-ghost btn-sm" data-w-pub="${w.id}" data-v="${w.published}">${w.published ? (AR ? "إخفاء" : "Hide") : (AR ? "نشر" : "Publish")}</button>
        <button class="btn btn-ghost btn-sm" data-w-del="${w.id}">${AR ? "حذف" : "Delete"}</button>
      </div></div>`).join("") || `<p class="muted small">${AR ? "مفيش أعمال مضافة." : "No work added yet."}</p>`;
    $$("[data-w-pub]").forEach((b) => b.addEventListener("click", async () => { await db.from("waai_portfolio").update({ published: b.dataset.v !== "true" }).eq("id", b.dataset.wPub); loadPortfolio(); }));
    $$("[data-w-del]").forEach((b) => b.addEventListener("click", async () => { await db.from("waai_portfolio").delete().eq("id", b.dataset.wDel); loadPortfolio(); }));
  }

  if (pfForm) pfForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = $("[data-pf-msg]"); m.textContent = AR ? "بيتحفظ…" : "Saving…";
    let image_url = pfForm.image_url.value.trim() || null;
    const file = pfForm.image.files[0];
    if (file) {
      const path = `work/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
      const up = await db.storage.from("waai-work").upload(path, file, { upsert: false });
      if (up.error) { m.textContent = up.error.message; return; }
      image_url = db.storage.from("waai-work").getPublicUrl(path).data.publicUrl;
    }
    const payload = {
      title_ar: pfForm.title_ar.value.trim(), title_en: pfForm.title_en.value.trim() || null,
      kind: pfForm.kind.value, description_ar: pfForm.description_ar.value.trim() || null,
      description_en: pfForm.description_en.value.trim() || null,
      work_date: pfForm.work_date.value || null, image_url,
      is_sample: pfForm.is_sample.checked, published: pfForm.published.checked
    };
    const { error } = await db.from("waai_portfolio").insert(payload);
    m.textContent = error ? error.message : (AR ? "العمل اتضاف." : "Work added.");
    if (!error) { pfForm.reset(); loadPortfolio(); }
  });

  async function loadPackages() {
    if (!pkList) return;
    const { data } = await db.from("waai_packages").select("*").order("sort");
    pkList.innerHTML = (data || []).map((p) => `<div class="pk-row" data-p="${p.id}">
      <div class="two">
        <div class="field"><label>${AR ? "الاسم" : "Name"}</label><input data-f="name_ar" value="${esc(p.name_ar)}"></div>
        <div class="field"><label>${AR ? "السعر (جنيه)" : "Price (EGP)"}</label><input data-f="price" dir="ltr" value="${p.price ?? ""}" placeholder="${AR ? "فاضي = يتحدد بعد المراجعة" : "empty = after review"}"></div>
      </div>
      <div class="field"><label>${AR ? "المحتويات" : "Contents"}</label><input data-f="contents_ar" value="${esc(p.contents_ar || "")}"></div>
      <div class="two">
        <div class="field"><label>${AR ? "مدة التنفيذ" : "Turnaround"}</label><input data-f="turnaround_ar" value="${esc(p.turnaround_ar || "")}"></div>
        <div class="field"><label>${AR ? "لا تشمل" : "Excludes"}</label><input data-f="excludes_ar" value="${esc(p.excludes_ar || "")}"></div>
      </div>
      <label class="check-line"><input type="checkbox" data-f="is_from" ${p.is_from ? "checked" : ""}> ${AR ? "تبدأ من" : "starting from"}</label>
      <label class="check-line"><input type="checkbox" data-f="active" ${p.active ? "checked" : ""}> ${AR ? "ظاهرة على الموقع" : "Visible"}</label>
      <div class="form-actions"><button class="btn btn-gold btn-sm" data-pk-save="${p.id}">${AR ? "حفظ" : "Save"}</button><span class="muted small" data-pk-msg="${p.id}"></span></div>
    </div>`).join("") || `<p class="muted small">${AR ? "مفيش باقات." : "No packages."}</p>`;
    $$("[data-pk-save]").forEach((b) => b.addEventListener("click", async () => {
      const row = b.closest("[data-p]");
      const val = (f) => { const el = row.querySelector(`[data-f="${f}"]`); return el.type === "checkbox" ? el.checked : el.value.trim(); };
      const priceRaw = val("price");
      const patch = { name_ar: val("name_ar"), price: priceRaw === "" ? null : Number(priceRaw), contents_ar: val("contents_ar") || null, turnaround_ar: val("turnaround_ar") || null, excludes_ar: val("excludes_ar") || null, is_from: val("is_from"), active: val("active") };
      const m = row.querySelector("[data-pk-msg]");
      const { error } = await db.from("waai_packages").update(patch).eq("id", b.dataset.pkSave);
      m.textContent = error ? error.message : (AR ? "اتحفظت." : "Saved.");
    }));
  }

  setTimeout(() => { loadPortfolio(); loadPackages(); }, 900);
}
