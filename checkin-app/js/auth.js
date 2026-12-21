/* auth.js — hash รหัสผ่าน และกันหน้าผู้ดูแล (ตรวจในเบราว์เซอร์เท่านั้น ไม่ใช่ความปลอดภัยระดับเซิร์ฟเวอร์) */
(function (w) {
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
  async function derive(pw, salt) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256));
  }
  async function hash(pw) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    return salt + ":" + await derive(pw, salt);
  }
  async function verify(user, pw) {
    if (!user.hash) return !!user.password && user.password === pw;   // บัญชีเก่าที่ยังไม่ได้ hash
    const [salt, h] = user.hash.split(":");
    return await derive(pw, salt) === h;
  }
  function guard(roles) {
    let u = null;
    try { u = (JSON.parse(localStorage.getItem("accounts")) || {})[sessionStorage.getItem("currentUser")]; } catch (_) {}
    if (!u || u.status === "ถูกระงับ" || roles.indexOf(u.role) < 0) location.replace("admin-login.html");
  }
  if (w.document) w.document.addEventListener("click", e => {
    if (e.target.closest(".logout")) sessionStorage.removeItem("currentUser");
  });
  w.Auth = { hash, verify, guard };
})(window);
