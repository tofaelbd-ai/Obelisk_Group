// Admin tools on the website: add gallery images, and edit or add page text.
(function () {
  var db, assets, editing = '', gal = [], txt = {}, mode = '';
  var $ = function (s) { return document.querySelector(s); };
  var isAdmin = function () { return sessionStorage.getItem('ob_me') === 'admin' && !!sessionStorage.getItem('ob_admin'); };
  var el = function (tag, text, parent, fn) { var e = document.createElement(tag); e.textContent = text; if (fn) { e.className = 'btn'; e.onclick = fn; } parent.appendChild(e); return e; };
  var run = function (p) { p.catch(function (e) { alert(e.message); }); };

  var add = el('button', '+ Add image', $('#gallery'), function () { editing = ''; file.click(); });
  var file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true; document.body.appendChild(file);
  file.onchange = function () {
    var f = file.files[0]; if (!f) return; file.value = '';
    if (editing) { var save = editing; editing = ''; run(assets.upload(f).then(function (r) { save({ pic: r.id }); })); return; }
    var c = prompt('Caption for this picture', '') || '';
    run(assets.upload(f).then(function (r) { return db.collection('gallery').add({ pic: r.id, c: c, t: Date.now() }); }));
  };
  function controls(f, id, cap) {
    var box = el('div', '', f); box.className = 'gc'; box.onclick = function (e) { e.stopPropagation(); };
    var save = function (p) { run(db.doc('gallery/' + id).set(Object.assign({}, gal.find(function (g) { return g.id === id; }), p, { id: id }))); };
    el('button', 'Edit caption', box, function () { var c = prompt('Caption', cap); if (c !== null) save({ c: c }); });
    el('button', 'Change picture', box, function () { editing = save; file.click(); });
    el('button', 'Delete', box, function () { if (confirm('Delete this picture?')) { if (id[0] === 'o') save({ hidden: true }); else run(db.doc('gallery/' + id).delete()); } });
  }
  var sig = '';
  function drawGallery() {
    var root = $('#gal'), own = [].filter.call(root.children, function (f) { return !f.classList.contains('gx'); });
    var now = JSON.stringify(gal) + isAdmin() + own.length;
    if (now === sig && root.querySelectorAll('.gc').length >= (isAdmin() ? 1 : 0)) return; sig = now;
    root.querySelectorAll('.gx,.gc').forEach(function (e) { e.remove(); });
    own.forEach(function (f) {
      var img = f.matches('img') ? f : f.querySelector('img'); if (!img) return;
      if (!f._src) { f._src = img.getAttribute('src'); var fc = f.querySelector('figcaption'); f._cap = fc ? fc.textContent : img.alt; }
      var id = 'o' + key(f._src), o = gal.find(function (g) { return g.id === id; }) || {};
      f.style.display = o.hidden ? 'none' : '';
      img.src = o.pic ? photoUrl(o.pic) : f._src;
      var cap = o.c !== undefined ? o.c : f._cap, t = f.querySelector('figcaption'); if (t) t.textContent = cap;
      if (isAdmin()) controls(f, id, cap);
    });
    gal.filter(function (g) { return g.id[0] !== 'o'; }).forEach(function (g) {
      var f = el('figure', '', root); f.className = 'gi gx';
      var i = el('img', '', f); i.src = photoUrl(g.pic); i.alt = g.c; el('figcaption', g.c, f);
      i.onclick = function () { window.open(i.src); };
      if (isAdmin()) controls(f, g.id, g.c);
    });
  }

  var bar = el('div', '', document.body); bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:999;display:flex;gap:8px';
  var eb = el('button', 'Edit text', bar, function () { setMode(mode === 'edit' ? '' : 'edit'); });
  var ab = el('button', '+ Add text', bar, function () { setMode(mode === 'add' ? '' : 'add'); });
  function setMode(m) { mode = m; eb.textContent = m === 'edit' ? 'Done editing' : 'Edit text'; ab.textContent = m === 'add' ? 'Click a section…' : '+ Add text'; }
  var key = function (s) { for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return 'k' + h; };
  function nodes(root) {
    var w = document.createTreeWalker(root, 4), a = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.trim() && !n.parentElement.closest('script,style,#portal,#gal,dialog,.ax,.gc,button,select')) a.push(n);
    return a;
  }
  function apply() {
    nodes(document.body).forEach(function (n) { if (n._o === undefined) n._o = n.nodeValue; var t = txt[key(n._o.trim())]; var v = t ? t.n : n._o; if (n.nodeValue !== v) n.nodeValue = v; });
    document.querySelectorAll('.ax').forEach(function (e) { if (!txt[e.dataset.k]) e.remove(); });
    Object.keys(txt).forEach(function (k) {
      var t = txt[k], s = t.sec && document.getElementById(t.sec); if (!s) return;
      var p = $('.ax[data-k="' + k + '"]') || el('p', '', s); p.className = 'ax'; p.dataset.k = k; if (p.textContent !== t.n) p.textContent = t.n;
    });
  }
  document.addEventListener('click', function (e) {
    if (!mode || !isAdmin() || bar.contains(e.target) || e.target.closest('nav,#portal,.gc')) return;
    e.preventDefault(); e.stopPropagation();
    if (mode === 'add') {
      var s = e.target.closest('section[id]'); if (!s) return;
      var v = prompt('New text for this section'); if (v) run(db.collection('text').add({ sec: s.id, n: v })); setMode(''); return;
    }
    var x = e.target.closest('.ax');
    if (x) { var y = prompt('Edit text (leave empty to delete)', x.textContent); if (y !== null) run(y.trim() ? db.doc('text/' + x.dataset.k).update({ n: y }) : db.doc('text/' + x.dataset.k).delete()); return; }
    var list = nodes(e.target); if (!list.length) return;
    var n = list[0], nv = prompt('Edit text', n.nodeValue.trim()); if (nv === null) return;
    var k = key(n._o.trim()); run(nv.trim() ? db.doc('text/' + k).set({ n: nv }) : db.doc('text/' + k).delete());
  }, true);

  var was;
  function slides() {
    var sl = $('#sl'), list = [].filter.call(document.querySelectorAll('#gal figure'), function (f) { return f.style.display !== 'none'; }).map(function (f) { return f.querySelector('img').getAttribute('src'); });
    var now = [].map.call(sl.children, function (i) { return i.getAttribute('src'); });
    if (!list.length || list.join('|') === now.join('|')) return;
    sl.innerHTML = '';
    list.forEach(function (src, n) { var i = el('img', '', sl); i.src = src; i.alt = ''; if (!n) i.className = 'on'; });
  }
  function tick() { slides(); var a = isAdmin(); add.style.display = a ? '' : 'none'; bar.style.display = a ? 'flex' : 'none'; if (a !== was) { was = a; if (!a) setMode(''); } drawGallery(); apply(); }
  (async function () {
    db = await claude.use('db'); assets = await claude.use('assets');
    var list = function (s) { return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); };
    db.collection('gallery').onSnapshot(function (s) { gal = list(s).sort(function (a, b) { return a.t - b.t; }); drawGallery(); });
    db.collection('text').onSnapshot(function (s) { txt = {}; list(s).forEach(function (t) { txt[t.id] = t; }); apply(); });
    setInterval(tick, 1000); tick();
  })();
})();
