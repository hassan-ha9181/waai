// WAAI error monitoring: plain fetch, no dependencies. Never records passwords, codes or client data.
(function () {
  const KEY = "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-";
  const URL = "https://wsxmyfffltmeasfoczcn.supabase.co/rest/v1/rpc/waai_log_error";
  const page = location.pathname.replace(/\/+$/, "") || "/";
  const scrub = (t) =>
    String(t || "")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "<email>")
      .replace(/\b\d{4}[- ]?\d{4}[- ]?\d{2}\b/g, "<code>")
      .replace(/\b\d{6}\b/g, "<code>")
      .replace(/\b\d{8,19}\b/g, "<number>")
      .slice(0, 300);
  let sent = 0;
  const send = (message, source) => {
    if (!message || sent > 20) return;
    sent++;
    try {
      fetch(URL, {
        method: "POST",
        keepalive: true,
        headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ p_page: page, p_message: scrub(message), p_source: scrub(source) })
      }).catch(function () {});
    } catch (e) {}
  };
  window.__waaiSecReady = true;
  window.addEventListener("error", function (e) {
    if (!e) return;
    send(e.message || (e.error && e.error.message), (e.filename || "") + ":" + (e.lineno || ""));
  });
  window.addEventListener("unhandledrejection", function (e) {
    const r = e && e.reason;
    send((r && (r.message || r)) || "unhandled rejection", "promise");
  });
})();
