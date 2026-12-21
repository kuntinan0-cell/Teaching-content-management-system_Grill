/* round.js — ข้อมูลรอบเช็กชื่อที่ใช้ร่วมกันระหว่าง qr.html (ผู้สอน) และ scan.html (นักศึกษา)
   เก็บใน localStorage ของเบราว์เซอร์ (ยังไม่มีเซิร์ฟเวอร์กลาง)
   ข้อมูลที่จำเป็นต่อการตรวจ (รอบ ห้อง พิกัด รัศมี เวลา) ฝังอยู่ใน QR เอง
   จึงสแกนข้ามเครื่องได้ แต่การ "ปิดรอบ/ยกเลิก QR เดิม" มีผลเฉพาะเบราว์เซอร์เดียวกัน */
(function (w) {
  // รายวิชา: อ่านจากหน้า "จัดการรายวิชา" (localStorage คีย์ courses) ถ้ายังไม่เคยเปิดหน้านั้นจะใช้รายการตั้งต้นนี้
  var TERM = "2/2569";   // ภาคเรียนปัจจุบัน
  var DEFAULT_LIST = [
    { id: "s1", code: "UX201", name: "การออกแบบประสบการณ์ผู้ใช้งาน", credit: 3, group: "01", cap: 40, teacher: "อ. พิมพ์ชนก วัฒนกุล", room: "A-402", term: "2/2569", active: true },
    { id: "s2", code: "CS204", name: "การเขียนโปรแกรมบนเว็บ", credit: 3, group: "01", cap: 38, teacher: "อ. ทิติพงษ์ ธนากุล", room: "B-305", term: "2/2569", active: true },
    { id: "s3", code: "DB201", name: "ระบบฐานข้อมูล", credit: 3, group: "02", cap: 42, teacher: "อ. ศิริพร ศักดิ์เสน", room: "A-403", term: "2/2569", active: true },
    { id: "s4", code: "GE101", name: "ภาษาอังกฤษเพื่อการสื่อสาร", credit: 3, group: "01", cap: 45, teacher: "อ. อรพรรณ ศิริเมฆ", room: "C-201", term: "2/2569", active: true }
  ];
  function courseRows() { var v = read("courses", null); return Array.isArray(v) ? v : DEFAULT_LIST; }
  // รายวิชา (ทุกกลุ่ม) ที่เปิดใช้ในภาคเรียนปัจจุบัน เรียงตามรหัสและกลุ่ม
  function courseList() {
    return courseRows().filter(function (c) { return c.active !== false && c.term === TERM; })
      .sort(function (a, b) { return (a.code + a.group).localeCompare(b.code + b.group); });
  }
  // แผนที่ รหัสวิชา → { name, cap, teacher } ใช้หาชื่อวิชา (รวมวิชาที่ปิดใช้แล้ว เพื่อให้ประวัติเก่ายังแสดงชื่อได้)
  function allCourses() {
    var m = {};
    DEFAULT_LIST.concat(courseRows()).forEach(function (c) { m[c.code] = { name: c.name, cap: c.cap, teacher: c.teacher }; });
    return m;
  }
  function findCourse(code, group) {
    var rows = courseRows().filter(function (c) { return c.code === code; });
    var best = rows.filter(function (c) { return c.group === group && c.term === TERM; })[0] ||
      rows.filter(function (c) { return c.group === group; })[0] || rows[0];
    return best || null;
  }
  function capOf(code, group) { var c = findCourse(code, group); return c ? (+c.cap || 0) : 0; }
  function groupsOf(code) {
    var g = [];
    courseList().forEach(function (c) { if (c.code === code && g.indexOf(c.group) < 0) g.push(c.group); });
    return g;
  }
  // พิกัดเริ่มต้นของห้อง = วิทยาลัยเทคนิคลำปาง (ปรับเป็นพิกัดห้องจริงได้ในหน้า qr.html)
  var CENTER = { lat: 18.289038, lng: 99.483453 };
  // ห้องเรียน: อ่านจากหน้า "จัดการห้องเรียน" (localStorage คีย์ rooms) ถ้ายังไม่เคยเปิดหน้านั้นจะใช้รายการตั้งต้นนี้
  var DEFAULT_ROOMS = [
    { id: "r1", name: "A-402", building: "อาคาร A", floor: 4, seats: 40, lat: CENTER.lat, lng: CENTER.lng, radius: 100, active: true },
    { id: "r2", name: "A-403", building: "อาคาร A", floor: 4, seats: 45, lat: CENTER.lat, lng: CENTER.lng, radius: 100, active: true },
    { id: "r3", name: "B-305", building: "อาคาร B", floor: 3, seats: 40, lat: CENTER.lat, lng: CENTER.lng, radius: 100, active: true },
    { id: "r4", name: "C-201", building: "อาคาร C", floor: 2, seats: 50, lat: CENTER.lat, lng: CENTER.lng, radius: 100, active: true }
  ];
  function roomRows() { var v = read("rooms", null); return Array.isArray(v) ? v : DEFAULT_ROOMS; }
  function roomList() { return roomRows().filter(function (x) { return x.active !== false; }).sort(function (a, b) { return a.name.localeCompare(b.name); }); }
  function findRoom(name) { return roomRows().filter(function (x) { return x.name === name; })[0] || null; }
  function roomCenter(name) { var x = findRoom(name); return x && isFinite(x.lat) && isFinite(x.lng) ? { lat: +x.lat, lng: +x.lng } : CENTER; }
  function allRooms() { var m = {}; DEFAULT_ROOMS.concat(roomRows()).forEach(function (x) { m[x.name] = x.building + " ชั้น " + x.floor; }); return m; }
  var MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function pad(n) { return String(n).padStart(2, "0"); }

  function thDate(ts) { var d = new Date(ts); return d.getDate() + " " + MONTHS[d.getMonth()] + " " + (d.getFullYear() + 543); }
  function hhmm(ts) { var d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function hms(ts) { var d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function tag(ts) { var d = new Date(ts); return pad(d.getDate()) + pad(d.getMonth() + 1) + pad((d.getFullYear() + 543) % 100); }
  function dur(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return (h ? h + ":" + pad(m) : pad(m)) + ":" + pad(s % 60);
  }
  function fmtDist(m) { return m >= 1000 ? (m / 1000).toFixed(1) + " กม." : Math.round(m) + " ม."; }
  function nonce() { return Math.random().toString(36).slice(2, 6); }

  // ข้อมูลใน QR: CK2|รหัสรอบ|ห้อง|ละติจูด|ลองจิจูด|รัศมี|เปิด|หมดเวลา|เริ่มสาย|nonce  (เวลาเป็นวินาที ฐาน 36)
  function encode(r) {
    var t = function (ms) { return Math.floor(ms / 1000).toString(36); };
    return ["CK2", r.id, r.room, r.lat.toFixed(5), r.lng.toFixed(5), r.radius, t(r.open), t(r.end), t(r.late), r.nonce].join("|");
  }
  function decode(s) {
    var p = String(s).trim().split("|");
    if (p[0] !== "CK2" || p.length !== 10) return null;
    var r = { id: p[1], room: p[2], lat: +p[3], lng: +p[4], radius: +p[5],
      open: parseInt(p[6], 36) * 1000, end: parseInt(p[7], 36) * 1000, late: parseInt(p[8], 36) * 1000, nonce: p[9] };
    if (![r.lat, r.lng, r.radius, r.open, r.end, r.late].every(isFinite)) return null;
    if (!/^[A-Z0-9]+-\d+-\d{6}$/.test(r.id)) return null;
    var ps = r.id.split("-"); r.course = ps[0]; r.group = ps[1];
    return r;
  }
  function status(r, now) {
    if (r.closedAt) return "closed";
    if (now < r.open) return "pending";
    if (now > r.end) return "ended";
    return "open";
  }
  function haversine(a, b) {
    var R = 6371000, rad = function (x) { return x * Math.PI / 180; };
    var dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function current() { return read("round", null); }
  function save(r) { return write("round", r); }
  function close() { var r = current(); if (!r) return false; r.closedAt = Date.now(); return save(r); }
  function checkins(id) { var l = read("checkins", []); return id ? l.filter(function (x) { return x.round === id; }) : l; }
  function hasCheckin(user, id) { return checkins(id).some(function (x) { return x.user === user; }); }
  function addCheckin(rec) { var l = read("checkins", []); l.push(rec); return write("checkins", l); }
  function clearCheckins() { try { localStorage.removeItem("checkins"); } catch (_) {} }
  function userName(email) { var a = read("accounts", {}); return a[email] && a[email].name ? a[email].name : email; }

  w.Round = { TERM: TERM, courseList: courseList, findCourse: findCourse, capOf: capOf, groupsOf: groupsOf, roomList: roomList, findRoom: findRoom, roomCenter: roomCenter, CENTER: CENTER, thDate: thDate, hhmm: hhmm, hms: hms, tag: tag, dur: dur,
    fmtDist: fmtDist, nonce: nonce, encode: encode, decode: decode, status: status, haversine: haversine,
    current: current, save: save, close: close, checkins: checkins, hasCheckin: hasCheckin, addCheckin: addCheckin,
    clearCheckins: clearCheckins, userName: userName };
  // Round.COURSES[รหัส] = { name, cap, teacher } คำนวณใหม่ทุกครั้งที่เรียก จึงตามรายวิชาที่แก้ในหน้าจัดการรายวิชาเสมอ
  Object.defineProperty(w.Round, "COURSES", { get: allCourses, enumerable: true });
  Object.defineProperty(w.Round, "ROOMS", { get: allRooms, enumerable: true });
})(window);
