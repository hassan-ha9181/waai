// WAAI Cloudflare Turnstile configuration.
// Paste the two keys from Hassan's own Cloudflare account (Turnstile > Add site > waai).
// While siteKey is empty the widget stays off and every form works exactly as it does today.
window.WAAI_TURNSTILE = {
  siteKey: "",          // e.g. "0x4AAAAAAA..."
  verifyUrl: ""         // Supabase edge function URL that checks the token with the secret key
};
