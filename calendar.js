/* Obelisk Calendar tab: the Admin can change it, everyone else can only view it. Storage and rules are on the server: api/cal.js and api/_cal.js. */
(function () {
  let D = null, who = '', got = 0, y = 0, m = 0, bad = '', busy = false;
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const BM = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'], bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const iso = (Y, M, d) => new Date(Date.UTC(Y, M, d)).toISOString().slice(0, 10), wd = k => new Date(k + 'T00:00:00Z').getUTCDay();
  const long = k => WN[wd(k)] + ', ' + +k.slice(8) + ' ' + MN[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4);
  const hm = x => ((Math.floor(x / 60) % 12) || 12) + ':' + String(x % 60).padStart(2, '0') + (x < 720 ? ' AM' : ' PM');
  // Bangla date, official Bangladesh calendar: the year starts on 14 April.
  function bangla(k) {
    const Y = +k.slice(0, 4), s = k >= Y + '-04-14' ? Y : Y - 1, leap = new Date(Date.UTC(s + 1, 2, 0)).getUTCDate() === 29;
    let n = Math.round((Date.parse(k) - Date.parse(s + '-04-14')) / 864e5), i = 0; const L = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
    while (n >= L[i]) n -= L[i++]; return { d: n + 1, m: i, y: s - 593 };
  }
  const css = `.ocal{--gv:#d32f2f;--gw:#e07b00;--wk:#2f80ed;--ow:#7b3fc4}.ocal .ohd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.ocal .ohd h3{margin:0;min-width:230px;text-align:center;font-size:1.45em!important}.ocal .ohd h3 small{display:block;font-size:.6em;font-weight:600;color:var(--mut)}
.ocal .onv,.ocal .oa{font:inherit;font-weight:700;border:1px solid var(--bd);background:var(--card);color:var(--fg);border-radius:10px;padding:8px 14px;cursor:pointer}.ocal .oa.y{background:#1b8a5a;border-color:#1b8a5a;color:#fff}.ocal .oa.n{background:#5b6b80;border-color:#5b6b80;color:#fff}.ocal .oa:disabled,.ocal .onv:disabled{opacity:.5}
.ogr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.ogr>i{font-style:normal;font-weight:800;text-align:center;padding:6px 0;color:var(--mut);font-size:.86em}.ogr>i.w{color:var(--wk)}
.ogr .od1{font:inherit;text-align:left;min-height:104px;border:1px solid var(--bd);background:var(--card);color:var(--fg);border-radius:12px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;overflow:hidden;position:relative}.ogr button.od1{cursor:pointer}.ogr button.od1:hover{box-shadow:0 0 0 2px var(--g2,#2f80ed)}
.od1 .n{display:flex;justify-content:space-between;align-items:baseline;width:100%}.od1 .n b{font-size:1.3em;line-height:1}.od1 .n span{font-size:.72em;opacity:.75}.od1 em{font-style:normal;font-size:.78em;line-height:1.25;font-weight:700;overflow-wrap:anywhere}
.od1.week{background:#2f80ed2b!important;border-color:#2f80ed80!important}.od1.gov{background:var(--gv)!important;border-color:var(--gv)!important;color:#fff!important}.od1.own{background:var(--ow)!important;border-color:var(--ow)!important;color:#fff!important}.od1 .gw{color:#a85600;border-left:3px solid var(--gw);padding-left:5px}.od1.wait{border:2px dashed var(--gw)!important}.od1 .gd{color:var(--mut);text-decoration:line-through;font-weight:600}html[data-theme=dark] .od1 .gw{color:#ffb257}
.od1.tdy .n b{background:#0b3d91;color:#fff;border-radius:8px;padding:3px 7px;outline:2px solid #fff8}
.olg{display:flex;flex-wrap:wrap;gap:8px 18px;margin:12px 0 0;font-size:.88em}.olg span{display:inline-flex;gap:7px;align-items:center}.olg u{width:18px;height:18px;border-radius:5px;display:inline-block;text-decoration:none}
.ost{display:inline-block;border-radius:20px;padding:3px 12px;font-weight:700;font-size:.85em;white-space:nowrap}.ost.a{background:#d6f5e6;color:#0f6b43}.ost.w{background:#fff0c2;color:#7a5600}.ost.d{background:#e3e8ef;color:#42536a}.ost.r{background:#fde0dc;color:#a52a1d}.ost.o{background:#eadcfb;color:#5a2a9c}
.ocal .ott th,.ocal .ott td{white-space:normal}.ocal td.wr{white-space:normal;min-width:190px}.ocal tr.ps td{opacity:.6}#dlg .odb{display:grid;gap:9px;margin:12px 0}#dlg .odb button{font:inherit;font-weight:700;border-radius:10px;border:1px solid var(--bd);padding:11px 14px;cursor:pointer;background:var(--card);color:var(--fg);text-align:left}
@media(max-width:700px){.ogr{gap:3px}.od1 .wkl{display:none}.ogr .od1{min-height:66px;padding:5px;border-radius:8px}.od1 .n span{display:none}.od1 em:not(.wkl){font-size:9.5px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ocal .ohd h3{min-width:150px;flex:1}.ocal .card,.ocal.card{padding:12px}.ogr>i{font-size:.72em}}`;
  async function api(b) {
    const r = await fetch('/api/cal', { method: 'POST', headers: { 'Content-Type': 'application/json', ...hrH() }, body: JSON.stringify(b) }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Server error ' + r.status); D = j; who = me; got = Date.now(); if (!y) { y = +j.today.slice(0, 4); m = +j.today.slice(5, 7) - 1; }
  }
  const redraw = () => { if (view === 'cal') render(true); };
  async function act(b, e) { // e: where to show an error inside the open dialog
    if (busy) return; busy = true; bad = '';
    try { await api(b); const d = $('#dlg'); if (e && d.open) d.close(); } catch (x) { if (e) { e.textContent = x.message; e.hidden = false; } else bad = x.message; }
    busy = false; redraw();
  }
  // Same order of decisions as dayInfo() on the server.
  function info(k) {
    const o = D.days[k] || {}, g = D.gov[k] || null, wk = wd(k) === D.weekly;
    const kind = o.day === 'work' ? 'work' : o.day === 'off' ? 'own' : g && o.gov === 'allow' ? 'gov' : wk ? 'week' : 'work';
    return { o, g, wk, kind, wait: !!g && !o.gov && !o.day, name: g ? g.map(x => x[0]).join(' / ') : '', bn: g ? g.map(x => x[1]).join(' / ') : '', moon: !!g && g.some(x => x[3]) };
  }
  window.calView = function () {
    if (!role()) return ''; const ad = role() === 'admin';
    if (who !== me) D = null;
    if (!D) return bad ? `<div class="err">${esc(bad)}</div><p><button class="btn" id="ocr">Try again</button></p>` : '<p class="mut">Loading the calendar…</p>';
    const first = iso(y, m, 1), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), a = bangla(first), z = bangla(iso(y, m, n)), H = D.hours;
    let cells = '<span></span>'.repeat(wd(first));
    for (let i = 1; i <= n; i++) {
      const k = iso(y, m, i), f = info(k), b = bangla(k), t = [];
      if (f.kind === 'own') t.push(`<em>${esc(f.o.name || 'Holiday')}</em>`);
      if (f.kind === 'gov') t.push(`<em>${esc(f.name)}${f.moon ? ' ☾' : ''}</em>`);
      else if (f.g) t.push(f.wait ? `<em class="gw">${esc(f.name)}${f.moon ? ' ☾' : ''}</em>` : f.kind === 'own' ? '' : `<em class="gd">${esc(f.name)}</em>`);
      if (f.kind === 'week') t.push('<em class="wkl">Weekly holiday</em>');
      if (f.o.day === 'work') t.push('<em>Office open</em>');
      cells += `<${ad ? 'button type="button"' : 'div'} class="od1 ${f.kind} ${f.wait ? 'wait' : ''} ${k === D.today ? 'tdy' : ''}" ${ad ? `data-od="${k}"` : 'role="img"'} aria-label="${esc(long(k) + (f.kind === 'work' ? '' : ', holiday') + (f.name ? ', ' + f.name : ''))}"><span class="n"><b>${i}</b><span>${bn(b.d)} ${BM[b.m]}</span></span>${t.join('')}</${ad ? 'button' : 'div'}>`;
    }
    const gl = Object.keys(D.gov).filter(k => +k.slice(0, 4) === y).sort(), wait = gl.filter(k => info(k).wait), own = Object.keys(D.days).filter(k => +k.slice(0, 4) === y && D.days[k].day).sort();
    const st = f => f.o.day === 'work' ? '<span class="ost d">Office open</span>' : f.o.day === 'off' ? '<span class="ost o">Obelisk holiday</span>' : f.o.gov === 'allow' ? '<span class="ost a">Allowed</span>' : f.o.gov === 'deny' ? '<span class="ost d">Not allowed</span>' : '<span class="ost w">Not decided</span>';
    const hol = Object.keys(D.days).filter(k => +k.slice(0, 4) === y && ['gov', 'own'].includes(info(k).kind)).sort();
    const list = ad ? '' : `<div class="card"><h3>Obelisk holidays ${y}</h3><p class="mut">Every Tuesday is the weekly holiday. Other holidays appear here after the Admin confirms them.</p>${hol.length ? `<div class="tw"><table><tr><th>Date</th><th>Holiday</th><th>Type</th></tr>${hol.map(k => { const f = info(k), g = f.kind === 'gov'; return `<tr class="${k < D.today ? 'ps' : ''}"><td>${+k.slice(8)} ${MN[+k.slice(5, 7) - 1].slice(0, 3)}, ${WN[wd(k)].slice(0, 3)}</td><td class="wr"><b>${esc(g ? f.name : f.o.name || 'Holiday')}${g && f.moon ? ' ☾' : ''}</b>${g ? `<br><small class="mut">${esc(f.bn)}</small>` : ''}</td><td><span class="ost ${g ? 'r' : 'o'}">${g ? 'Government' : 'Obelisk'}</span></td></tr>`; }).join('')}</table></div>` : '<p><b>No holiday has been confirmed yet.</b></p>'}</div>`;
    return `<style>${css}</style><div class="ocal">${bad ? `<div class="err">${esc(bad)}</div>` : ''}
<div class="card"><div class="ohd"><button type="button" class="onv" data-on="-1" aria-label="Previous month">‹</button><h3>${MN[m]} ${y}<small>${BM[a.m]}${a.y !== z.y ? ' ' + bn(a.y) : ''}${a.m !== z.m ? ' – ' + BM[z.m] : ''} ${bn(z.y)}</small></h3><button type="button" class="onv" data-on="1" aria-label="Next month">›</button><button type="button" class="onv" data-on="0">Today</button><span style="flex:1"></span>${ad ? '<button type="button" class="btn" id="odec">+ Declare a holiday</button>' : ''}</div>
<div class="ogr">${WN.map((w, i) => `<i class="${i === D.weekly ? 'w' : ''}">${w.slice(0, 3)}</i>`).join('')}${cells}</div>
<div class="olg"><span><u style="background:var(--gv)"></u>Government holiday${ad ? ', allowed' : ''}</span>${ad ? '<span><u style="border:2px dashed var(--gw)"></u>Government holiday, not decided (office open)</span>' : ''}<span><u style="background:var(--ow)"></u>Declared by Obelisk</span><span><u style="background:#2f80ed2b;border:1px solid #2f80ed80"></u>Weekly holiday (Tuesday)</span><span>☾ Depends on the moon; the date may change</span></div>
${ad ? '<p class="mut" style="margin-bottom:0">Click any day to change it. Staff can view this calendar but see only confirmed holidays.</p>' : ''}</div>
${ad ? `<div class="card" style="margin-top:14px"><h3>Government holidays ${y}</h3>${gl.length ? `<p class="mut">Obelisk takes a government holiday only when you allow it here. Until then the office stays open on that day.</p>${wait.length ? `<p><button type="button" class="oa y" id="oall">Allow all ${wait.length} undecided</button></p>` : ''}<div class="tw"><table><tr><th>Date</th><th>Holiday</th><th>Type</th><th>Obelisk</th><th></th></tr>${gl.map(k => { const f = info(k); return `<tr class="${k < D.today ? 'ps' : ''}"><td><a href="#" class="tl" data-og="${k}">${+k.slice(8)} ${MN[+k.slice(5, 7) - 1].slice(0, 3)}, ${WN[wd(k)].slice(0, 3)}</a>${f.wk ? ' <small class="mut">(weekly holiday)</small>' : ''}</td><td class="wr"><b>${esc(f.name)}${f.moon ? ' ☾' : ''}</b><br><small class="mut">${esc(f.bn)}</small></td><td>${f.g.some(x => x[2] === 'G') ? 'General' : 'Executive order'}</td><td>${st(f)}</td><td><button type="button" class="oa y" data-ogv="allow" data-k="${k}"${f.o.gov === 'allow' && !f.o.day ? ' disabled' : ''}>Allow</button> <button type="button" class="oa n" data-ogv="deny" data-k="${k}"${f.o.gov === 'deny' && !f.o.day ? ' disabled' : ''}>Not allow</button></td></tr>`; }).join('')}</table></div>` : `<p class="mut">The government holiday list for ${y} is not in the system. You can still declare holidays yourself.</p>`}</div>` : ''}
<div class="grid" style="margin-top:14px">${ad ? `<div class="card"><h3>Days set by Admin in ${y}</h3>${own.length ? own.map(k => `<p style="margin:6px 0"><a href="#" class="tl" data-og="${k}">${long(k)}</a>: ${D.days[k].day === 'work' ? 'Office open' : esc(D.days[k].name || 'Holiday')}</p>`).join('') : '<p class="mut">None yet. Use “Declare a holiday” or click a day.</p>'}</div>` : list}
<div class="card"><h3>Office time</h3><div class="tw"><table class="ott"><tr><th></th><th>Normal day</th><th>Friday</th></tr><tr><td>Office hours</td><td>${hm(H.normal.start)} – ${hm(H.normal.end)}</td><td>${hm(H.friday.start)} – ${hm(H.friday.end)}</td></tr><tr><td>Late count starts</td><td>From ${hm(H.normal.grace + 1)}</td><td>After ${hm(H.friday.grace)}</td></tr><tr><td>Late, but IN by ${hm(H.normal.cut)}</td><td>Work the late minutes after ${hm(H.normal.end)}</td><td>Work the late minutes after ${hm(H.friday.end)}</td></tr><tr><td>IN after ${hm(H.normal.cut)}</td><td><b>Supervisor approval required</b></td><td><b>Supervisor approval required</b></td></tr></table></div><p class="mut">Late minutes are counted from ${hm(H.normal.start)} (Friday ${hm(H.friday.start)}). Example: IN at 9:50 AM is 20 minutes late, so stay until 6:50 PM. If the minutes are not worked, or an arrival after ${hm(H.normal.cut)} is not approved, the day counts as late.</p></div></div></div>`;
  };
  function dayDlg(k) {
    const f = info(k), d = $('#dlg'), b = bangla(k), set = f.o.day || f.o.gov; d.classList.remove('wide');
    const now = { work: 'Office open', gov: 'Government holiday (allowed)', own: 'Holiday: ' + (f.o.name || ''), week: 'Weekly holiday' }[f.kind];
    d.innerHTML = `<h3>${long(k)}</h3><p class="mut" style="margin-top:-8px">${bn(b.d)} ${BM[b.m]} ${bn(b.y)}</p><p>Now: <b>${esc(now)}</b></p>${f.g ? `<p>Government list: <b>${esc(f.name)}</b><br><span class="mut">${esc(f.bn)}${f.moon ? ' ☾ The date may change with the moon.' : ''}</span></p>` : ''}<div class="err" id="ode" hidden></div>
<div class="odb">${f.g ? '<button type="button" data-o="allow">✔ Allow this government holiday</button><button type="button" data-o="deny">✖ Do not allow it</button>' : ''}${f.kind !== 'work' ? '<button type="button" data-o="work">Make it a working day (office open)</button>' : ''}<button type="button" data-o="off">Declare as Obelisk holiday…</button>${set ? '<button type="button" data-o="clear">Clear my setting for this day</button>' : ''}</div><p><button class="btn" id="cx">Close</button></p>`;
    d.showModal(); $('#cx').onclick = () => d.close();
    d.querySelectorAll('[data-o]').forEach(x => x.onclick = async () => {
      const v = x.dataset.o, e = $('#ode'); if (v === 'off') { d.close(); return decDlg(k); }
      if (v === 'allow' || v === 'deny') return act({ op: 'gov', dates: [k], v }, e);
      if (v === 'clear') return act(f.g ? { op: 'gov', dates: [k], v: '' } : { op: 'day', date: k, v: '' }, e);
      act({ op: 'day', date: k, v }, e);
    });
  }
  function decDlg(k) {
    const d = $('#dlg'), f = info(k); d.classList.remove('wide');
    d.innerHTML = `<form id="odf"><h3>Declare a holiday</h3><p class="mut">The whole office is off on these days, and no late is counted.</p><div class="err" id="ode" hidden></div><label>Name of the holiday<input name="n" maxlength="120" required value="${esc(f.o.day === 'off' ? f.o.name || '' : f.name)}"></label><div class="row2"><label>First day<input type="date" name="a" required value="${k}"></label><label>Last day<input type="date" name="b" required value="${k}"></label></div><p><button class="btn">Declare holiday</button> <button type="button" class="btn" id="cx" style="background:var(--bd);color:var(--fg)">Cancel</button></p></form>`;
    d.showModal(); $('#cx').onclick = () => d.close();
    $('#odf [name=a]').onchange = e => { const b = $('#odf [name=b]'); if (b.value < e.target.value) b.value = e.target.value; };
    $('#odf').onsubmit = e => { e.preventDefault(); const q = new FormData(e.target); act({ op: 'day', date: q.get('a'), to: q.get('b'), v: 'off', name: q.get('n') }, $('#ode')); };
  }
  window.calWire = function () {
    if (!D) { const r = $('#ocr'); if (r) r.onclick = () => { bad = ''; redraw(); }; else if (!busy) act({ op: 'get' }); return; }
    if (Date.now() - got > 60000 && !busy) { got = Date.now(); act({ op: 'get' }); } // pick up the Admin's latest changes
    const on = (s, f) => document.querySelectorAll('#pv ' + s).forEach(x => x.onclick = e => { e.preventDefault(); f(x); });
    on('[data-on]', x => { const v = +x.dataset.on; if (!v) { y = +D.today.slice(0, 4); m = +D.today.slice(5, 7) - 1; } else { m += v; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } } redraw(); });
    on('[data-od]', x => dayDlg(x.dataset.od)); on('[data-og]', x => dayDlg(x.dataset.og));
    on('[data-ogv]', x => act({ op: 'gov', dates: [x.dataset.k], v: x.dataset.ogv }));
    on('#oall', () => { const L = Object.keys(D.gov).filter(k => +k.slice(0, 4) === y && info(k).wait); if (confirm('Allow all ' + L.length + ' undecided government holidays of ' + y + '?')) act({ op: 'gov', dates: L, v: 'allow' }); });
    on('#odec', () => { const p = y + '-' + String(m + 1).padStart(2, '0'); decDlg(D.today.slice(0, 7) === p ? D.today : p + '-01'); });
  };
})();
