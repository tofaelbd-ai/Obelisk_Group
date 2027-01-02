/* Attendance & Movement (client). Time, rules and visibility are all decided by /api/att on the server. */
(function () {
  var AT, BODY, CT, clk = null, off = 0, ST = null, tab = 'my';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var TZ = { timeZone: 'Asia/Dhaka' };
  var tm = function (ms) { return new Date(ms).toLocaleTimeString('en-GB', Object.assign({ hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }, TZ)).toUpperCase(); };
  var dt = function (d) { var x = new Date(d + 'T00:00:00Z'); return x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', weekday: 'short', timeZone: 'UTC' }); };
  var dur = function (m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  var hmm = function (m) { return ((Math.floor(m / 60) % 12) || 12) + ':' + String(m % 60).padStart(2, '0') + (Math.floor(m / 60) % 24 < 12 ? ' AM' : ' PM'); };
  var BAD = ['late', 'early', 'noout'];
  /* Office-time status; the rules themselves are in api/_cal.js */
  function tmBadge(t) {
    if (!t) return '<span class="mut">\u2014</span>'; var b = function (c, x) { return '<span class="bg ' + c + '">' + x + '</span>'; };
    if (t.state === 'off') return b('n', 'Holiday duty');
    if (t.state === 'on') return b('grn', 'On time');
    if (t.state === 'made') return b('grn', t.late + ' min late \u00b7 made up');
    if (t.state === 'await') return b('n', t.late ? 'Stay until ' + hmm(t.need) : 'In time so far');
    if (t.why === 'after') return t.state === 'waived' ? b('grn', t.late + ' min late \u2014 Approved') : b('red', 'LATE \u00b7 ' + t.late + ' min \u2014 ' + (t.kept ? 'Rejected' : 'Approval pending'));
    if (t.state === 'waived') return b('g', (t.was === 'late' ? 'Late' : t.was === 'early' ? 'Early leave' : 'No OUT') + ' \u2014 Removed');
    if (t.state === 'early') return b('y', 'Left early \u00b7 ' + hmm(t.left));
    if (t.state === 'noout') return b('y', 'No OUT recorded');
    return b('red', 'LATE \u00b7 ' + t.late + ' min');
  }
  function tmText(t) {
    if (!t) return ''; var L = t.late + ' min late';
    if (t.state === 'off') return 'This was a holiday (' + t.name + '), so late rules do not apply.';
    if (t.state === 'on') return 'In time, and stayed until the end of office hours.';
    if (t.state === 'made') return L + ', made up by staying until ' + hmm(t.need) + '. Not counted as late.';
    if (t.state === 'await') return t.late ? L + '. Stay in the office until ' + hmm(t.need) + ', otherwise the day is counted as LATE.' : 'In time. Office closes at ' + hmm(t.need) + '.';
    if (t.why === 'after') return L + '. Arrived after 10:30 AM. ' + (t.state === 'waived' ? 'Approved by ' + t.by + (t.note ? ': ' + t.note : '') + '. Not counted as late.' : t.kept ? 'Rejected by ' + t.by + (t.note ? ': ' + t.note : '') + '. Counted as LATE.' : 'Supervisor approval is required; the day is counted as LATE until it is approved.');
    var w = t.why === 'noout' ? (t.late ? L + ', and no OUT was recorded.' : 'In time, but no OUT was recorded.') : t.late ? L + '. Had to stay until ' + hmm(t.need) + ' but left at ' + hmm(t.left) + '.' : 'Left at ' + hmm(t.left) + ', before ' + hmm(t.need) + '.';
    if (t.state === 'waived') return w + ' Removed by ' + t.by + (t.note ? ': ' + t.note : '') + '.';
    return w + (t.kept ? ' Reviewed by ' + t.by + ': the record stays.' : '');
  }
  function tmBanner(t) { if (!t || t.state === 'on' || t.state === 'off') return ''; return '<div class="ban ' + (t.state === 'late' ? 'red' : t.state === 'made' || t.state === 'waived' ? 'grn' : 'inf') + '">' + esc(tmText(t)) + '</div>'; }
  function officeLine(o) { return o.off ? '<span class="bg n">Holiday today: ' + esc(o.name) + '</span>' : 'Office today: <b>' + hmm(o.start) + ' \u2013 ' + hmm(o.end) + '</b>' + (o.name ? ' \u00b7 ' + esc(o.name) : ''); }
  function summary(rows, team) {
    var P = {}; rows.forEach(function (r) { var p = P[r.id] || (P[r.id] = { n: r.name, d: 0, late: 0, made: 0, early: 0, waived: 0 }); if (!r.tm || r.tm.state === 'off') return; p.d++; var k = r.tm.state === 'noout' ? 'early' : r.tm.state; if (k in p) p[k]++; });
    var L = Object.keys(P).map(function (k) { return P[k]; }); if (!L.length) return '';
    return '<div class="tw" style="margin-bottom:12px"><table><thead><tr>' + (team ? '<th>Employee</th>' : '') + '<th>Days</th><th>Late count</th><th>Late, made up</th><th>Early leave / no OUT</th><th>Approved / removed</th></tr></thead><tbody>' + L.map(function (p) { return '<tr>' + (team ? '<td>' + esc(p.n) + '</td>' : '') + '<td>' + p.d + '</td><td>' + (p.late ? '<span class="bg red">' + p.late + '</span>' : '0') + '</td><td>' + p.made + '</td><td>' + p.early + '</td><td>' + p.waived + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  var KIND = { end: 'Leaving office', official: 'Official movement / travel', personal: 'Personal' };
  function hdr() { var h = { 'Content-Type': 'application/json' }; try { if (sessionStorage.getItem('ob_me') === 'admin') h['x-admin'] = encodeURIComponent(sessionStorage.getItem('ob_admin') || ''); else h['x-staff'] = sessionStorage.getItem('ob_stok') || ''; } catch (e) { } return h; }
  async function api(op, x) {
    var r = await fetch('/api/att', { method: 'POST', headers: hdr(), body: JSON.stringify(Object.assign({ op: op }, x || {})) }), j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.error || 'Server error ' + r.status); if (j.now) off = j.now - Date.now(); return j;
  }
  function loc(p) {
    if (!p) return '\u2014'; var t = p.addr ? p.addr.split(',').slice(0, 3).join(',') : p.lat.toFixed(5) + ', ' + p.lng.toFixed(5);
    return '<a href="https://www.google.com/maps?q=' + p.lat + ',' + p.lng + '" target="_blank" rel="noopener" title="' + esc(p.addr || '') + '">\ud83d\udccd ' + esc(t) + '</a>';
  }
  function getPos() {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) return no(new Error('This device or browser cannot share its location.'));
      navigator.geolocation.getCurrentPosition(function (p) { ok(p.coords); }, function (e) {
        no(new Error(e.code === 1 ? 'Location is switched off for this site. Please turn on Location (GPS) on your device, allow it for this website, then press the button again.' : e.code === 3 ? 'Your location took too long to read. Please make sure GPS is on and try again.' : 'Your location could not be read. Please turn on Location on your device and try again.'));
      }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    });
  }
  function shell() {
    if (AT) return;
    var s = document.createElement('style');
    s.textContent = '#at{position:fixed;inset:0;z-index:900;background:var(--bg,#f3f8ff);color:var(--fg,#0b2a52);overflow:auto;display:none;font-size:15px}#at.on{display:block}' +
      '#at .top{position:sticky;top:0;z-index:5;background:linear-gradient(135deg,#0b3d91,#1f6fd1);color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}#at .top h2{margin:0;font-size:1.15em;letter-spacing:.5px;color:#fff!important}#at .top .btn2{color:#0b3d91;background:#fff}' +
      '#at .btn2{font:inherit;border:1px solid var(--bd,#c3dbf7);background:var(--card,#fff);color:inherit;border-radius:10px;padding:7px 13px;cursor:pointer;font-weight:600}#at .btn2.on{background:#0b3d91;color:#fff;border-color:#0b3d91}#at .btn2[disabled]{opacity:.55}' +
      '#at .body{padding:14px 16px 10px;max-width:1300px;margin:0 auto}#at .card{background:var(--card,#fff);border:1px solid var(--bd,#c3dbf7);border-radius:14px;padding:16px;margin:0 0 14px}#at h3{margin:0 0 10px;color:var(--g,#0b3d91)}' +
      '#at .ahero{display:flex;gap:20px;align-items:center;flex-wrap:wrap}#at .big{font:inherit;font-weight:800;font-size:1.25em;letter-spacing:.6px;border:0;border-radius:16px;padding:20px 38px;color:#fff;cursor:pointer;box-shadow:0 6px 18px #0003}#at .big.in{background:#1b8a5a}#at .big.out{background:#c0392b}#at .big[disabled]{opacity:.55;cursor:wait}' +
      '#at .clock{font-size:1.7em;font-weight:800;color:var(--g,#0b3d91);font-variant-numeric:tabular-nums}#at b{color:inherit}#at .mut{opacity:.72;font-size:.9em}#at .bg{display:inline-block;border-radius:20px;padding:3px 12px;font-size:.85em;font-weight:700}#at .bg.g{background:#d6f5e6;color:#0f6b43}#at .bg.r{background:#fde0dc;color:#a52a1d}#at .bg.y{background:#fff0c2;color:#7a5600}#at .bg.n{background:#e6f2ff;color:#0b3d91}' +
      '#at tr.red td{background:#fde0dc66}#at tr.grn td{background:#d6f5e655}#at .bg.red{background:#c0392b;color:#fff}#at .bg.grn{background:#1b8a5a;color:#fff}#at .ban{border-radius:10px;padding:9px 13px;margin:10px 0;font-weight:600}#at .ban.red{background:#fde0dc;color:#a52a1d;border:1px solid #c0392b}#at .ban.grn{background:#d6f5e6;color:#0f6b43;border:1px solid #1b8a5a}#at .ban.inf{background:#e6f2ff;color:#0b3d91;border:1px solid #1f6fd1}#at .err{background:#fde0dc;color:#a52a1d;border-radius:10px;padding:10px 13px;margin:10px 0;font-weight:600}#at .okm{background:#d6f5e6;color:#0f6b43;border-radius:10px;padding:10px 13px;margin:10px 0;font-weight:600}' +
      '#at .atl{list-style:none;margin:10px 0 0;padding:0}#at .atl li{display:flex;gap:12px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--bd,#c3dbf7);flex-wrap:wrap}#at .atl .atg{min-width:48px;text-align:center}' +
      '#at .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}#at input,#at select,#at textarea{font:inherit;box-sizing:border-box;padding:8px 10px;border:1px solid var(--bd,#c3dbf7);border-radius:8px;background:var(--card,#fff);color:inherit}#at textarea{width:100%}#at label{font-weight:600;font-size:.9em;display:block;margin-top:10px}#at label select,#at label textarea{margin-top:3px;width:100%}' +
      '#at .tw{overflow:auto;border:1px solid var(--bd,#c3dbf7);border-radius:12px;background:var(--card,#fff)}#at table{border-collapse:collapse;width:100%;font-size:.9em}#at th{position:sticky;top:0;background:#0b3d91;color:#fff;text-align:left;padding:8px 10px;white-space:nowrap}#at td{padding:7px 10px;border-bottom:1px solid var(--bd,#c3dbf7);vertical-align:top}#at tr.cl{cursor:pointer}#at tr.cl:hover td{background:#e6f2ff66}#at td.nw{white-space:nowrap}' +
      '#at .pw{margin:10px auto 0;padding:6px 12px 22px;text-align:center;font-size:.8rem;opacity:.75}' +
      '#atm{position:fixed;inset:0;z-index:950;background:#0008;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 12px}#atm.on{display:flex}#atm>div{background:var(--card,#fff);color:var(--fg,#0b2a52);border-radius:16px;padding:18px;max-width:640px;width:100%;box-shadow:0 20px 60px #0007}';
    document.head.appendChild(s);
    AT = document.createElement('div'); AT.id = 'at';
    AT.innerHTML = '<div class="top"><h2>ATTENDANCE / MOVEMENT</h2><span style="flex:1"></span><button class="btn2" id="atx">Close</button></div><div class="body" id="atb"></div><div class="pw">Powered By : <b>@ Md Tofael Hossain</b> | +880 1754-808001 | +880 1790-514235<br><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">Addresses \u00a9 OpenStreetMap contributors</a></div>';
    document.body.appendChild(AT); BODY = $('#atb'); CT = document.createElement('div'); CT.id = 'atm'; AT.appendChild(CT);
    CT.onclick = function (e) { if (e.target === CT) modal(''); };
    $('#atx').onclick = function () { AT.classList.remove('on'); document.body.style.overflow = ''; clearInterval(clk); };
  }
  function modal(h) { CT.innerHTML = h ? '<div>' + h + '</div>' : ''; CT.classList.toggle('on', !!h); }
  window.openAtt = async function () {
    shell(); AT.classList.add('on'); document.body.style.overflow = 'hidden'; tab = 'my';
    BODY.innerHTML = '<p class="mut">Loading\u2026</p>';
    try { await refresh(); } catch (e) { BODY.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
  };
  async function refresh(msg) {
    ST = await api('state'); draw(msg);
    clearInterval(clk); clk = setInterval(function () { var e = $('#atclk'); if (e) e.textContent = tm(Date.now() + off); }, 1000);
  }
  function draw(msg) {
    var s = ST, st = s.status, badge = st === 'in' ? '<span class="bg g">In office</span>' : st === 'out' ? '<span class="bg r">Out of office</span>' : '<span class="bg n">Not yet in today</span>';
    var h = '<div class="card"><div class="ahero"><div><div class="mut">' + esc(s.me.name) + ' \u00b7 ' + esc(s.me.des) + ' \u00b7 ID ' + esc(s.me.sid) + '</div><div class="clock" id="atclk">' + tm(Date.now() + off) + '</div><div class="mut">' + dt(s.date) + ' \u00b7 server time (Bangladesh)</div><div class="mut" style="margin-top:3px">' + officeLine(s.office) + '</div><div style="margin-top:6px">' + badge + '</div></div>' +
      '<button class="big ' + (s.next === 'IN' ? 'in' : 'out') + '" id="atbtn">' + (s.next === 'IN' ? (st === 'none' ? 'ATTENDANCE IN' : 'BACK IN OFFICE (IN)') : (s.ins === 1 && s.outs === 0 ? 'OUT / MOVEMENT' : 'OUT / MOVEMENT')) + '</button></div>' +
      '<div id="atmsg">' + (msg ? '<div class="okm">' + esc(msg) + '</div>' : '') + '</div><p class="mut">Each press records the server time and your current location. Punches today (IN + OUT): ' + s.count + '/' + s.max + '.</p>' + tmBanner(s.tm) + dayBanner(s.day) +
      '<h3 style="margin-top:14px">Today\u2019s punches</h3>' + (s.punches.length ? '<ul class="atl">' + s.punches.map(function (p, i) { return '<li><span class="atg"><span class="bg ' + (p.type === 'IN' ? 'g' : 'r') + '">' + p.type + '</span></span><div><b>' + tm(p.t) + '</b> <span class="mut">' + punchRole(s.punches, i) + '</span><br>' + loc(p) + (p.type === 'OUT' ? '<br><span class="mut">' + KIND[p.kind || 'end'] + (p.reason ? ' \u2014 ' + esc(p.reason) : '') + '</span>' : '') + '</div></li>'; }).join('') + '</ul>' : '<p class="mut">No punch yet today.</p>') + '</div>';
    h += '<div class="row"><button class="btn2 ' + (tab === 'my' ? 'on' : '') + '" data-tab="my">My records</button>' + (s.canTeam ? '<button class="btn2 ' + (tab === 'team' ? 'on' : '') + '" data-tab="team">Team records</button><button class="btn2 ' + (tab === 'appr' ? 'on' : '') + '" data-tab="appr">Approvals <span id="atpc"></span></button>' : '') + '</div><div id="atrec"></div>';
    BODY.innerHTML = h; $('#atbtn').onclick = press; BODY.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; draw(); }; }); records();
  }
  function hm(m) { return Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; }
  function dayBadge(d) {
    if (!d || d.state === 'open') return '<span class="mut">\u2014</span>';
    if (d.state === 'off') return '<span class="bg n">Holiday' + (d.mins ? ' \u00b7 ' + hm(d.mins) : '') + '</span>';
    if (d.state === 'full') return '<span class="bg grn">Full day \u00b7 ' + hm(d.mins) + '</span>';
    var t = d.missing ? 'No OUT recorded' : 'Short \u00b7 ' + hm(d.mins);
    if (d.state === 'approved') return '<span class="bg grn">' + t + ' \u2014 Approved</span>';
    if (d.state === 'rejected') return '<span class="bg red">' + t + ' \u2014 Rejected</span>';
    return '<span class="bg red">' + t + ' \u2014 Approval pending</span>';
  }
  function dayBanner(d) {
    if (!d || ['open', 'full', 'off'].indexOf(d.state) >= 0) return '';
    if (d.state === 'approved') return '<div class="ban grn">Today is marked GREEN: ' + hm(d.mins) + ' was approved by ' + esc(d.by) + '.</div>';
    return '<div class="ban red">' + (d.state === 'rejected' ? 'This day was rejected by ' + esc(d.by) + (d.note ? ' \u2014 ' + esc(d.note) : '') + '.' : 'Office time is below 8 hours (' + hm(d.mins) + '). The day is marked RED until your supervisor approves it.') + '</div>';
  }
  function mvBadge(r) { var a = r.total, p = r.pending, x = r.rejected; return '<span class="bg ' + (a ? 'grn' : 'n') + '">' + a + ' approved</span>' + (p ? ' <span class="bg red">' + p + ' pending</span>' : '') + (x ? ' <span class="bg y">' + x + ' rejected</span>' : ''); }
  function punchRole(ps, i) { var p = ps[i]; if (p.type === 'IN') return i === 0 ? '\u2014 Attendance IN' : '\u2014 Movement return'; return i === ps.length - 1 ? '\u2014 Last OUT so far' : '\u2014 Movement OUT'; }
  function now() { return Math.floor(((Date.now() + off + 216e5) % 864e5) / 6e4); }
  async function press() {
    var s = ST, m = $('#atmsg'), b = $('#atbtn');
    var go = async function (extra) {
      b.disabled = true; m.innerHTML = '<p class="mut">Reading your location\u2026</p>';
      try { var c = await getPos(); var r = await api('punch', Object.assign({ lat: c.latitude, lng: c.longitude, acc: c.accuracy, expect: s.punches.length }, extra || {})); modal(''); await refresh(r.punch.type === 'IN' ? 'Attendance IN recorded at ' + tm(r.punch.t) + '.' : 'OUT recorded at ' + tm(r.punch.t) + '.'); }
      catch (e) { b.disabled = false; m.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
    };
    if (s.next === 'IN') return go();
    modal('<h3>Going out</h3><p class="mut">Please tell us why you are leaving the office. Leave the reason empty if you are leaving for the day.</p>' + (s.tm && s.tm.state === 'await' && now() < s.tm.need ? '<div class="ban inf">' + (s.tm.late ? 'You came ' + s.tm.late + ' min late today. If you leave for the day before ' + hmm(s.tm.need) + ', it is counted as LATE.' : 'Office closes at ' + hmm(s.tm.need) + '. Leaving for the day before that is recorded as an early leave.') + '</div>' : '') + '<label>Type<select id="atk"><option value="end">Leaving office / end of day</option><option value="official">Official movement / travel (reason required)</option><option value="personal">Personal</option></select></label><label>Reason<textarea id="atr" rows="3" placeholder="Where are you going and why? (optional unless official movement)"></textarea></label><div class="err" id="ate" hidden></div><p class="row" style="margin-top:14px"><button class="btn2 on" id="atok">Record OUT</button><button class="btn2" id="atno">Cancel</button></p>');
    $('#atno').onclick = function () { modal(''); };
    $('#atok').onclick = function () { var k = $('#atk').value, r = $('#atr').value.trim(); if (k === 'official' && r.length < 3) { $('#ate').textContent = 'Please write the reason for an official movement or travel.'; $('#ate').hidden = false; return; } $('#atok').disabled = true; go({ kind: k, reason: r }); };
  }
  /* ---------- records ---------- */
  async function approvals() {
    var box = $('#atrec'); box.innerHTML = '<div class="card"><h3>Waiting for your approval</h3><div id="atres"><p class="mut">Loading\u2026</p></div></div>';
    try {
      var D = await api('pending'), res = $('#atres'), n = D.rows.reduce(function (t, r) { return t + r.movesPending + (r.dayPending ? 1 : 0) + (r.latePending ? 1 : 0); }, 0);
      var pc = $('#atpc'); if (pc) pc.innerHTML = n ? '<span class="bg red">' + n + '</span>' : '';
      res.innerHTML = D.rows.length ? '<div class="tw"><table><thead><tr><th>Date</th><th>Staff ID</th><th>Employee</th><th>Designation</th><th>Office time</th><th>Day check</th><th>Movements to approve</th></tr></thead><tbody>' + D.rows.map(function (r, i) { return '<tr class="cl red" data-i="' + i + '"><td class="nw">' + dt(r.date) + '</td><td>' + esc(r.sid) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.des) + '</td><td>' + tmBadge(r.tm) + '</td><td>' + dayBadge(r.day) + '</td><td>' + (r.movesPending ? '<span class="bg red">' + r.movesPending + ' pending</span>' : '\u2014') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="mut">Click a row to review the details, then Approve or Reject. An arrival after 10:30 AM needs your approval. Other late records stay counted unless you remove them; press \u201cKeep\u201d to clear one from this list.</p>' : '<p class="okm">Nothing is waiting for your approval.</p>';
      res.querySelectorAll('tr.cl').forEach(function (tr) { tr.onclick = function () { var r = D.rows[+tr.dataset.i]; r.canApprove = true; r.pending = r.movesPending; r.rejected = 0; r.total = r.moves.filter(function (m) { return m.status === 'Approved'; }).length; detail(r, approvals); }; });
    } catch (e) { $('#atres').innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
  }
  async function records() {
    if (tab === 'appr') return approvals();
    var box = $('#atrec'), today = ST.date, d30 = new Date(Date.parse(today) - 30 * 864e5).toISOString().slice(0, 10), team = tab === 'team', people = [];
    var f = '<div class="card"><h3>' + (team ? 'Team attendance & movement' : 'My attendance history') + '</h3><div class="row"><label style="margin:0">From <input type="date" id="atf" value="' + d30 + '"></label><label style="margin:0">To <input type="date" id="att2" value="' + today + '"></label>' + (team ? '<label style="margin:0">Employee <select id="atw"><option value="all">All visible</option></select></label>' : '') + '<button class="btn2 on" id="atgo" style="margin-top:20px">Show</button><button class="btn2" id="atcsv" style="margin-top:20px">Export CSV</button></div><div id="atres"><p class="mut">Loading\u2026</p></div></div>';
    box.innerHTML = f; var D = null;
    var run = async function () {
      var res = $('#atres'); res.innerHTML = '<p class="mut">Loading\u2026</p>';
      try {
        D = await api('records', { from: $('#atf').value, to: $('#att2').value, who: team ? $('#atw').value : 'me' });
        if (team && !people.length) { people = D.people.filter(function (p) { return p.id !== (ST.me.id); }); $('#atw').innerHTML = '<option value="all">All visible</option>' + D.people.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join(''); }
        res.innerHTML = summary(D.rows, team) + '<div class="tw"><table><thead><tr><th>Date</th><th>Staff ID</th><th>Employee</th><th>Designation</th><th>First IN</th><th>Last OUT</th><th>Office time</th><th>Day check</th><th>Movements</th></tr></thead><tbody>' + (D.rows.map(function (r, i) {
          return '<tr class="cl ' + (r.day.state === 'pending' || r.day.state === 'rejected' || (r.tm && r.tm.state === 'late') ? 'red' : r.day.state === 'approved' || r.day.state === 'full' ? 'grn' : '') + '" data-i="' + i + '"><td class="nw">' + dt(r.date) + '</td><td>' + esc(r.sid) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.des) + '</td><td>' + (r.first ? '<b>' + tm(r.first.t) + '</b><br>' + loc(r.first) : '\u2014') + '</td><td>' + (r.lastOut ? '<b>' + tm(r.lastOut.t) + '</b><br>' + loc(r.lastOut) : (r.status === 'in' ? '<span class="bg g">In office</span>' : '\u2014')) + '</td><td class="nw">' + tmBadge(r.tm) + '</td><td>' + dayBadge(r.day) + '</td><td class="nw">' + mvBadge(r) + '</td></tr>';
        }).join('') || '<tr><td colspan="9" class="mut">No records in this period.</td></tr>') + '</tbody></table></div><p class="mut">' + D.rows.length + ' day record(s). Click a row to see every IN/OUT with time, location and reason.</p>';
        res.querySelectorAll('tr.cl').forEach(function (tr) { tr.onclick = function () { detail(D.rows[+tr.dataset.i], run); }; });
      } catch (e) { res.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
    };
    $('#atgo').onclick = run; $('#atcsv').onclick = function () { if (D) csv(D.rows); }; run();
  }
  function detail(r, after) {
    var h = '<h3>' + esc(r.name) + ' \u00b7 ' + dt(r.date) + '</h3><p class="mut">ID ' + esc(r.sid) + ' \u00b7 ' + esc(r.des) + '</p><p><b>Attendance IN:</b> ' + (r.first ? tm(r.first.t) + '<br>' + loc(r.first) : '\u2014') + '</p><p><b>Attendance OUT:</b> ' + (r.lastOut ? tm(r.lastOut.t) + '<br>' + loc(r.lastOut) : (r.status === 'in' ? 'Still in office' : '\u2014')) + '</p>' + (r.tm ? '<p><b>Office time:</b> ' + tmBadge(r.tm) + '<br><span class="mut">' + esc(tmText(r.tm)) + '</span></p>' : '') + (r.canApprove && r.tm && r.tm.why === 'after' ? '<p class="row">' + (r.tm.state === 'waived' ? '' : '<button class="btn2 on" data-ap="late" data-w="1" data-d="Approved">Approve late arrival</button>') + (r.tm.kept ? '' : '<button class="btn2" data-ap="late" data-w="1" data-d="Rejected">Reject</button>') + '</p>' : r.canApprove && r.tm && BAD.indexOf(r.tm.state) >= 0 ? '<p class="row"><button class="btn2 on" data-ap="late" data-d="Approved">Remove ' + (r.tm.state === 'late' ? 'from late count' : 'this record') + '</button>' + (r.tm.kept ? '' : '<button class="btn2" data-ap="late" data-d="Rejected">Keep</button>') + '</p>' : '') + (r.canApprove && r.tm && r.tm.why !== 'after' && r.tm.state === 'waived' ? '<p class="row"><button class="btn2" data-ap="late" data-d="Rejected">Count it again</button></p>' : '') + dayBanner(r.day) + (r.canApprove && ['full', 'open', 'off'].indexOf(r.day.state) < 0 ? '<p class="row"><button class="btn2 on" data-ap="day" data-d="Approved">Approve this day</button><button class="btn2" data-ap="day" data-d="Rejected">Reject</button></p>' : '') + '<h3>Movement records (' + r.total + ' approved' + (r.pending ? ', ' + r.pending + ' pending' : '') + ')</h3>';
    h += r.moves.length ? '<ul class="atl">' + r.moves.map(function (m, i) { return '<li><span class="atg"><span class="bg ' + (m.status === 'Approved' ? 'grn' : m.status === 'Rejected' ? 'y' : 'red') + '">#' + (i + 1) + '</span></span><div><b>OUT ' + tm(m.out.t) + '</b> \u2192 <b>IN ' + tm(m.in.t) + '</b> <span class="mut">(' + dur(m.mins) + ')</span><br>' + KIND[m.out.kind || 'end'] + (m.out.reason ? ' \u2014 ' + esc(m.out.reason) : '') + '<br>OUT: ' + loc(m.out) + '<br>IN: ' + loc(m.in) + '<br><b>' + (m.status === 'Approved' ? 'Approved by ' + esc(m.by) : m.status === 'Rejected' ? 'Rejected by ' + esc(m.by) + (m.note ? ' \u2014 ' + esc(m.note) : '') : 'Waiting for approval') + '</b>' + (r.canApprove && m.status !== 'Approved' ? '<br><button class="btn2 on" data-ap="move" data-o="' + m.out.t + '" data-d="Approved">Approve</button> ' + (m.status === 'Rejected' ? '' : '<button class="btn2" data-ap="move" data-o="' + m.out.t + '" data-d="Rejected">Reject</button>') : '') + '</div></li>'; }).join('') + '</ul>' : '<p class="mut">No movement records.</p>';
    if (r.lastOut && r.lastOut.reason) h += '<p class="mut">Last OUT note: ' + esc(r.lastOut.reason) + '</p>';
    modal(h + '<div class="err" id="atae" hidden></div><p style="margin-top:14px"><button class="btn2" id="atz">Close</button></p>'); $('#atz').onclick = function () { modal(''); };
    CT.querySelectorAll('[data-ap]').forEach(function (b) {
      b.onclick = async function () {
        var note = ''; if (b.dataset.ap === 'late' && !b.dataset.w) { if (b.dataset.d === 'Approved') { note = prompt('Reason for removing it:'); if (!note) return; } } else if (b.dataset.d === 'Rejected') { note = prompt('Reason for rejecting:'); if (!note) return; }
        b.disabled = true;
        try { await api('approve', { uid: r.id, date: r.date, kind: b.dataset.ap, outT: b.dataset.o, decision: b.dataset.d, note: note }); modal(''); if (after) await after(); else await refresh(); }
        catch (e) { b.disabled = false; $('#atae').textContent = e.message; $('#atae').hidden = false; }
      };
    });
  }
  function csv(rows) {
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }, L = function (p) { return p ? (p.addr ? p.addr + ' ' : '') + '(' + p.lat + ', ' + p.lng + ')' : ''; };
    var head = ['Date', 'Staff ID', 'Employee Name', 'Designation', 'First IN Time', 'First IN Location', 'Last OUT Time', 'Last OUT Location', 'Office Time', 'Late Minutes', 'Office Time Details', 'Approved Movement Records', 'Pending Movements', 'Day Check', 'Movement Details'];
    var lines = [head.map(q).join(',')].concat(rows.map(function (r) { return [r.date, r.sid, r.name, r.des, r.first ? tm(r.first.t) : '', L(r.first), r.lastOut ? tm(r.lastOut.t) : '', L(r.lastOut), r.tm ? r.tm.why === 'after' ? (r.tm.state === 'waived' ? 'Late arrival approved' : r.tm.kept ? 'LATE - rejected' : 'LATE - approval pending') : { on: 'On time', made: 'Late made up', late: 'LATE', early: 'Early leave', noout: 'No OUT', waived: 'Removed', off: 'Holiday duty', await: 'In progress' }[r.tm.state] : '', r.tm ? r.tm.late : '', tmText(r.tm), r.total, r.pending, r.day.state === 'full' ? 'Full day' : r.day.state === 'open' ? '' : r.day.state === 'off' ? 'Holiday duty' : 'Short ' + hm(r.day.mins) + ' - ' + r.day.state, r.moves.map(function (m, i) { return '[' + m.status + '] #' + (i + 1) + ' OUT ' + tm(m.out.t) + ' ' + L(m.out) + (m.out.reason ? ' [' + m.out.reason + ']' : '') + ' -> IN ' + tm(m.in.t) + ' ' + L(m.in); }).join(' | ')].map(q).join(','); }), ['', q('Powered By : @ Md Tofael Hossain | +880 1754-808001 | +880 1790-514235')]);
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'Attendance_Movement.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
})();
