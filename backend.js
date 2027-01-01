(function () {
  var subs = [], cache = {}, busy = null;
  var token = function () { try { return sessionStorage.getItem('ob_admin') || ''; } catch (e) { return ''; } };
  var rid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  async function call(body, pw) {
    var r = await fetch('/api/data', body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin': encodeURIComponent(pw || token()), 'x-staff': (function () { try { return sessionStorage.getItem('ob_stok') || ''; } catch (e) { return ''; } })() }, body: JSON.stringify(body) } : { cache: 'no-store' });
    var j = await r.json().catch(function () { return {}; });
    var bar = document.getElementById('dberr');
    if (!body && !r.ok) { if (!bar) { bar = document.createElement('div'); bar.id = 'dberr'; bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#c22;color:#fff;padding:10px;text-align:center'; document.body.appendChild(bar); } bar.textContent = 'Central database unavailable: ' + (j.error || r.status) + ' Nothing can be saved.'; } else if (!body && bar) bar.remove();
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
  window.claude = {
    use: async function (n) { return { db: db, user: user, assets: assets, downloads: downloads }[n] || null; },
    adminSignIn: async function (pw) { await call({ op: 'login' }, pw); sessionStorage.setItem('ob_admin', pw); }
  };
})();
