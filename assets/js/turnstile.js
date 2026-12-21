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
      f.addEventListener("submit", (ev) => {
        if (!f.dataset.tsFirstTry) f.dataset.tsFirstTry = String(Date.now());
        const token = window.turnstile.getResponse(id);
        if (!token) {
          const waited = Date.now() - Number(f.dataset.tsFirstTry || Date.now());
          if (waited > 10000) {
            // the widget could not load for this visitor: do not lock them out, but record it
            try {
              fetch("https://wsxmyfffltmeasfoczcn.supabase.co/rest/v1/rpc/waai_log_error", {
                method: "POST", keepalive: true,
                headers: { apikey: "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-", Authorization: "Bearer sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-", "Content-Type": "application/json" },
                body: JSON.stringify({ p_page: location.pathname, p_message: "turnstile widget produced no token; form allowed", p_source: "turnstile" })
              }).catch(function () {});
            } catch (e) {}
            return;
          }
          ev.preventDefault(); ev.stopImmediatePropagation();
          const note = f.querySelector("[data-ts-note]") || (() => {
            const n = document.createElement("p");
            n.setAttribute("data-ts-note", "");
            n.className = "notice-line bad";
            n.style.margin = "8px 0";
            f.prepend(n);
            return n;
          })();
          note.textContent = document.documentElement.lang === "en"
            ? "The security check has not finished yet. Wait a moment and send again, or message us on WhatsApp: 01015431627."
            : "فحص الأمان لسه ماخلصش. استنى لحظة وجرب تبع تاني، أو كلمنا على واتساب: 01015431627.";
          return;
        }
        if (cfg.verifyUrl) {
          ev.preventDefault();
          fetch(cfg.verifyUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
            .then((r) => r.json())
            .then((j) => { if (j && j.success) { f.dataset.turnstileOk = "1"; f.submit(); } else { window.turnstile.reset(id); } })
            .catch(() => window.turnstile.reset(id));
        }
      }, true);
    });
  };
  document.head.appendChild(s);
}
export {};
