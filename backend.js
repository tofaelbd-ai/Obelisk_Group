(function () {
  var subs = [], cache = {}, busy = null;
  var token = function () { try { return sessionStorage.getItem('ob_admin') || ''; } catch (e) { return ''; } };
  var rid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  var SEED = {"staff": {"s002": {"sid": "OG-002", "un": "Rudro", "name": "S M Suruzzaman Rudro", "email": "smrudro71@gmail.com", "des": "Managing Director", "ph": "+880 1746-443131", "role": "md", "sup": "admin", "pic": "8a99c79cdcfbc3ad8141bf42485e59aa"}, "s003": {"sid": "OG-003", "un": "Masum", "name": "Mostafizur Rahman Masum", "email": "tofaelbd@gmail.com", "des": "Director Business Development", "ph": "+8801805020377", "role": "supervisor", "sup": "s002", "pic": "256ffcbf1a4eecc73be852e88dd3ba69"}, "s010": {"sid": "OG-010", "un": "Tofael", "name": "Md Tofael Hossain", "email": "tofaelbd@gmail.com", "des": "Consultant Procurement and Compliance", "ph": "+8801754808001", "role": "supervisor", "sup": "s002", "pic": "9254e3371728d94c2de485aac6786601"}, "s011": {"sid": "OG-011", "un": "Achol", "name": "Achol Umme Hafsa Ahmed", "email": "tofaelbd@gmail.com", "des": "Executive, Admin", "ph": "+8801335448160", "role": "supervisor", "sup": "s002", "pic": "6b5ebffd734efa61d25030ed3ccb170a"}, "s021": {"sid": "OG-021", "un": "Shahadat", "name": "Shahadat Hossain", "email": "hn.shahadat@gmail.com", "des": "Director Head of Sales and Marketing", "ph": "+8801805020372", "role": "supervisor", "sup": "s002", "pic": "670ab63aea94a286f2208d112381643e"}, "s022": {"sid": "OG-022", "un": "Saiful", "name": "Md Saiful Islam", "email": "tofaelbd@gmail.com", "des": "Assistant Manager, Sales", "ph": "+8801805020376", "role": "team", "sup": "s021", "pic": "6a761060690ffc5055a7b5f823d180ef"}, "s023": {"sid": "OG-023", "un": "Mymona", "name": "Mymona Islam", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+8801805020373", "role": "team", "sup": "s021", "pic": "49a895ff96c894ebfe21bea6e2ac70cf"}, "s024": {"sid": "OG-024", "un": "Priom", "name": "Priom Shamik Rehan", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1709-326755", "role": "team", "sup": "s021", "pic": "c9140a191e6544093eb9f6f751c4bfa4"}, "s025": {"sid": "OG-025", "un": "Mithila", "name": "Nastain Haque Mithila", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1805-020375", "role": "team", "sup": "s021", "pic": "5ee647e21c3c8b8c79ff15a74abb8556"}, "s026": {"sid": "OG-026", "un": "Naznin", "name": "Naznin Soltana", "email": "najninsultana1234@gmail.com", "des": "Executive, Sales", "ph": "+8801687715595", "role": "team", "sup": "s021", "pic": "c3132cac276df6ac2a5d970c90bb9eff"}}}, KEY = 'obelisk_data_v1', local = false;
  function localCall(b, pw) {
    var s = localStorage.getItem(KEY), d = s ? JSON.parse(s) : JSON.parse(JSON.stringify(SEED));
    var P = window.OBELISK_PUBLISHED;
    if (P && P.v > Number(localStorage.getItem('ob_pub_v') || 0)) {
      var done = function (t) { return (t && t.hist || []).length; };
      ['staff', 'gallery', 'text'].forEach(function (c) { d[c] = P.data[c] || {}; });
      var tasks = P.data.tasks || {};
      Object.keys(tasks).forEach(function (k) { if (done((d.tasks || {})[k]) > done(tasks[k])) tasks[k] = d.tasks[k]; });
      d.tasks = tasks;
      d.notes = Object.assign({}, P.data.notes, d.notes);
      localStorage.setItem(KEY, JSON.stringify(d)); localStorage.setItem('ob_pub_v', P.v);
    }
    if (!b) return d;
    if (b.op === 'login') { if (pw !== ((window.OBELISK_CONFIG || {}).ADMIN_PASSWORD || 'Obelisk#Admin26')) throw new Error('Incorrect admin password.'); return {}; }
    if (b.op === 'img') return { id: b.data };
    var c = d[b.col] = d[b.col] || {};
    if (b.op === 'delete') delete c[b.id];
    else if (b.op === 'set') c[b.id] = b.data;
    else { if (!c[b.id]) throw new Error('Record not found'); Object.assign(c[b.id], b.data); }
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { throw new Error('This browser is out of storage space.'); }
    return {};
  }
  async function call(body, pw) {
    if (local) return localCall(body, pw);
    var r = await fetch('/api/data', body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin': encodeURIComponent(pw || token()) }, body: JSON.stringify(body) } : { cache: 'no-store' });
    var j = await r.json().catch(function () { return {}; });
    if (r.status === 404 || /not connected/.test(j.error || '')) { local = true; return localCall(body, pw); }
    if (!r.ok) throw new Error(j.error || 'Server error ' + r.status);
    return j;
  }
  function emit(s) { var str = JSON.stringify(cache[s.col] || {}); if (str !== s.last) { s.last = str; s.cb(cache[s.col] || {}); } }
  function refresh() {
    return call().then(function (d) { cache = d; subs.forEach(emit); }, function (e) { subs.forEach(function (s) { if (s.eb) s.eb(e); }); });
  }
  function load() { return busy || (busy = refresh().then(function () { busy = null; })); }
  setInterval(function () { if (!document.hidden) load(); }, 30000);
  window.addEventListener('focus', load);
  window.addEventListener('storage', load);
  async function write(b) { await call(b); await refresh(); }
  function docRef(col, id) {
    return {
      get: async function () { await load(); var v = (cache[col] || {})[id]; return { exists: !!v, data: function () { return v; } }; },
      set: function (o) { return write({ op: 'set', col: col, id: id, data: o }); },
      update: function (p) { return write({ op: 'update', col: col, id: id, data: p }); },
      delete: function () { return write({ op: 'delete', col: col, id: id }); }
    };
  }
  function colRef(col) {
    return {
      add: async function (o) { var id = rid(); await docRef(col, id).set(o); return { id: id }; },
      onSnapshot: function (cb, eb) {
        subs.push({ col: col, eb: eb, cb: function (c) { cb({ docs: Object.keys(c).map(function (k) { return { id: k, data: function () { return c[k]; } }; }) }); } });
        load().then(function () { emit(subs[subs.length - 1]); });
      }
    };
  }
  window.photoUrl = function (id) { if (!id) return ''; id = String(id); if (id.indexOf('data:') === 0) return id; return id.indexOf('img_') === 0 ? '/api/data?img=' + id : 'photos/' + id + '.jpg'; };
  var db = { collection: colRef, doc: function (p) { var a = p.split('/'); return docRef(a[0], a[1]); } };
  var assets = { upload: async function (blob) {
    var bm = await createImageBitmap(blob), k = Math.min(1, 1200 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = bm.width * k; c.height = bm.height * k; c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return call({ op: 'img', data: c.toDataURL('image/jpeg', 0.8) });
  } };
  var downloads = { save: async function (o) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([o.data], { type: 'text/csv;charset=utf-8' }));
    a.download = o.filename; document.body.appendChild(a); a.click(); a.remove(); return { ok: true };
  } };
  var user = { canEdit: async function () { return !!token(); } };
  window.obPublish = async function () {
    await refresh();
    if (!local) return alert('Shared storage is ON. Your changes are already live for everyone.');
    var data = {}; ['staff', 'gallery', 'text', 'tasks', 'notes'].forEach(function (c) { data[c] = cache[c] || {}; });
    var v = Date.now(); localStorage.setItem('ob_pub_v', v);
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['window.OBELISK_PUBLISHED=' + JSON.stringify({ v: v, data: data }) + ';'], { type: 'text/javascript' }));
    a.download = 'published.js'; document.body.appendChild(a); a.click(); a.remove();
    alert('published.js downloaded. Upload it to GitHub, next to index.html. Everyone sees the changes after Vercel updates.');
  };
  window.claude = {
    use: async function (n) { return { db: db, user: user, assets: assets, downloads: downloads }[n] || null; },
    adminSignIn: async function (pw) { await call({ op: 'login' }, pw); sessionStorage.setItem('ob_admin', pw); }
  };
})();
