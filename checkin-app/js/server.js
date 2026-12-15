// server.js — เซิร์ฟเวอร์เล็กๆ สำหรับเสิร์ฟหน้าเว็บ
// รัน: node server.js  แล้วเปิด http://localhost:3000/
// ใช้ Node.js เวอร์ชันไหนก็ได้ (ไม่ต้องติดตั้งแพ็กเกจเพิ่ม)
const http = require("http"), fs = require("fs"), path = require("path");

// อ่านค่า PORT จากไฟล์ .env (ถ้ามี)
try {
  fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });
} catch (_) {}

const PORT = process.env.PORT || 3000;

// เสิร์ฟไฟล์หน้าเว็บ (บล็อกไฟล์ลับ เช่น .env และ server.js)
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json" };
function serve(req, res) {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/login.html";
  const parts = p.split("/").filter(Boolean);
  const file = path.join(__dirname, ...parts);
  const blocked = parts.some(s => s.startsWith(".") || s === "node_modules") || path.basename(file) === "server.js" || !file.startsWith(__dirname);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (blocked || !type) { res.writeHead(404); return res.end("Not found"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": type }); res.end(data);
  });
}

http.createServer((req, res) => {
  if (req.method === "GET") return serve(req, res);
  res.writeHead(405); res.end();
}).listen(PORT, () => {
  console.log("เปิดที่ http://localhost:" + PORT + "/");
});
