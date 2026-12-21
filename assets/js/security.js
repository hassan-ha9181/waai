// WAAI security: login audit + error monitoring (no passwords, codes or client data ever recorded)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const page = location.pathname.replace(/\/+$/, "") || "/";
const scrub = (t) => String(t || "").replace(/\b\d{6}\b/g, "******").replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "<email>").slice(0, 300);

window.addEventListener("error", (e) => {
  if (!e || !e.message) return;
  db.rpc("waai_log_error", { p_page: page, p_message: scrub(e.message), p_source: scrub((e.filename || "") + ":" + (e.lineno || "")) });
});
window.addEventListener("unhandledrejection", (e) => {
  db.rpc("waai_log_error", { p_page: page, p_message: scrub(e && e.reason && (e.reason.message || e.reason)), p_source: "promise" });
});

// login audit: watch the sign-in form on the login page
const form = document.querySelector("[data-login-form], form[data-auth]") || (location.pathname.includes("login") ? document.querySelector("form") : null);
if (form) {
  const emailInput = form.querySelector("input[type=email], [name=email]");
  form.addEventListener("submit", async () => {
    const email = emailInput ? emailInput.value.trim() : "";
    const before = await db.auth.getSession();
    setTimeout(async () => {
      const after = await db.auth.getSession();
      const ok = !!(after.data.session && (!before.data.session || after.data.session.access_token !== before.data.session.access_token));
      db.rpc("waai_log_login", { p_email: email, p_outcome: ok ? "success" : "failure", p_reason: ok ? null : "sign-in rejected", p_agent: navigator.userAgent });
    }, 2500);
  });
}
export {};
