// WAAI ASSISTANT — rule-based helper. It answers from site data only and never claims to submit anything.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const wrap = document.createElement("div");
wrap.className = "assist";
wrap.innerHTML = `
<button class="assist-btn" type="button" aria-expanded="false">${AR ? "مساعد واعي" : "WAAI assistant"}</button>
<div class="assist-panel" hidden>
  <div class="assist-head">
    <strong>${AR ? "مساعد واعي" : "WAAI assistant"}</strong>
    <button class="assist-x" type="button" aria-label="close">×</button>
  </div>
  <p class="assist-note">${AR ? "مساعد آلي بيجاوب من معلومات الموقع. مش بيقدّم على وظائف ولا بيبعت مستندات ولا بيأكد أسعار." : "An automated helper that answers from this site. It does not file applications, send documents, or confirm prices."}</p>
  <div class="assist-log" aria-live="polite"></div>
  <div class="assist-quick"></div>
  <form class="assist-form"><input name="q" placeholder="${AR ? "اكتب سؤالك" : "Type your question"}" autocomplete="off"><button type="submit">${AR ? "ابعت" : "Send"}</button></form>
</div>`;
document.body.appendChild(wrap);

const btn = wrap.querySelector(".assist-btn"), panel = wrap.querySelector(".assist-panel"), log = wrap.querySelector(".assist-log"), quick = wrap.querySelector(".assist-quick");
const CLOSED_KEY = "waai-assist-closed";
const isClosed = () => { try { return sessionStorage.getItem(CLOSED_KEY) === "1"; } catch (e) { return false; } };
const setClosed = (v) => { try { v ? sessionStorage.setItem(CLOSED_KEY, "1") : sessionStorage.removeItem(CLOSED_KEY); } catch (e) {} };
const setOpen = (open) => { panel.hidden = !open; panel.style.display = open ? "" : "none"; btn.setAttribute("aria-expanded", String(open)); };
setOpen(false); // never auto-open
btn.addEventListener("click", () => { const open = panel.hidden; if (open) setClosed(false); setOpen(open); });
wrap.querySelector(".assist-x").addEventListener("click", () => { setOpen(false); setClosed(true); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); setClosed(true); } });

let services = [], jobCount = 0, loaded = false;
async function load() {
  if (loaded) return; loaded = true;
  const [s, j] = await Promise.all([
    db.from("waai_services").select("id,label_ar,label_en,fee_egp,is_from").order("sort"),
    db.from("waai_jobs").select("id", { count: "exact", head: true }).eq("published", true)
  ]);
  services = s.data || []; jobCount = j.count || 0;
  renderQuick();
}
const feeText = () => services.filter((s) => s.fee_egp != null).map((s) => `${AR ? s.label_ar : (s.label_en || s.label_ar)}: ${s.is_from ? (AR ? "من " : "from ") : ""}${Number(s.fee_egp).toLocaleString("en-US")} ${AR ? "جنيه" : "EGP"}`).join("\n");

const ANSWERS = () => ({
  prices: AR ? "الأسعار المنشورة:\n" + feeText() + "\n\nأي خدمة مكتوب عليها «من» سعرها النهائي بيتحدد بعد مراجعة الطلب، وبنبلغك قبل التنفيذ. مفيش دفع على الموقع." : "Published prices:\n" + feeText() + "\n\nAny service marked 'from' is finalised after we review the request, and we tell you before work starts. No payment on the site.",
  jobs: AR ? `في ${jobCount} وظيفة منشورة دلوقتي على صفحة الوظائف. تقدر تفلتر بالمحافظة والمؤهل والسن، أو تستخدم WAAI MATCH وتشوف اللي يناسبك بسببه.` : `There are ${jobCount} published vacancies right now. Filter by governorate, qualification and age, or use WAAI MATCH to see what fits and why.`,
  cv: AR ? "في صفحة «سيرتك الذاتية» تعمل سيرة بالعربي أو الإنجليزي، تشوفها قبل التحميل، تنزّلها PDF، وتحفظها ترجع تعدّلها. ولو عندك سيرة قديمة، ارفعها وهنراجعها برقم مرجعي." : "On the CV page you can build a CV in Arabic or English, preview it, download a PDF and save it to edit later. You can also upload an old CV for review with a reference number.",
  order: AR ? "من صفحة «اطلب خدمتك»: تختار الخدمة، تكتب بياناتك وتفاصيل الطلب، وتوافق على الشروط، فيطلع لك رقم مرجعي تتابع بيه. مفيش حساب مطلوب، ومفيش دفع على الموقع." : "On the order page: choose the service, add your details and agree to the terms, and you get a reference number to track. No account needed and no payment on the site.",
  track: AR ? "من صفحة «متابعة الطلب» اكتب الرقم المرجعي (شكله WAAI-000000-0000) وتشوف الحالة والتواريخ والسعر، من غير ما تظهر بياناتك الشخصية." : "On the tracking page enter your reference (WAAI-000000-0000) to see status, dates and price without exposing personal data.",
  privacy: AR ? "مستنداتك محفوظة في مساحة خاصة، ومحدش يفتحها برابط. كل عميل بيشوف طلباته هو بس، والإدارة بس اللي تشوف الكل. تفاصيل أكتر في صفحة الخصوصية." : "Your documents sit in private storage and cannot be opened by a link. Each client sees only their own requests; only the office sees all. More on the privacy page.",
  independent: AR ? "واعي مكتب مستقل، مش تابع لأي جهة حكومية ولا شركة توظيف. بنراجع الشروط والمستندات ونقدّم في الموعد، ومش بنضمن القبول أو التعيين." : "WAAI is an independent office, not part of any government body or recruitment company. We check requirements and documents and file on time; we do not guarantee acceptance or hiring.",
  done: AR ? "أنا مساعد آلي جوه الموقع. مقدرش أقدّم على وظيفة ولا أبعت مستندات ولا أأكد سعر. اللي بعمله إني أجاوبك من معلومات الموقع وأوجهك للصفحة الصح. التنفيذ الفعلي بيحصل من الإدارة بعد طلبك." : "I am an automated helper inside the site. I cannot file an application, send documents, or confirm a price. I answer from the site information and point you to the right page. Actual work is done by the office after your request."
});

function answer(text) {
  const t = text.toLowerCase();
  const A = ANSWERS();
  const hit = (words) => words.some((w) => t.includes(w));
  if (hit(["قدمت", "قدملي", "بعت", "أكدت", "submit", "sent", "confirm", "did you"])) return A.done;
  if (hit(["سعر", "أسعار", "كام", "price", "cost", "fee"])) return A.prices;
  if (hit(["وظيف", "شغل", "job", "vacanc"])) return A.jobs;
  if (hit(["سيرة", "cv", "resume"])) return A.cv;
  if (hit(["طلب", "order", "أقدم خدمة", "service"])) return A.order;
  if (hit(["متابعة", "رقم مرجعي", "track", "reference"])) return A.track;
  if (hit(["خصوص", "أمان", "privacy", "secure"])) return A.privacy;
  if (hit(["مستقل", "حكومة", "independ", "government"])) return A.independent;

  return AR ? "مش متأكد إني فهمت. جرّب تسألني عن: الأسعار، الوظائف، السيرة الذاتية، طريقة الطلب، متابعة طلب، الخصوصية. وممكن تفتح صفحة «تواصل معنا» لو محتاج رد من الإدارة." : "I am not sure I understood. Ask me about prices, vacancies, the CV builder, how to order, tracking, or privacy. For a human reply, use the contact page.";
}

function say(who, text) {
  const d = document.createElement("div");
  d.className = "assist-msg " + who;
  d.innerHTML = `<span>${esc(text).replace(/\n/g, "<br>")}</span>`;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

function ask(text) { say("me", text); setTimeout(() => say("bot", answer(text)), 220); }

function renderQuick() {
  const qs = AR
    ? [["الأسعار", "الأسعار كام؟"], ["الوظائف", "في وظائف إيه؟"], ["السيرة الذاتية", "عايز أعمل سيرة ذاتية"], ["إزاي أطلب؟", "إزاي أطلب خدمة؟"], ["مستقلين؟", "انتم تابعين لحكومة؟"]]
    : [["Prices", "What are the prices?"], ["Jobs", "What jobs are there?"], ["CV", "I need a CV"], ["How to order", "How do I order?"], ["Independent?", "Are you government?"]];
  quick.innerHTML = qs.map(([label, text]) => `<button type="button" data-q="${esc(text)}">${label}</button>`).join("");
  quick.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => ask(b.dataset.q)));
}

wrap.querySelector(".assist-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const inp = e.target.q; const v = inp.value.trim(); if (!v) return; inp.value = ""; ask(v);
});
load();
say("bot", AR ? "أهلاً. أنا مساعد واعي الآلي. اسألني عن الأسعار أو الوظائف أو السيرة الذاتية أو طريقة الطلب." : "Hi. I am the WAAI automated helper. Ask me about prices, vacancies, the CV builder or how to order.");
