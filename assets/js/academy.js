// WAAI ACADEMY — public lessons list + admin management
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KIND = AR ? { article: "مقال", lesson: "درس", course: "دورة" } : { article: "Article", lesson: "Lesson", course: "Course" };

const box = $("[data-lessons]");
if (box) {
  let all = [], kind = "all";
  const render = () => {
    const rows = all.filter((l) => kind === "all" || l.kind === kind);
    box.innerHTML = rows.length ? rows.map((l) => `<article class="req">
      <div class="req-top"><span class="pill">${KIND[l.kind] || l.kind}</span><span class="pill ${l.is_free ? "pill-real" : "pill-sample"}">${l.is_free ? (AR ? "مجاني" : "Free") : (AR ? "مدفوع" : "Paid")}</span></div>
      <h3>${esc(AR ? l.title_ar : (l.title_en || l.title_ar))}</h3>
      ${l.summary_ar ? `<p class="muted">${esc(l.summary_ar)}</p>` : ""}
      ${l.body_ar ? `<details class="job-req"><summary>${AR ? "اقرا" : "Read"}</summary><p>${esc(l.body_ar).replace(/\n/g, "<br>")}</p></details>` : ""}
    </article>`).join("") : `<div class="empty-box"><p class="muted">${AR ? "المحتوى بيتجهز." : "Content is being prepared."}</p></div>`;
  };
  $$("[data-ls-kind]").forEach((b) => b.addEventListener("click", () => { $$("[data-ls-kind]").forEach((x) => x.classList.remove("is-on")); b.classList.add("is-on"); kind = b.dataset.lsKind; render(); }));
  db.from("waai_lessons").select("*").eq("published", true).order("sort").then(({ data }) => { all = data || []; render(); });
}

const adminRoot = $("[data-admin]");
if (adminRoot) {
  const form = $("[data-ls-form]"), list = $("[data-ls-list]");
  async function load() {
    if (!list) return;
    const { data } = await db.from("waai_lessons").select("*").order("sort").order("created_at", { ascending: false });
    list.innerHTML = (data || []).map((l) => `<div class="job-row" data-l="${l.id}">
      <div><strong>${esc(l.title_ar)}</strong><span class="muted small"> · ${KIND[l.kind] || l.kind}${l.is_free ? " · " + (AR ? "مجاني" : "free") : " · " + (AR ? "مدفوع" : "paid")}${l.published ? "" : " · " + (AR ? "مخفي" : "hidden")}</span></div>
      <div class="job-row-actions">
        <button class="btn btn-ghost btn-sm" data-l-pub="${l.id}" data-v="${l.published}">${l.published ? (AR ? "إخفاء" : "Hide") : (AR ? "نشر" : "Publish")}</button>
        <button class="btn btn-ghost btn-sm" data-l-del="${l.id}">${AR ? "حذف" : "Delete"}</button>
      </div></div>`).join("") || `<p class="muted small">${AR ? "مفيش محتوى مضاف." : "No content yet."}</p>`;
    $$("[data-l-pub]").forEach((b) => b.addEventListener("click", async () => { await db.from("waai_lessons").update({ published: b.dataset.v !== "true" }).eq("id", b.dataset.lPub); load(); }));
    $$("[data-l-del]").forEach((b) => b.addEventListener("click", async () => { await db.from("waai_lessons").delete().eq("id", b.dataset.lDel); load(); }));
  }
  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = $("[data-ls-msg]");
    const { error } = await db.from("waai_lessons").insert({
      slug: form.slug.value.trim(), title_ar: form.title_ar.value.trim(), kind: form.kind.value,
      summary_ar: form.summary_ar.value.trim() || null, body_ar: form.body_ar.value.trim() || null,
      is_free: form.is_free.checked, published: form.published.checked
    });
    m.textContent = error ? error.message : (AR ? "اتضاف." : "Added.");
    if (!error) { form.reset(); load(); }
  });
  setTimeout(load, 1200);
}
