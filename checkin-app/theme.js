/* theme.js — เปลี่ยนสีธีมของเว็บ (บันทึกไว้ในเบราว์เซอร์เครื่องนี้)
   ใส่ <script src="js/theme.js"></script> ใน <head> ของทุกหน้า */
(function () {
  var KEY = "checkin-theme", root = document.documentElement;

  var PRESETS = [
    { name: "เขียวสด", hex: "#00866e", full: { dark: "#006b58", deep: "#0a3b3f", note: "#d6f5ec", mint: "#5eead4", light: "#10a58a", soft: "#7ddbc6", accent: "#ff8a3d" } },
    { name: "ฟ้าสด", hex: "#1e63e9", full: { accent: "#ffb020" } },
    { name: "ม่วงสด", hex: "#6a3fd6", full: { accent: "#ffb020" } },
    { name: "ส้มสด", hex: "#d4540a", full: { accent: "#12a58c" } },
    { name: "ชมพูสด", hex: "#d6246e", full: { accent: "#ffb020" } }
  ];

  function toRgb(h) {
    h = h.replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function toHex(a) {
    return "#" + a.map(function (v) { return Math.round(v).toString(16).padStart(2, "0"); }).join("");
  }
  function mix(h, t, p) {
    var a = toRgb(h), b = toRgb(t);
    return toHex(a.map(function (v, i) { return v + (b[i] - v) * p; }));
  }
  function palette(hex, full) {
    var p = {
      brand: hex,
      dark: mix(hex, "#000000", .2),
      deep: mix(hex, "#000000", .72),
      note: mix(hex, "#ffffff", .89),
      mint: mix(hex, "#ffffff", .55),
      light: mix(hex, "#ffffff", .12),
      soft: mix(hex, "#ffffff", .5),
      accent: "#ff8a3d"
    };
    if (full) for (var k in full) p[k] = full[k];
    return p;
  }

  // favicon เปลี่ยนสีตามธีม
  function setIcon(c1, c2) {
    var g = '<path d="M8 22V12a4 4 0 0 1 4-4h10M42 8h10a4 4 0 0 1 4 4v10M56 42v10a4 4 0 0 1-4 4H42M22 56H12a4 4 0 0 1-4-4V42"/><path d="M22 33l8 8 14-16"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><g transform="translate(8 8) scale(.75)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + g + '</g></svg>';
    var l = document.querySelector('link[rel="icon"]');
    if (!l) { l = document.createElement("link"); l.rel = "icon"; l.type = "image/svg+xml"; document.head.appendChild(l); }
    l.href = "data:image/svg+xml," + encodeURIComponent(svg);
  }
  function apply(hex, full) {
    var p = palette(hex, full), s = root.style;
    s.setProperty("--brand", p.brand);
    s.setProperty("--brand-dark", p.dark);
    s.setProperty("--dark", p.deep);
    s.setProperty("--note-bg", p.note);
    s.setProperty("--mint", p.mint);
    s.setProperty("--brand-light", p.light);
    s.setProperty("--soft", p.soft);
    s.setProperty("--accent", p.accent);
    setIcon(p.light, p.brand);
    s.setProperty("--brand-rgb", toRgb(p.brand).join(" "));
  }
  function clear() {
    setIcon("#10a58a", "#00866e");
    ["--brand", "--brand-dark", "--dark", "--note-bg", "--mint", "--brand-light", "--soft", "--accent", "--brand-rgb"]
      .forEach(function (k) { root.style.removeProperty(k); });
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } }

  // ใช้ธีมที่บันทึกไว้ทันที (ก่อนหน้าจอวาดภาพ จะได้ไม่กะพริบ)
  var saved = load();
  var sp = saved && saved.i >= 0 ? PRESETS[saved.i] : null;
  if (sp) apply(sp.hex, sp.full); else if (saved && saved.hex) apply(saved.hex);

  function build() {
    var css = document.createElement("style");
    css.textContent =
      ".tp-btn{position:fixed;right:16px;bottom:88px;z-index:60;width:46px;height:46px;border-radius:50%;border:none;cursor:pointer;display:grid;place-items:center;color:#fff;background:var(--brand,#0f7a68);box-shadow:0 6px 18px rgba(18,48,58,.28)}" +
      ".tp-btn:hover{filter:brightness(1.08)}.tp-btn svg{width:22px;height:22px}" +
      ".tp-pop{position:fixed;right:16px;bottom:144px;z-index:60;width:248px;padding:16px;background:#fff;color:#12303a;border-radius:16px;box-shadow:0 12px 36px rgba(18,48,58,.24);font:13px/1.5 'Noto Sans Thai',system-ui,sans-serif}" +
      ".tp-pop[hidden]{display:none}.tp-pop h2{font-size:14px;font-weight:700;margin:0 0 10px}" +
      ".tp-row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}" +
      ".tp-sw{width:34px;height:34px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1.5px #c9d6d9;cursor:pointer;padding:0}" +
      ".tp-sw[aria-pressed=true]{box-shadow:0 0 0 3px #12303a}" +
      ".tp-custom{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}" +
      ".tp-custom input{width:44px;height:30px;border:none;background:none;padding:0;cursor:pointer}" +
      ".tp-reset{width:100%;height:36px;font:inherit;font-weight:600;color:#12303a;background:#f0f4f5;border:none;border-radius:10px;cursor:pointer}" +
      ".tp-reset:hover{background:#e4ecee}" +
      ".tp-btn:focus-visible,.tp-sw:focus-visible,.tp-reset:focus-visible{outline:3px solid rgba(18,48,58,.45);outline-offset:2px}" +
      "@media(min-width:768px){.tp-btn{bottom:20px}.tp-pop{bottom:76px}}";
    document.head.appendChild(css);

    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "tp-btn";
    btn.setAttribute("aria-label", "เปลี่ยนสีธีม"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.5-1.9-.3-1 .3-2.1 1.4-2.1H17a4 4 0 0 0 4-4c0-5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>';

    var pop = document.createElement("div");
    pop.className = "tp-pop"; pop.hidden = true;
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "เลือกสีธีม");
    pop.innerHTML = '<h2>สีธีม</h2><div class="tp-row"></div>' +
      '<label class="tp-custom"><span>เลือกสีเอง</span><input type="color" aria-label="เลือกสีเอง"></label>' +
      '<button type="button" class="tp-reset">คืนค่าเดิม</button>';

    var row = pop.querySelector(".tp-row"), pick = pop.querySelector("input"), sws = [];
    pick.value = (sp && sp.hex) || (saved && saved.hex) || PRESETS[0].hex;

    function mark(i) { sws.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === i)); }); }
    PRESETS.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "tp-sw"; b.title = p.name;
      b.setAttribute("aria-label", p.name); b.style.background = p.hex;
      b.addEventListener("click", function () {
        apply(p.hex, p.full); save({ hex: p.hex, i: i }); pick.value = p.hex; mark(i);
      });
      sws.push(b); row.appendChild(b);
    });
    pick.addEventListener("input", function () { apply(pick.value); save({ hex: pick.value, i: -1 }); mark(-1); });
    pop.querySelector(".tp-reset").addEventListener("click", function () {
      clear(); try { localStorage.removeItem(KEY); } catch (_) {}
      pick.value = PRESETS[0].hex; mark(0);
    });
    mark(saved && saved.hex ? (saved.i == null ? -1 : saved.i) : 0);

    function toggle(open) { pop.hidden = !open; btn.setAttribute("aria-expanded", String(open)); }
    btn.addEventListener("click", function () { toggle(pop.hidden); });
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { toggle(false); btn.focus(); } });

    document.body.appendChild(pop); document.body.appendChild(btn);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
