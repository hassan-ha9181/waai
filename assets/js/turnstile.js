// WAAI Turnstile guard: inert until a site key is configured in turnstile-config.js
const cfg = window.WAAI_TURNSTILE || {};
if (cfg.siteKey) {
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true;
  s.onload = () => {
    const forms = document.querySelectorAll("form[data-turnstile]");
    forms.forEach((f, i) => {
      const box = document.createElement("div");
      box.className = "cf-turnstile";
      box.style.margin = "10px 0";
      f.prepend(box);
      const id = window.turnstile.render(box, { sitekey: cfg.siteKey, theme: "dark", language: "ar" });
      f.dataset.tsWidget = id;
      f.addEventListener("submit", async (ev) => {
        let token = "";
        try { token = window.turnstile.getResponse(id) || ""; } catch (e) { token = ""; }
        if (token) return; // the handler will post it to the verified endpoint
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (!f.dataset.tsLogged) {
          f.dataset.tsLogged = "1";
          try {
            await fetch("https://wsxmyfffltmeasfoczcn.supabase.co/rest/v1/rpc/waai_log_error", {
              method: "POST",
              headers: { apikey: "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-", Authorization: "Bearer sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-", "Content-Type": "application/json" },
              body: JSON.stringify({ p_page: location.pathname, p_message: "turnstile: no token at submit, form blocked", p_source: "turnstile" })
            });
          } catch (e) {}
        }
        let note = f.querySelector("[data-ts-note]");
        if (!note) { note = document.createElement("p"); note.setAttribute("data-ts-note", ""); note.className = "notice-line bad"; note.style.margin = "8px 0"; f.prepend(note); }
        note.textContent = document.documentElement.lang === "en"
          ? "The security check has not finished yet. Wait a moment and send again, or message us on WhatsApp: 01015431627."
          : "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع تاني، أو كلمنا على واتساب: 01015431627.";
      }, true);
    });
  };
  document.head.appendChild(s);
}
export {};

// Verified submit: the row is written by the server only after Turnstile passes.
window.waaiSubmit = async function (kind, payload, formEl) {
  const cfg = window.WAAI_TURNSTILE || {};
  const form = formEl || document.querySelector("form[data-turnstile]");
  const id = form && form.dataset.tsWidget;
  let token = "";
  try { token = (id && window.turnstile && window.turnstile.getResponse(id)) || ""; } catch (e) { token = ""; }
  if (!token) return { ok: false, error: "no-token" };
  let jwt = "";
  try {
    for (const k of Object.keys(localStorage)) {
      if (k.indexOf("auth-token") > -1) {
        const v = JSON.parse(localStorage.getItem(k) || "{}");
        if (v && v.access_token) jwt = v.access_token;
      }
    }
  } catch (e) {}
  const url = (cfg.verifyUrl || "").replace("turnstile-verify", "waai-submit");
  const headers = { "Content-Type": "application/json", apikey: "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-" };
  if (jwt) headers.Authorization = "Bearer " + jwt;
  try {
    const r = await fetch(url, { method: "POST", headers, body: JSON.stringify({ kind, token, payload }) });
    const j = await r.json().catch(function () { return {}; });
    return { ok: !!j.success, data: j, error: j.error || (r.ok ? null : "http-" + r.status) };
  } catch (e) {
    return { ok: false, error: "network" };
  }
};
