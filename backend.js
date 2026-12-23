/* Self-contained data layer: everything is saved in this browser (localStorage). No server or database. */
(function () {
  var C = window.OBELISK_CONFIG || {}, KEY = 'obelisk_data_v1', subs = [];
  var SEED = {"staff": {"s002": {"sid": "OG-002", "un": "Rudro", "name": "S M Suruzzaman Rudro", "email": "smrudro71@gmail.com", "des": "Managing Director", "ph": "+880 1746-443131", "role": "md", "sup": "admin", "pic": "8a99c79cdcfbc3ad8141bf42485e59aa"}, "s003": {"sid": "OG-003", "un": "Masum", "name": "Mostafizur Rahman Masum", "email": "tofaelbd@gmail.com", "des": "Director Business Development", "ph": "+8801805020377", "role": "supervisor", "sup": "s002", "pic": "256ffcbf1a4eecc73be852e88dd3ba69"}, "s010": {"sid": "OG-010", "un": "Tofael", "name": "Md Tofael Hossain", "email": "tofaelbd@gmail.com", "des": "Consultant Procurement and Compliance", "ph": "+8801754808001", "role": "supervisor", "sup": "s002", "pic": "9254e3371728d94c2de485aac6786601"}, "s011": {"sid": "OG-011", "un": "Achol", "name": "Achol Umme Hafsa Ahmed", "email": "tofaelbd@gmail.com", "des": "Executive, Admin", "ph": "+8801335448160", "role": "supervisor", "sup": "s002", "pic": "6b5ebffd734efa61d25030ed3ccb170a"}, "s021": {"sid": "OG-021", "un": "Shahadat", "name": "Shahadat Hossain", "email": "hn.shahadat@gmail.com", "des": "Director Head of Sales and Marketing", "ph": "+8801805020372", "role": "supervisor", "sup": "s002", "pic": "670ab63aea94a286f2208d112381643e"}, "s022": {"sid": "OG-022", "un": "Saiful", "name": "Md Saiful Islam", "email": "tofaelbd@gmail.com", "des": "Assistant Manager, Sales", "ph": "+8801805020376", "role": "team", "sup": "s021", "pic": "6a761060690ffc5055a7b5f823d180ef"}, "s023": {"sid": "OG-023", "un": "Mymona", "name": "Mymona Islam", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+8801805020373", "role": "team", "sup": "s021", "pic": "49a895ff96c894ebfe21bea6e2ac70cf"}, "s024": {"sid": "OG-024", "un": "Priom", "name": "Priom Shamik Rehan", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1709-326755", "role": "team", "sup": "s021", "pic": "c9140a191e6544093eb9f6f751c4bfa4"}, "s025": {"sid": "OG-025", "un": "Mithila", "name": "Nastain Haque Mithila", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1805-020375", "role": "team", "sup": "s021", "pic": "5ee647e21c3c8b8c79ff15a74abb8556"}, "s026": {"sid": "OG-026", "un": "Naznin", "name": "Naznin Soltana", "email": "najninsultana1234@gmail.com", "des": "Executive, Sales", "ph": "+8801687715595", "role": "team", "sup": "s021", "pic": "c3132cac276df6ac2a5d970c90bb9eff"}}, "tasks": {"t1": {"no": "T-001", "title": "test", "desc": "", "cat": "Sales", "assignee": "s011", "pri": "Medium", "status": "Pending", "pct": 0, "assigned": "2026-12-23", "due": "2026-12-24", "remark": "", "hist": [{"t": 1798003200000, "by": "Admin", "txt": "Task created"}]}, "t2": {"no": "T-002", "title": "test2", "desc": "", "cat": "Sales", "assignee": "s011", "pri": "High", "status": "Pending", "pct": 0, "assigned": "2026-12-23", "due": "2026-12-22", "remark": "", "hist": [{"t": 1798003200000, "by": "Admin", "txt": "Task created"}]}}};
  var mem = null;
  function read() {
    try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return mem || (mem = JSON.parse(JSON.stringify(SEED)));
  }
  function write(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); }
    catch (e) { throw new Error('Could not save. Browser storage is full or blocked.'); }
    mem = d; subs.forEach(function (f) { f(); });
  }
  var rid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  window.photoUrl = function (id) { return !id ? '' : String(id).indexOf('data:') === 0 ? id : 'photos/' + id + '.jpg'; };
  function docRef(col, id) {
    return {
      get: async function () { var v = (read()[col] || {})[id]; return { exists: !!v, data: function () { return v; } }; },
      set: async function (o) { var d = read(); (d[col] = d[col] || {})[id] = o; write(d); },
      update: async function (p) { var d = read(); if (!d[col] || !d[col][id]) throw new Error('Record not found'); Object.assign(d[col][id], p); write(d); },
      delete: async function () { var d = read(); if (d[col]) delete d[col][id]; write(d); }
    };
  }
  function colRef(col) {
    return { onSnapshot: function (cb) {
      var load = function () { var c = read()[col] || {}; cb({ docs: Object.keys(c).map(function (k) { return { id: k, data: function () { return c[k]; } }; }) }); };
      subs.push(load); setTimeout(load, 0);
    } };
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) subs.forEach(function (f) { f(); }); });
  var db = { collection: colRef, doc: function (p) { var a = p.split('/'); return docRef(a[0], a[1]); } };
  var assets = { upload: function (blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok({ id: r.result }); }; r.onerror = no; r.readAsDataURL(blob); }); } };
  var downloads = { save: async function (o) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([o.data], { type: 'text/csv;charset=utf-8' }));
    a.download = o.filename; document.body.appendChild(a); a.click(); a.remove(); return { ok: true };
  } };
  var user = { canEdit: async function () { try { return sessionStorage.getItem('ob_admin') === '1'; } catch (e) { return false; } } };
  window.claude = {
    use: async function (n) { return { db: db, user: user, assets: assets, downloads: downloads }[n] || null; },
    adminSignIn: async function (pw) {
      if (pw !== C.ADMIN_PASSWORD) throw new Error('Incorrect admin password.');
      try { sessionStorage.setItem('ob_admin', '1'); } catch (e) {}
    }
  };
})();
