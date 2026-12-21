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
        const token = window.turnstile.getResponse(id);
        if (!token) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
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
