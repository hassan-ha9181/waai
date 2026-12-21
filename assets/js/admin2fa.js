// Mandatory two-factor for admin/owner accounts (Supabase Auth TOTP)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const db = createClient("https://wsxmyfffltmeasfoczcn.supabase.co", "sb_publishable_uIa4mdxBt62WyaKLJzO2XQ_uE1yEY9-");
const AR = document.documentElement.lang === "ar";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const admin = $("[data-admin]");
if (admin) {
  const body = $("[data-admin-body]");
  const gate = document.createElement("div");
  gate.className = "mfa-gate";
  gate.hidden = true;
  admin.prepend(gate);

  const sha256 = async (t) => {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  };
  const showGate = (html) => { body.hidden = true; gate.hidden = false; gate.innerHTML = html; };
  const openGate = () => { gate.hidden = true; body.hidden = false; };

  (async () => {
    const { data: sess } = await db.auth.getSession();
    if (!sess.session) return;
    const uid = sess.session.user.id;
    const { data: prof } = await db.from("waai_profiles").select("role").eq("id", uid).maybeSingle();
    const role = prof && prof.role;
    if (!["admin", "owner"].includes(role)) return;

    const aal = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    const factors = (await db.auth.mfa.listFactors()).data;
    const totp = ((factors && factors.all) || []).filter((f) => f.factor_type === "totp" && f.status === "verified");

    if (!totp.length) return enroll();
    if (aal.data && aal.data.currentLevel === "aal2") return openGate();
    return challenge(totp[0].id);

    async function enroll() {
      showGate(`<div class="mfa-card">
        <h2>${AR ? "تفعيل التحقق بخطوتين مطلوب" : "Two-factor is required"}</h2>
        <p class="muted small">${AR ? "حساب الإدارة لازم يتفعّل عليه التحقق بخطوتين قبل ما تقدر تفتح اللوحة. هتجيب الكود من تطبيق مصادقة زي Google Authenticator." : "Admin accounts must enable two-factor before the dashboard opens. Use an authenticator app such as Google Authenticator."}</p>
        <button class="btn btn-gold btn-sm" type="button" data-mfa-start>${AR ? "ابدأ التفعيل" : "Start setup"}</button>
        <div data-mfa-enroll></div></div>`);
      gate.querySelector("[data-mfa-start]").addEventListener("click", async () => {
        const { data, error } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: "WAAI " + new Date().toISOString().slice(0, 16) });
        if (error) { gate.querySelector("[data-mfa-enroll]").innerHTML = `<p class="notice-line bad">${esc(error.message)}</p>`; return; }
        const raw = data.totp.qr_code || "";
        const m = raw.match(/<svg[\s\S]*?<\/svg>/i);
        const qrMarkup = m
          ? m[0].replace(/<svg/i, '<svg style="width:190px;height:190px;display:block" width="190" height="190"')
          : `<img src="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(raw)))}" alt="QR" width="190" height="190">`;
        gate.querySelector("[data-mfa-enroll]").innerHTML = `
          <div class="mfa-qr">${qrMarkup}</div>
          <p class="muted small">${AR ? "أو اكتب المفتاح يدوي:" : "Or enter the key manually:"} <code dir="ltr">${esc(data.totp.secret)}</code></p>
          <div class="mfa-row"><input data-mfa-code inputmode="numeric" maxlength="6" placeholder="123456" dir="ltr"><button class="btn btn-gold btn-sm" type="button" data-mfa-verify>${AR ? "تأكيد" : "Verify"}</button></div>
          <p class="muted small" data-mfa-msg></p>`;
        gate.querySelector("[data-mfa-verify]").addEventListener("click", async () => {
          const code = gate.querySelector("[data-mfa-code]").value.trim();
          const msg = gate.querySelector("[data-mfa-msg]");
          const ch = await db.auth.mfa.challenge({ factorId: data.id });
          if (ch.error) { msg.textContent = ch.error.message; return; }
          const v = await db.auth.mfa.verify({ factorId: data.id, challengeId: ch.data.id, code });
          if (v.error) { msg.textContent = v.error.message; return; }
          await issueRecoveryCodes(uid);
        });
      });
    }

    async function issueRecoveryCodes(uid) {
      const codes = Array.from({ length: 10 }, () => {
        const a = crypto.getRandomValues(new Uint8Array(5));
        return [...a].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase().match(/.{1,4}/g).join("-");
      });
      const hashes = await Promise.all(codes.map((c) => sha256(c)));
      const issued = await db.rpc("waai_issue_recovery_codes", { p_hashes: hashes });
      if (issued.error) { gate.innerHTML = `<div class="mfa-card"><p class="notice-line bad">${esc(issued.error.message)}</p></div>`; return; }
      gate.innerHTML = `<div class="mfa-card"><h2>${AR ? "احفظ أكواد الاسترجاع" : "Save your recovery codes"}</h2>
        <p class="muted small">${AR ? "كل كود بيستخدم مرة واحدة. احفظهم في مكان آمن بره الموقع — مش هيتعرضوا تاني." : "Each code works once. Keep them somewhere safe — they will not be shown again."}</p>
        <pre class="mfa-codes">${codes.join("\n")}</pre>
        <button class="btn btn-gold btn-sm" type="button" data-mfa-done>${AR ? "حفظتهم، افتح اللوحة" : "Saved, open the dashboard"}</button></div>`;
      gate.querySelector("[data-mfa-done]").addEventListener("click", () => location.reload());
    }

    function recoveryScreen() {
      showGate(`<div class="mfa-card"><h2>${AR ? "كود استرجاع" : "Recovery code"}</h2>
        <p class="muted small">${AR ? "اكتب واحد من أكواد الاسترجاع اللي حفظتها. الكود بيشتغل مرة واحدة، وبعده هتفعّل تطبيق مصادقة جديد." : "Enter one of the recovery codes you saved. It works once, then you set up a new authenticator."}</p>
        <div class="mfa-row"><input data-mfa-recovery placeholder="XXXX-XXXX-XX" dir="ltr" autocomplete="off"><button class="btn btn-gold btn-sm" type="button" data-mfa-recovery-go>${AR ? "تأكيد" : "Confirm"}</button></div>
        <p class="muted small" data-mfa-msg></p></div>`);
      gate.querySelector("[data-mfa-recovery-go]").addEventListener("click", async () => {
        const msg = gate.querySelector("[data-mfa-msg]");
        msg.textContent = AR ? "بنتحقق..." : "Checking...";
        const { error } = await db.rpc("waai_recovery_consume", { p_code: gate.querySelector("[data-mfa-recovery]").value });
        if (error) { msg.textContent = AR ? "الكود غلط أو مستخدم قبل كده." : "Wrong or already used code."; return; }
        await db.auth.signOut();
        showGate(`<div class="mfa-card"><h2>${AR ? "تم التحقق" : "Verified"}</h2>
          <p class="muted small">${AR ? "اتأكدنا إنك صاحب الحساب، والمصادقة القديمة اتشالت. سجّل دخول تاني وابدأ تفعيل تطبيق جديد." : "You are verified and the old authenticator was removed. Sign in again and set up a new authenticator."}</p>
          <a class="btn btn-gold btn-sm" href="/waai/login/">${AR ? "تسجيل الدخول" : "Sign in"}</a></div>`);
      });
    }

    function challenge(factorId) {
      showGate(`<div class="mfa-card"><h2>${AR ? "كود التحقق" : "Verification code"}</h2>
        <p class="muted small">${AR ? "افتح تطبيق المصادقة واكتب الكود الحالي." : "Open your authenticator app and enter the current code."}</p>
        <div class="mfa-row"><input data-mfa-code inputmode="numeric" maxlength="6" placeholder="123456" dir="ltr"><button class="btn btn-gold btn-sm" type="button" data-mfa-verify>${AR ? "دخول" : "Verify"}</button></div>
        <p class="muted small" data-mfa-msg></p>
        <p class="muted small"><a href="#" data-mfa-lost>${AR ? "ضيّعت التطبيق؟ استخدم كود استرجاع" : "Lost the app? Use a recovery code"}</a></p></div>`);
      gate.querySelector("[data-mfa-lost]").addEventListener("click", (ev) => { ev.preventDefault(); recoveryScreen(); });
      gate.querySelector("[data-mfa-verify]").addEventListener("click", async () => {
        const code = gate.querySelector("[data-mfa-code]").value.trim();
        const msg = gate.querySelector("[data-mfa-msg]");
        const ch = await db.auth.mfa.challenge({ factorId });
        if (ch.error) { msg.textContent = ch.error.message; return; }
        const v = await db.auth.mfa.verify({ factorId, challengeId: ch.data.id, code });
        if (v.error) { msg.textContent = v.error.message; return; }
        openGate();
      });
    }
  })();
}
