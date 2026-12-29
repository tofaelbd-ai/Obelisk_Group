/* Lead Database (client). All permissions and privacy rules are enforced by /api/lead on the server;
   this file only draws what the server returns. */
(function () {
  var ME = null, MEKEY = null, tab = '', LD, CT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tk = function (n) { return 'Tk ' + Math.round(+n || 0).toLocaleString('en-IN'); };
  var nf = function (n) { return Math.round((+n || 0) * 100) / 100; };
  var pc = function (n) { return n == null ? '\u2014' : Math.round(n * 1000) / 10 + '%'; };
  var fdt = function (d) { if (!d || d === 'Paid') return d || '\u2014'; var x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var mlab = function (m) { return MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); };
  var MONEY = { total: 1, bookAg: 1, monthly: 1, cBook: 1, cInst: 1, cFinal: 1, cTotal: 1, due: 1, overdue: 1, refDed: 1, refNet: 1, rate: 0 };
  var DATES = { bdate: 1, first: 1, next: 1, allotDate: 1, refReq: 1, refEarliest: 1 };
  function auth() { var h = { 'Content-Type': 'application/json' }; try { var me = sessionStorage.getItem('ob_me'); if (me === 'admin') h['x-admin'] = encodeURIComponent(sessionStorage.getItem('ob_admin') || ''); else h['x-staff'] = sessionStorage.getItem('ob_stok') || ''; } catch (e) { } return h; }
  async function api(op, extra) {
    var r = await fetch('/api/lead', { method: 'POST', headers: auth(), body: JSON.stringify(Object.assign({ op: op }, extra || {})) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.error || 'Server error ' + r.status); return j;
  }
  window.leadProbe = async function (uid) {
    if (!uid) return false; if (MEKEY === uid && ME) return ME.ok;
    try { var m = await api('me'); ME = m; MEKEY = uid; window.LEADOK = m.ok ? uid : ''; return !!m.ok; } catch (e) { return false; }
  };
  window.leadReset = function () { ME = null; MEKEY = null; window.LEADOK = ''; };
  /* ---------- shell ---------- */
  function shell() {
    if (LD) return;
    var st = document.createElement('style');
    st.textContent = '#ld{position:fixed;inset:0;z-index:900;background:var(--bg,#f3f8ff);color:var(--fg,#0b2a52);overflow:auto;display:none;font-size:15px}#ld.on{display:block}' +
      '#ld .top{position:sticky;top:0;z-index:5;background:linear-gradient(135deg,#0b3d91,#1f6fd1);color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}#ld .top h2{color:#fff!important;margin:0;font-size:1.15em;letter-spacing:.5px}' +
      '#ld .top .btn2{color:#0b3d91;background:#fff}#ld .top small{color:#fff}#ld form label.ck,#ld .card label.ck{display:flex!important;align-items:center;flex-direction:row}#ld .tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px 0}#ld .tabs button,#ld .btn2{font:inherit;border:1px solid var(--bd,#c3dbf7);background:var(--card,#fff);color:inherit;border-radius:10px;padding:7px 13px;cursor:pointer;font-weight:600}#ld .tabs button.on{background:#0b3d91;color:#fff;border-color:#0b3d91}' +
      '#ld .btn2.pri{background:#f2b01e;border-color:#f2b01e;color:#1a1a1a}#ld .btn2.ok{background:#1b8a5a;color:#fff;border-color:#1b8a5a}#ld .btn2.bad{background:#c0392b;color:#fff;border-color:#c0392b}#ld .btn2[disabled]{opacity:.5}' +
      '#ld .body{padding:14px 16px 40px;max-width:1500px;margin:0 auto}#ld .card{background:var(--card,#fff);border:1px solid var(--bd,#c3dbf7);border-radius:14px;padding:14px;margin:0 0 14px}#ld h3{margin:0 0 10px;color:var(--g,#0b3d91)}' +
      '#ld .kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px}#ld .kp div{background:var(--card,#fff);border:1px solid var(--bd,#c3dbf7);border-radius:12px;padding:12px}#ld .kp b{display:block;font-size:1.35em;color:var(--g,#0b3d91)}#ld .kp span{font-size:.85em;opacity:.75}' +
      '#ld .tw{overflow:auto;border:1px solid var(--bd,#c3dbf7);border-radius:12px;background:var(--card,#fff)}#ld table{border-collapse:collapse;width:100%;font-size:.9em}#ld th{position:sticky;top:0;background:#0b3d91;color:#fff;text-align:left;padding:8px 10px;white-space:nowrap}#ld td{padding:7px 10px;border-bottom:1px solid var(--bd,#c3dbf7);white-space:nowrap}#ld tr.cl{cursor:pointer}#ld tr.cl:hover td{background:#e6f2ff55}#ld td.r,#ld th.r{text-align:right}#ld tfoot td{font-weight:700;background:#e6f2ff55}' +
      '#ld .bg{display:inline-block;border-radius:20px;padding:2px 10px;font-size:.82em;font-weight:700;background:#e6f2ff;color:#0b3d91}#ld .bg.g{background:#d6f5e6;color:#0f6b43}#ld .bg.r{background:#fde0dc;color:#a52a1d}#ld .bg.y{background:#fff0c2;color:#7a5600}' +
      '#ld form label{display:block;margin:9px 0 0;font-weight:600;font-size:.9em}#ld input,#ld select,#ld textarea{font:inherit;width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--bd,#c3dbf7);border-radius:8px;background:var(--card,#fff);color:inherit;margin-top:3px}#ld input[type=checkbox]{width:auto;margin:0 6px 0 0}#ld .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 14px}#ld .ck{display:flex;align-items:center;font-weight:500;margin:6px 0}' +
      '#ld .err{background:#fde0dc;color:#a52a1d;border-radius:10px;padding:9px 12px;margin:8px 0;font-weight:600}#ld .okm{background:#d6f5e6;color:#0f6b43;border-radius:10px;padding:9px 12px;margin:8px 0;font-weight:600}#ld .mut{opacity:.72;font-size:.9em}#ld .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}#ld .row>*{width:auto}' +
      '#ldm{position:fixed;inset:0;z-index:950;background:#0008;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 12px}#ldm.on{display:flex}#ldm>div{background:var(--card,#fff);color:var(--fg,#0b2a52);border-radius:16px;padding:18px;max-width:900px;width:100%;box-shadow:0 20px 60px #0007}' +
      '#ld dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px 18px;margin:0}#ld dl div{border-bottom:1px solid var(--bd,#c3dbf7);padding:4px 0}#ld dt{font-size:.8em;opacity:.7}#ld dd{margin:0;font-weight:600;word-break:break-word}.pbtn [hidden]{display:none!important}';
    document.head.appendChild(st);
    LD = document.createElement('div'); LD.id = 'ld';
    LD.innerHTML = '<div class="top"><h2>LEAD DATABASE</h2><small id="ldwho"></small><span style="flex:1"></span><button class="btn2" id="ldx">Close</button></div><div class="tabs" id="ldt"></div><div class="body" id="ldc"></div><div class="pw" style="margin:0 auto;padding:6px 12px 22px;text-align:center;font-size:.8rem;opacity:.75">Powered By : <b>@ Md Tofael Hossain</b> | +880 1754-808001 | +880 1790-514235</div>';
    document.body.appendChild(LD);
    CT = document.createElement('div'); CT.id = 'ldm'; LD.appendChild(CT);
    CT.onclick = function (e) { if (e.target === CT) modal(''); };
    $('#ldx').onclick = function () { LD.classList.remove('on'); document.body.style.overflow = ''; };
  }
  function modal(h) { CT.innerHTML = h ? '<div>' + h + '</div>' : ''; CT.classList.toggle('on', !!h); }
  window.openLead = async function () {
    shell(); if (!ME || !ME.ok) { alert('You do not have access to the Lead Database.'); return; }
    LD.classList.add('on'); document.body.style.overflow = 'hidden';
    $('#ldwho').textContent = ME.name + ' \u00b7 ' + { admin: 'Admin', md: 'Managing Director', supervisor: 'Supervisor', staff: 'Staff' }[ME.lvl];
    var r = ME.perm.reports, t = [['dash', 'Dashboard', r.summary], ['bk', 'Bookings', true]];
    if (ME.perm.entry) t.push(['nb', '+ New Booking', true]);
    t.push(['col', 'Collections', true]); if (ME.perm.collect) t.push(['nc', '+ New Collection', true]);
    t.push(['mon', 'Monthly Summary', r.monthly], ['tg', 'Sales vs Target', r.target], ['te', 'Tentative Collection', r.tentative], ['os', 'Outstanding / Due', r.outstanding]);
    if (ME.lvl === 'admin') t.push(['acc', 'Access Control', true], ['set', 'Setup', true]);
    t = t.filter(function (x) { return x[2]; });
    $('#ldt').innerHTML = t.map(function (x) { return '<button data-t="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('');
    $('#ldt').onclick = function (e) { var b = e.target.closest('button'); if (b) go(b.dataset.t); };
    go(tab && t.find(function (x) { return x[0] === tab; }) ? tab : t[0][0]);
  };
  async function go(t, arg) {
    tab = t; [].forEach.call(document.querySelectorAll('#ldt button'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
    var c = $('#ldc'); c.innerHTML = '<p class="mut">Loading\u2026</p>';
    try { await ({ dash: vDash, bk: vBooks, nb: vBookForm, col: vCols, nc: vColForm, mon: vMonthly, tg: vTarget, te: vTent, os: vOut, acc: vAccess, set: vSetup })[t](c, arg); }
    catch (e) { c.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
  }
  /* ---------- helpers ---------- */
  function cell(k, v) {
    if (v === '' || v == null) return '\u2014'; if (MONEY[k]) return tk(v); if (k === 'rate') return 'Tk ' + v; if (DATES[k]) return fdt(v);
    if (k === 'shares') return (+v).toLocaleString('en-IN'); if (k === 'status') return '<span class="bg ' + ({ 'On Track': 'g', 'Fully Paid': 'g', Overdue: 'r', 'Booking Pending': 'y', Cancelled: 'r', Refunded: 'r', 'Refund Requested': 'y' }[v] || '') + '">' + esc(v) + '</span>';
    if (k === 'auth') return '<span class="bg ' + ({ Authorized: 'g', Rejected: 'r', Pending: 'y' }[v] || '') + '">' + esc(v) + '</span>'; return esc(v);
  }
  function tbl(cols, rows, o) {
    o = o || {}; var h = '<div class="tw"><table><thead><tr>' + cols.map(function (c) { return '<th class="' + (c.r ? 'r' : '') + '">' + esc(c.l) + '</th>'; }).join('') + '</tr></thead><tbody>';
    h += rows.map(function (r, i) { return '<tr class="' + (o.click ? 'cl' : '') + '" data-i="' + i + '">' + cols.map(function (c) { return '<td class="' + (c.r ? 'r' : '') + '">' + (c.f ? c.f(r) : cell(c.k, r[c.k])) + '</td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan="' + cols.length + '" class="mut">Nothing to show.</td></tr>';
    h += '</tbody>' + (o.foot ? '<tfoot><tr>' + cols.map(function (c, i) { return '<td class="' + (c.r ? 'r' : '') + '">' + (o.foot[i] == null ? '' : o.foot[i]) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>'; return h;
  }
  function csv(name, cols, rows) {
    var q = function (v) { v = String(v == null ? '' : v).replace(/<[^>]+>/g, ''); return '"' + v.replace(/"/g, '""') + '"'; };
    var CR = 'Powered By : @ Md Tofael Hossain | +880 1754-808001 | +880 1790-514235';
    var t = [cols.map(function (c) { return q(c.l); }).join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return q(c.csv ? c.csv(r) : r[c.k]); }).join(','); })).concat(['', q(CR)]).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv;charset=utf-8' })); a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  var opts = function (a, sel, blank) { return (blank ? '<option value="">' + esc(blank) + '</option>' : '') + a.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); };
  var colsFor = function () { return ME.cols.map(function (c) { return { k: c[0], l: c[1], r: !!MONEY[c[0]] || c[0] === 'shares' }; }); };
  /* ---------- dashboard ---------- */
  async function vDash(c) {
    var d = await api('report', { name: 'summary' });
    var kp = function (a) { return '<div class="kp">' + a.map(function (x) { return '<div><span>' + esc(x[0]) + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; };
    c.innerHTML = '<p class="mut">As of ' + fdt(d.today) + '. Only confirmed collections are counted.</p>' + kp([['Leads converted (bookings)', d.bookings], ['Lots booked (equivalent)', d.lots], ['Total booking value', tk(d.value)], ['Total collected', tk(d.cTotal)], ['Balance due \u2013 active', tk(d.due)], ['Overdue amount', tk(d.overdue)], ['Bookings awaiting authorisation', d.authPending]]) +
      '<div class="card"><h3>Collections</h3>' + kp([['Booking money collected', tk(d.cBook)], ['Instalments collected', tk(d.cInst)], ['Final payments collected', tk(d.cFinal)]]) + '<h3>Waiting in the confirmation process</h3>' + kp([['Collected, not yet deposited', d.pipeline.Collected.n + ' \u00b7 ' + tk(d.pipeline.Collected.amt)], ['Deposited, not yet verified', d.pipeline.Deposited.n + ' \u00b7 ' + tk(d.pipeline.Deposited.amt)], ['Verified, awaiting final confirmation', d.pipeline.Verified.n + ' \u00b7 ' + tk(d.pipeline.Verified.amt)]]) + '</div>' +
      '<div class="card"><h3>Booking status</h3>' + kp(d.status.map(function (s) { return [s[0], s[1]]; })) + '<h3>Share allotment</h3>' + kp([['Fully paid \u2013 eligible', d.allot.eligible], ['Allotted', d.allot.allotted], ['Eligible, not yet allotted', d.allot.pending]]) + '</div>' +
      (ME.perm.reports.target ? '<div class="card"><h3>Lot sales vs target</h3>' + qtbl(d.quarters) + '</div>' : '');
  }
  function qtbl(q) { var T = q.reduce(function (a, x) { return [a[0] + x.target, a[1] + x.booked, a[2] + x.gap]; }, [0, 0, 0]); return tbl([{ k: 'q', l: 'Quarter' }, { k: 'target', l: 'Target (lots)', r: 1, f: function (r) { return r.target; } }, { k: 'booked', l: 'Booked (lots)', r: 1, f: function (r) { return r.booked; } }, { l: 'Achieved', r: 1, f: function (r) { return pc(r.pct); } }, { k: 'gap', l: 'Gap (lots)', r: 1, f: function (r) { return r.gap; } }], q, { foot: ['Total', T[0], nf(T[1]), pc(T[0] ? T[1] / T[0] : 0), nf(T[2])] }); }
  /* ---------- bookings ---------- */
  var BK = [], bkSel = null;
  async function vBooks(c) {
    var d = await api('bookings'); BK = d.rows; var all = colsFor(), want = ['leadId', 'bdate', 'name', 'exec', 'pkg', 'total', 'cTotal', 'due', 'overdue', 'next', 'status', 'auth'];
    try { bkSel = JSON.parse(localStorage.getItem('ld_cols_' + ME.uid) || 'null'); } catch (e) { }
    var sel = (bkSel || want).filter(function (k) { return all.some(function (a) { return a.k === k; }); }); if (!sel.length) sel = all.slice(0, 8).map(function (a) { return a.k; });
    var draw = function () {
      var q = ($('#bq') || { value: '' }).value.toLowerCase(), s = ($('#bs') || { value: '' }).value, cs = all.filter(function (a) { return sel.includes(a.k); });
      var rows = BK.filter(function (r) { return (!s || r.status === s || r._auth === s) && (!q || JSON.stringify(r).toLowerCase().includes(q)); });
      $('#bt').innerHTML = tbl(cs, rows, { click: 1 }) + '<p class="mut">' + rows.length + ' of ' + BK.length + ' leads shown.</p>';
      [].forEach.call(document.querySelectorAll('#bt tr.cl'), function (tr) { tr.onclick = function () { showBook(rows[+tr.dataset.i]._id); }; });
      $('#bx').onclick = function () { csv('Lead_Bookings', cs, rows); };
    };
    c.innerHTML = '<div class="row"><input id="bq" placeholder="Search\u2026" style="max-width:240px"><select id="bs" style="max-width:200px">' + opts(['On Track', 'Overdue', 'Booking Pending', 'Fully Paid', 'Refund Requested', 'Refunded', 'Cancelled', 'Pending', 'Authorized', 'Rejected'], '', 'All statuses') + '</select><details><summary class="btn2" style="display:inline-block">Columns</summary><div class="card" style="position:absolute;z-index:6;max-height:50vh;overflow:auto;min-width:240px">' + all.map(function (a) { return '<label class="ck"><input type="checkbox" value="' + a.k + '"' + (sel.includes(a.k) ? ' checked' : '') + '>' + esc(a.l) + '</label>'; }).join('') + '</div></details><button class="btn2" id="bx">Export CSV</button></div><div id="bt"></div>';
    $('#bq').oninput = draw; $('#bs').onchange = draw;
    c.querySelector('details .card').onchange = function () { sel = [].map.call(c.querySelectorAll('details input:checked'), function (i) { return i.value; }); try { localStorage.setItem('ld_cols_' + ME.uid, JSON.stringify(sel)); } catch (e) { } draw(); };
    draw();
  }
  async function showBook(id) {
    var d = await api('booking', { id: id }), r = d.row, h = '<h3>' + esc(id) + ' ' + cell('status', r.status) + ' ' + cell('auth', r.auth) + '</h3><dl>' + ME.cols.filter(function (c) { return c[0] in r && c[0] !== 'leadId'; }).map(function (c) { return '<div><dt>' + esc(c[1]) + '</dt><dd>' + cell(c[0], r[c[0]]) + '</dd></div>'; }).join('') + '</dl>';
    h += '<h3 style="margin-top:14px">History</h3><div class="mut">' + (d.log.map(function (l) { return new Date(l.t).toLocaleString('en-GB') + ' \u2014 ' + esc(l.by) + ': ' + esc(l.what); }).join('<br>') || 'No entries.') + '</div><div id="bm"></div><p class="row" style="margin-top:14px">';
    if (d.can.authorize) h += '<button class="btn2 ok" id="ba">Authorise</button><button class="btn2 bad" id="br">Reject</button>';
    if (d.can.edit) h += '<button class="btn2" id="be">Edit</button>'; if (ME.perm.collect && r.auth === 'Authorized') h += '<button class="btn2 pri" id="bc">+ Collection</button>';
    if (ME.lvl === 'admin') h += '<button class="btn2 bad" id="bd">Delete</button>'; h += '<button class="btn2" id="bz">Close</button></p>'; modal(h);
    var msg = function (t, ok) { $('#bm').innerHTML = '<div class="' + (ok ? 'okm' : 'err') + '">' + esc(t) + '</div>'; };
    var dec = async function (v) { var n = v === 'Rejected' ? prompt('Reason for rejecting (optional):') : ''; if (n === null) return; try { await api('booking_auth', { id: id, decision: v, note: n }); modal(''); go('bk'); } catch (e) { msg(e.message); } };
    $('#bz').onclick = function () { modal(''); }; if ($('#ba')) { $('#ba').onclick = function () { dec('Authorized'); }; $('#br').onclick = function () { dec('Rejected'); }; }
    if ($('#be')) $('#be').onclick = function () { modal(''); go('nb', { id: id, edit: d.edit, can: d.can, row: r }); }; if ($('#bc')) $('#bc').onclick = function () { modal(''); go('nc', { leadId: id }); };
    if ($('#bd')) $('#bd').onclick = async function () { if (confirm('Delete ' + id + ' permanently?')) { try { await api('booking_delete', { id: id }); modal(''); go('bk'); } catch (e) { msg(e.message); } } };
  }
  /* ---------- booking form ---------- */
  function vBookForm(c, a) {
    var L = ME.lists, E = (a && a.edit) || {}, edit = !!(a && a.id), M = edit ? a.can.manage : ME.perm.manage, has = function (k) { return !edit || k in E; };
    var fld = function (k, label, html) { return has(k) ? '<label>' + label + html + '</label>' : ''; };
    var prof = '<option value="">\u2014 select \u2014</option>' + L.professions.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (i) { return '<option' + (E.prof === i ? ' selected' : '') + '>' + esc(i) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    var chk = function (k, l) { return has(k) ? '<label class="ck"><input type="checkbox" name="' + k + '"' + (E[k] ? ' checked' : '') + '>' + l + '</label>' : ''; };
    c.innerHTML = '<form class="card" id="bf" style="max-width:1000px"><h3>' + (edit ? 'Edit ' + esc(a.id) : 'New booking') + '</h3><div class="err" id="bfe" hidden></div><div class="g2">' +
      fld('bdate', 'Booking date', '<input type="date" name="bdate" value="' + esc(E.bdate || ME.today) + '" required>') + fld('name', 'Customer / investor name', '<input name="name" value="' + esc(E.name || '') + '" required>') + fld('contact', 'Contact no.', '<input name="contact" value="' + esc(E.contact || '') + '" required>') + fld('address', 'Address', '<input name="address" value="' + esc(E.address || '') + '" required>') +
      (has('prof') ? '<label>Profession<select name="prof">' + prof + '</select></label>' : '') + fld('nid', 'NID no.', '<input name="nid" value="' + esc(E.nid || '') + '">') + fld('nominee', 'Nominee NID', '<input name="nominee" value="' + esc(E.nominee || '') + '">') +
      (M && !edit || (M && has('execId')) ? '<label>Sales executive<select name="execId">' + opts(L.staff.map(function (s) { return [s.id, s.name]; }).concat([['admin', 'Admin']]), E.execId || ME.uid) + '</select></label>' : '') +
      fld('tl', 'Team leader', '<select name="tl">' + opts(L.teamLeaders, E.tl, '\u2014 select \u2014') + '</select>') + fld('src', 'Lead source', '<select name="src">' + opts(L.sources, E.src, '\u2014 select \u2014') + '</select>') +
      fld('pkg', 'Package', '<select name="pkg" required>' + opts(L.packages.map(function (p) { return [p[0], p[0] + ' (' + p[1].toLocaleString('en-IN') + ' shares)']; }), E.pkg, '\u2014 select \u2014') + '</select>') + fld('bookAg', 'Booking money agreed (Tk)', '<input type="number" name="bookAg" min="1" step="any" value="' + esc(E.bookAg || '') + '" required>') + fld('inst', 'Instalments (No.)', '<input type="number" name="inst" min="1" max="120" value="' + esc(E.inst || L.instalments) + '">') + '</div>' +
      '<div class="g2">' + chk('vcard', 'Visiting card received') + chk('photo', 'Photograph received') + chk('nidcopy', 'NID copy received') + '</div><div id="pv" class="okm" style="margin:10px 0"></div>' + fld('remarks', 'Remarks', '<textarea name="remarks" rows="2">' + esc(E.remarks || '') + '</textarea>') +
      (edit && M ? '<h3 style="margin-top:14px">Management</h3><div class="g2"><label>Booking status<select name="bstatus">' + opts(L.bstatuses, E.bstatus) + '</select></label><label>Refund request date<input type="date" name="refReq" value="' + esc(E.refReq || '') + '"></label><label>Allotment status<select name="allotStatus">' + opts(L.allotStatuses, E.allotStatus) + '</select></label><label>Allotment date<input type="date" name="allotDate" value="' + esc(E.allotDate || '') + '"></label><label>Certificate / Folio no.<input name="cert" value="' + esc(E.cert || '') + '"></label></div>' : '') +
      '<p><button class="btn2 pri">' + (edit ? 'Save changes' : 'Save booking') + '</button> <button type="button" class="btn2" id="bfc">Cancel</button></p></form>';
    var f = $('#bf'), pv = function () { var p = L.packages.find(function (x) { return x[0] === f.pkg.value; }); if (!p) { $('#pv').textContent = 'Choose a package to see shares, rate and instalment.'; return; } var d = f.bdate ? f.bdate.value : ME.today, rate = d >= L.revDate ? L.faceValue * (1 + L.revPct) : L.faceValue, tot = p[1] * rate, ba = +(f.bookAg ? f.bookAg.value : 0), n = +(f.inst ? f.inst.value : 0) || L.instalments; $('#pv').textContent = p[1].toLocaleString('en-IN') + ' shares \u00d7 Tk ' + rate + ' = ' + tk(tot) + (ba > 0 ? ' \u00b7 Monthly instalment: ' + tk((tot - ba) / n) + ' \u00d7 ' + n : '') + ' \u00b7 Policy booking money: ' + tk(L.bookingPerLot) + ' per lot'; };
    f.oninput = pv; pv(); $('#bfc').onclick = function () { go('bk'); };
    f.onsubmit = async function (e) {
      e.preventDefault(); var er = $('#bfe'); er.hidden = true; var o = {}; [].forEach.call(f.elements, function (el) { if (!el.name) return; o[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
      var b = f.querySelector('button.pri'); b.disabled = true;
      try { var r = await api(edit ? 'booking_edit' : 'booking_new', edit ? { id: a.id, f: o } : { f: o }); go('bk'); setTimeout(function () { var m = document.createElement('div'); m.className = 'okm'; m.textContent = edit ? 'Booking updated.' : 'Booking ' + r.id + ' saved. It now waits for supervisor authorisation.'; $('#ldc').prepend(m); }, 400); }
      catch (x) { er.textContent = x.message; er.hidden = false; er.scrollIntoView({ block: 'center' }); b.disabled = false; }
    };
  }
  /* ---------- collections ---------- */
  async function vCols(c) {
    var d = await api('collections'), rows = d.rows, S = ['Collected', 'Deposited', 'Verified', 'Confirmed', 'Rejected'];
    var draw = function () {
      var s = $('#cs').value, rr = rows.filter(function (r) { return !s || r.stage === s; });
      $('#ct').innerHTML = tbl([{ k: 'receipt', l: 'Receipt' }, { k: 'date', l: 'Date', f: function (r) { return fdt(r.date); } }, { k: 'leadId', l: 'Lead ID' }, { k: 'type', l: 'Type' }, { k: 'instNo', l: 'Inst. No.' }, { k: 'amount', l: 'Amount', r: 1, f: function (r) { return tk(r.amount); } }, { k: 'mode', l: 'Mode' }, { k: 'ref', l: 'Reference' }, { k: 'collector', l: 'Collected by' }, { l: 'Stage', f: function (r) { return '<span class="bg ' + ({ Confirmed: 'g', Rejected: 'r' }[r.stage] || 'y') + '">' + r.stage + '</span>'; }, csv: function (r) { return r.stage; } }, { k: 'depBy', l: 'Deposit received by', f: function (r) { return esc(r.depBy || '\u2014'); } }, { k: 'verBy', l: 'Verified by', f: function (r) { return esc(r.verBy || '\u2014'); } }, { k: 'conBy', l: 'Confirmed by', f: function (r) { return esc(r.conBy || '\u2014'); } }, { l: 'Action', csv: function () { return ''; }, f: function (r) { var g = r._can, h = ''; if (g.deposit) h += '<button class="btn2 pri" data-a="deposit" data-r="' + r.receipt + '">Deposit received</button> '; if (g.verify) h += '<button class="btn2 pri" data-a="verify" data-r="' + r.receipt + '">Verify</button> '; if (g.confirm) h += '<button class="btn2 ok" data-a="confirm" data-r="' + r.receipt + '">Confirm</button> '; if (g.reject) h += '<button class="btn2 bad" data-a="reject" data-r="' + r.receipt + '">Reject</button>'; return h; } }], rr);
      $('#cx').onclick = function () { csv('Collections', [{ k: 'receipt', l: 'Receipt' }, { k: 'date', l: 'Date' }, { k: 'leadId', l: 'Lead ID' }, { k: 'type', l: 'Type' }, { k: 'amount', l: 'Amount' }, { k: 'mode', l: 'Mode' }, { k: 'ref', l: 'Reference' }, { k: 'collector', l: 'Collected by' }, { k: 'stage', l: 'Stage' }], rr); };
    };
    c.innerHTML = '<div class="row"><select id="cs" style="max-width:220px">' + opts(S, '', 'All stages') + '</select><button class="btn2" id="cx">Export CSV</button><span class="mut">Flow: Collected \u2192 Deposit received \u2192 Verified \u2192 Final confirmation. Only confirmed money appears in balances and reports.</span></div><div id="ct"></div>';
    $('#cs').onchange = draw; draw();
    c.onclick = async function (e) {
      var b = e.target.closest('button[data-a]'); if (!b) return; var a = b.dataset.a, body = { id: b.dataset.r, stage: a };
      if (a === 'deposit') { var ref = prompt('Bank / deposit reference (slip no., TrxID):'); if (!ref) return; body.ref = ref; } if (a === 'reject') { var n = prompt('Reason for rejecting:'); if (n === null) return; body.note = n; }
      b.disabled = true; try { await api('col_stage', body); go('col'); } catch (x) { alert(x.message); b.disabled = false; }
    };
  }
  async function vColForm(c, a) {
    var d = await api('bookings'), L = ME.lists, ok = d.rows.filter(function (r) { return r._auth === 'Authorized'; });
    c.innerHTML = '<form class="card" id="cf" style="max-width:760px"><h3>New collection</h3><div class="err" id="cfe" hidden></div><div class="g2"><label>Lead ID<select name="leadId" required>' + opts(ok.map(function (r) { return [r.leadId, r.leadId + (r.name ? ' \u2013 ' + r.name : '') + ' (due ' + tk(r.due) + ')']; }), (a && a.leadId) || '', '\u2014 select \u2014') + '</select></label><label>Date<input type="date" name="date" value="' + ME.today + '" max="' + ME.today + '" required></label><label>Payment type<select name="type" required>' + opts(L.types, '', '\u2014 select \u2014') + '</select></label><label>Instalment no.<input name="instNo"></label><label>Amount (Tk)<input type="number" name="amount" min="1" step="any" required></label><label>Payment mode<select name="mode" required>' + opts(L.modes, '', '\u2014 select \u2014') + '</select></label><label>Reference (cheque / TrxID)<input name="ref"></label></div><label>Remarks<input name="remarks"></label><p class="mut">Only authorised bookings can receive collections. The receipt starts as \u201cCollected\u201d and moves through deposit, verification and final confirmation.</p><p><button class="btn2 pri">Save collection</button></p></form>';
    var f = $('#cf'); f.onsubmit = async function (e) { e.preventDefault(); var o = {}; [].forEach.call(f.elements, function (el) { if (el.name) o[el.name] = el.value; }); var b = f.querySelector('button'); b.disabled = true; try { var r = await api('col_new', { f: o }); go('col'); setTimeout(function () { var m = document.createElement('div'); m.className = 'okm'; m.textContent = 'Receipt ' + r.receipt + ' saved. Next step: deposit.'; $('#ldc').prepend(m); }, 400); } catch (x) { var er = $('#cfe'); er.textContent = x.message; er.hidden = false; er.scrollIntoView({ block: 'center' }); b.disabled = false; } };
  }
  /* ---------- reports ---------- */
  function yearSel(y) { var n = new Date().getFullYear(); return '<select id="yr" style="max-width:120px">' + opts([n - 1, n, n + 1, n + 2], y) + '</select>'; }
  async function vMonthly(c, a) {
    var y = (a && a.year) || '', d = await api('report', { name: 'monthly', year: y }), R = d.rows, s = function (k) { return R.reduce(function (t, r) { return t + r[k]; }, 0); };
    var cols = [{ l: 'SL', f: function (r) { return R.indexOf(r) + 1; } }, { l: 'Month', f: function (r) { return mlab(r.month); } }, { k: 'leads', l: 'New Lead IDs', r: 1 }, { l: 'Booking value', r: 1, f: function (r) { return tk(r.value); } }, { l: 'Collected \u2013 Booking', r: 1, f: function (r) { return tk(r.cBook); } }, { l: 'Collected \u2013 Instalment', r: 1, f: function (r) { return tk(r.cInst); } }, { l: 'Collected \u2013 Others', r: 1, f: function (r) { return tk(r.cOther); } }, { l: 'Total collected', r: 1, f: function (r) { return '<b>' + tk(r.cTotal) + '</b>'; } }, { l: 'Tentative collection', r: 1, f: function (r) { return tk(r.tent); } }, { l: 'Outstanding at month end', r: 1, f: function (r) { return tk(r.outstanding); } }];
    c.innerHTML = '<div class="row">' + yearSel(d.year) + '<button class="btn2" id="mx">Export CSV</button></div>' + tbl(cols, R, { foot: ['', 'Total', s('leads'), tk(s('value')), tk(s('cBook')), tk(s('cInst')), tk(s('cOther')), tk(s('cTotal')), tk(s('tent')), ''] }) + '<p class="mut">Others = final payments and other receipts. Tentative collection = booking money and instalments scheduled to fall due in that month. Outstanding = booking value to month end minus confirmed collections to month end.</p>';
    $('#yr').onchange = function () { go('mon', { year: $('#yr').value }); }; $('#mx').onclick = function () { csv('Monthly_Summary_' + d.year, cols.map(function (x, i) { return { l: x.l, csv: function (r) { return [R.indexOf(r) + 1, r.month, r.leads, r.value, r.cBook, r.cInst, r.cOther, r.cTotal, r.tent, r.outstanding][i]; } }; }), R); };
    $('#yr').value = d.year;
  }
  async function vTarget(c, a) {
    var y = (a && a.year) || '', d = await api('report', { name: 'target', year: y });
    c.innerHTML = '<div class="row">' + yearSel(d.year) + '</div><div class="card"><h3>Quarterly lot target</h3>' + tbl([{ k: 'q', l: 'Quarter' }, { l: 'Target (lots)', r: 1, f: function (r) { return r.target; } }, { l: 'Booked (lots)', r: 1, f: function (r) { return r.booked; } }, { l: 'Achieved', r: 1, f: function (r) { return pc(r.pct); } }, { l: 'Gap (lots)', r: 1, f: function (r) { return r.gap; } }, { l: 'Booking value', r: 1, f: function (r) { return tk(r.value); } }, { l: 'Collected', r: 1, f: function (r) { return tk(r.collected); } }], d.quarters) + '</div><div class="card"><h3>Staff-wise</h3>' + tbl([{ k: 'name', l: 'Sales executive' }, { l: 'Leads', r: 1, f: function (r) { return r.leads; } }, { l: 'Lots', r: 1, f: function (r) { return r.lots; } }, { l: 'Booking value', r: 1, f: function (r) { return tk(r.value); } }, { l: 'Collected', r: 1, f: function (r) { return tk(r.collected); } }, { l: 'Target (lots)', r: 1, f: function (r) { return r.target || '\u2014'; } }, { l: 'Achieved', r: 1, f: function (r) { return pc(r.pct); } }], d.staff) + '</div><div class="card"><h3>Team-wise (team leader)</h3>' + tbl([{ k: 'name', l: 'Team leader' }, { l: 'Leads', r: 1, f: function (r) { return r.leads; } }, { l: 'Lots', r: 1, f: function (r) { return r.lots; } }, { l: 'Booking value', r: 1, f: function (r) { return tk(r.value); } }, { l: 'Collected', r: 1, f: function (r) { return tk(r.collected); } }], d.teams) + '</div>';
    $('#yr').onchange = function () { go('tg', { year: $('#yr').value }); }; $('#yr').value = d.year;
  }
  async function vTent(c, a) {
    var m = (a && a.month) || '', d = await api('report', { name: 'tentative', month: m });
    c.innerHTML = '<p class="mut">Money expected to fall due in each of the next 12 months from live bookings with a balance (booking money not yet collected plus remaining instalments). Click a month for the lead-wise list.</p>' + tbl([{ l: 'Month', f: function (r) { return mlab(r.month); } }, { l: 'Booking money', r: 1, f: function (r) { return tk(r.booking); } }, { l: 'Instalments', r: 1, f: function (r) { return tk(r.instalment); } }, { l: 'Total tentative', r: 1, f: function (r) { return '<b>' + tk(r.total) + '</b>'; } }], d.months, { click: 1, foot: ['Total', tk(d.months.reduce(function (t, r) { return t + r.booking; }, 0)), tk(d.months.reduce(function (t, r) { return t + r.instalment; }, 0)), tk(d.months.reduce(function (t, r) { return t + r.total; }, 0))] });
    [].forEach.call(c.querySelectorAll('tr.cl'), function (tr) { tr.onclick = function () { go('te', { month: d.months[+tr.dataset.i].month }); }; });
    if (m) c.insertAdjacentHTML('beforeend', '<div class="card" style="margin-top:14px"><h3>' + mlab(m) + ' \u2013 lead-wise</h3>' + tbl([{ k: 'leadId', l: 'Lead ID' }].concat(d.lines.some(function (l) { return l.name; }) ? [{ k: 'name', l: 'Customer' }] : [], [{ k: 'exec', l: 'Sales executive' }, { k: 'kind', l: 'Type' }, { l: 'Amount', r: 1, f: function (r) { return tk(r.amount); } }, { l: 'Lead balance due', r: 1, f: function (r) { return tk(r.due); } }]), d.lines) + '</div>');
  }
  async function vOut(c) {
    var d = await api('report', { name: 'outstanding' }), want = ['leadId', 'name', 'contact', 'exec', 'total', 'cTotal', 'due', 'overdue', 'next', 'status'], cs = colsFor().filter(function (x) { return want.includes(x.k); });
    c.innerHTML = '<div class="kp"><div><span>Total outstanding</span><b>' + tk(d.total) + '</b></div><div><span>Overdue</span><b>' + tk(d.overdue) + '</b></div><div><span>Leads with balance</span><b>' + d.rows.length + '</b></div></div><div class="row"><button class="btn2" id="ox">Export CSV</button><span class="mut">Most overdue first. Use this list to follow up collections.</span></div>' + tbl(cs, d.rows);
    $('#ox').onclick = function () { csv('Outstanding', cs, d.rows); };
  }
  /* ---------- admin: access control ---------- */
  var REPN = { summary: 'Dashboard / Summary', monthly: 'Monthly Summary', target: 'Sales vs Target', tentative: 'Tentative Collection', outstanding: 'Outstanding / Due', collections: 'Collection analysis' };
  var ACT = [['entry', 'Enter new bookings'], ['edit', 'Edit customer details of own leads'], ['authorize', 'Authorise bookings (as supervisor)'], ['collect', 'Record collections'], ['deposit', 'Receive deposit'], ['verify', 'Verify deposit'], ['confirm', 'Final confirmation'], ['manage', 'Manage allotment, refund, status, executive']];
  async function vAccess(c) {
    var d = await api('cfg_get'), P = d.cfg.perms, rl = { md: 'MD', supervisor: 'Supervisor', team: 'Team member' };
    c.innerHTML = '<p class="mut">The Admin decides, person by person, who can open the Lead Database, what they can do, which reports they can see and which columns they can see. Supervisors can never be given customer name, phone, address or other personal details. The Managing Director sees everything automatically.</p>' + tbl([{ k: 'name', l: 'Staff' }, { k: 'des', l: 'Designation' }, { l: 'Portal role', f: function (s) { return rl[s.role] || s.role; } }, { l: 'Lead access', f: function (s) { var p = P[s.id]; return s.role === 'md' ? '<span class="bg g">Full view (MD)</span>' : p && p.enabled ? '<span class="bg g">' + esc({ staff: 'Staff', supervisor: 'Supervisor', md: 'MD' }[p.lvl || (s.role === 'supervisor' ? 'supervisor' : 'staff')]) + '</span>' : '<span class="bg">No access</span>'; } }, { l: '', f: function (s) { return '<button class="btn2" data-u="' + s.id + '">Set permissions</button>'; } }], d.staff);
    c.onclick = function (e) { var b = e.target.closest('button[data-u]'); if (b) permForm(d, b.dataset.u); };
  }
  function permForm(d, uid) {
    var s = d.staff.find(function (x) { return x.id === uid; }), p = d.cfg.perms[uid] || {}, lvl = p.lvl || (s.role === 'md' ? 'md' : s.role === 'supervisor' ? 'supervisor' : 'staff'), cols = p.cols || (lvl === 'supervisor' ? d.supcols : d.cols.map(function (c) { return c[0]; })), rep = Object.assign({ summary: true, outstanding: true, tentative: true, collections: true }, lvl === 'md' ? { monthly: true, target: true } : {}, p.reports || {});
    modal('<h3>' + esc(s.name) + '</h3><form id="pf2"><label class="ck"><input type="checkbox" name="enabled"' + ((p.enabled || s.role === 'md') ? ' checked' : '') + '>Can open the Lead Database</label><label>Data level<select name="lvl"><option value="staff"' + (lvl === 'staff' ? ' selected' : '') + '>Staff \u2013 sees only own leads, full customer details; lead disappears when fully paid</option><option value="supervisor"' + (lvl === 'supervisor' ? ' selected' : '') + '>Supervisor \u2013 sees only leads he/she authorised; money and Lead ID only, no customer identity</option><option value="md"' + (lvl === 'md' ? ' selected' : '') + '>Managing Director \u2013 sees everything</option></select></label>' +
      '<h3 style="margin-top:12px">Can do</h3><div class="g2">' + ACT.map(function (a) { return '<label class="ck"><input type="checkbox" name="' + a[0] + '"' + (p[a[0]] ? ' checked' : '') + '>' + a[1] + '</label>'; }).join('') + '</div>' +
      '<h3 style="margin-top:12px">Supervisors who can authorise this person\u2019s bookings</h3><div class="g2">' + d.staff.filter(function (x) { return x.id !== uid; }).map(function (x) { return '<label class="ck"><input type="checkbox" name="sup_' + x.id + '"' + (((p.sups && p.sups.length ? p.sups : (s.sup ? [s.sup] : [])).includes(x.id)) ? ' checked' : '') + '>' + esc(x.name) + '</label>'; }).join('') + '</div><p class="mut">If none is ticked, the supervisor set in the staff list is used.</p>' +
      '<h3 style="margin-top:12px">Reports he/she can open</h3><div class="g2">' + d.reports.map(function (r) { return '<label class="ck"><input type="checkbox" name="rep_' + r + '"' + (rep[r] ? ' checked' : '') + '>' + REPN[r] + '</label>'; }).join('') + '</div>' +
      '<h3 style="margin-top:12px">Columns he/she can see (bookings and reports)</h3><div class="g2">' + d.cols.map(function (c) { var pii = lvl === 'supervisor' && !d.supcols.includes(c[0]); return '<label class="ck"><input type="checkbox" name="col_' + c[0] + '"' + (cols.includes(c[0]) && !pii ? ' checked' : '') + (pii ? ' disabled' : '') + '>' + esc(c[1]) + (pii ? ' (never for supervisors)' : '') + '</label>'; }).join('') + '</div><div class="err" id="pfe" hidden></div><p class="row" style="margin-top:14px"><button class="btn2 pri">Save permissions</button><button type="button" class="btn2" id="pfc">Cancel</button></p></form>');
    $('#pfc').onclick = function () { modal(''); };
    $('#pf2').onsubmit = async function (e) {
      e.preventDefault(); var f = e.target, g = function (n) { return f.elements[n] && f.elements[n].checked; }, o = { enabled: g('enabled'), lvl: f.elements.lvl.value, sups: d.staff.filter(function (x) { return g('sup_' + x.id); }).map(function (x) { return x.id; }), reports: {}, cols: d.cols.map(function (c) { return c[0]; }).filter(function (k) { return g('col_' + k); }) };
      ACT.forEach(function (a) { o[a[0]] = g(a[0]); }); d.reports.forEach(function (r) { o.reports[r] = g('rep_' + r); });
      try { await api('perm_set', { uid: uid, perm: o }); modal(''); go('acc'); } catch (x) { $('#pfe').textContent = x.message; $('#pfe').hidden = false; }
    };
  }
  /* ---------- admin: setup ---------- */
  async function vSetup(c) {
    var d = await api('cfg_get'), g = d.cfg, ln = function (a) { return a.join('\n'); };
    c.innerHTML = '<form class="card" id="sf2" style="max-width:1000px"><h3>Share and payment terms</h3><div class="g2"><label>Face value per share (Tk)<input type="number" name="faceValue" step="any" value="' + g.faceValue + '"></label><label>Shares per lot<input type="number" name="sharesPerLot" value="' + g.sharesPerLot + '"></label><label>Booking money per lot (Tk)<input type="number" name="bookingPerLot" value="' + g.bookingPerLot + '"></label><label>Standard instalments (No.)<input type="number" name="instalments" value="' + g.instalments + '"></label><label>Price revision date<input type="date" name="revDate" value="' + g.revDate + '"></label><label>Price increase on revision (0.5 = 50%)<input type="number" name="revPct" step="any" value="' + g.revPct + '"></label></div>' +
      '<h3 style="margin-top:14px">Refund terms</h3><div class="g2"><label>Minimum deduction (Tk)<input type="number" name="rmin" value="' + g.refund.min + '"></label><label>Deduction % of deposit (0.1 = 10%)<input type="number" name="rpct" step="any" value="' + g.refund.pct + '"></label><label>Maximum deduction (Tk)<input type="number" name="rmax" value="' + g.refund.max + '"></label><label>Refund processing days<input type="number" name="rdays" value="' + g.refund.days + '"></label></div>' +
      '<h3 style="margin-top:14px">Packages (one per line: name | shares)</h3><textarea name="packages" rows="6">' + esc(g.packages.map(function (p) { return p[0] + ' | ' + p[1]; }).join('\n')) + '</textarea>' +
      '<h3 style="margin-top:14px">Quarterly targets (one per line: label | lots | from | to)</h3><textarea name="targets" rows="5">' + esc(g.targets.map(function (t) { return [t.q, t.lots, t.from, t.to].join(' | '); }).join('\n')) + '</textarea>' +
      '<div class="g2"><label>Team leaders (one per line)<textarea name="teamLeaders" rows="4">' + esc(ln(g.teamLeaders)) + '</textarea></label><label>Lead sources<textarea name="sources" rows="4">' + esc(ln(g.sources)) + '</textarea></label><label>Payment modes<textarea name="modes" rows="4">' + esc(ln(g.modes)) + '</textarea></label><label>Allotment statuses<textarea name="allotStatuses" rows="4">' + esc(ln(g.allotStatuses)) + '</textarea></label></div>' +
      '<h3 style="margin-top:14px">Annual lot target per sales executive</h3><div class="g2">' + d.staff.map(function (s) { return '<label>' + esc(s.name) + '<input type="number" name="st_' + s.id + '" min="0" step="any" value="' + (g.staffTargets[s.id] || '') + '"></label>'; }).join('') + '</div>' +
      '<label class="ck" style="margin-top:14px"><input type="checkbox" name="strict"' + (g.strict ? ' checked' : '') + '>Strict separation of duties: the person who verifies cannot be the collector or depositor, the person who confirms cannot be any of those, and nobody can authorise their own booking. Leave this off while one person must do every step.</label><div class="err" id="sfe" hidden></div><p><button class="btn2 pri">Save setup</button></p></form>';
    $('#sf2').onsubmit = async function (e) {
      e.preventDefault(); var f = e.target, v = function (n) { return f.elements[n].value; }, lines = function (n) { return v(n).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
      var o = { faceValue: v('faceValue'), sharesPerLot: v('sharesPerLot'), bookingPerLot: v('bookingPerLot'), instalments: v('instalments'), revDate: v('revDate'), revPct: v('revPct'), refund: { min: v('rmin'), pct: v('rpct'), max: v('rmax'), days: v('rdays') }, strict: f.elements.strict.checked, staffTargets: {} };
      o.packages = lines('packages').map(function (l) { var p = l.split('|'); return [p[0].trim(), +String(p[1] || '').replace(/[, ]/g, '')]; }); o.targets = lines('targets').map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); return { q: p[0], lots: +p[1], from: p[2], to: p[3] }; });
      ['teamLeaders', 'sources', 'modes', 'allotStatuses'].forEach(function (k) { o[k] = lines(k); }); d.staff.forEach(function (s) { var t = +f.elements['st_' + s.id].value; if (t > 0) o.staffTargets[s.id] = t; });
      try { await api('cfg_set', { cfg: o }); ME = null; MEKEY = null; await window.leadProbe(sessionStorage.getItem('ob_me')); var m = document.createElement('div'); m.className = 'okm'; m.textContent = 'Setup saved.'; $('#ldc').prepend(m); window.scrollTo(0, 0); $('#ld').scrollTo(0, 0); } catch (x) { $('#sfe').textContent = x.message; $('#sfe').hidden = false; }
    };
  }
})();
