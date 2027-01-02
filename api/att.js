// Attendance & Movement API. Time always comes from this server (never from the user's device).
const A = require('./_auth.js'), C = require('./_cal.js'), redis = A.redis, J = JSON.parse;
const MAXP = 10, MINMINS = 8 * 60;
const dhaka = ms => new Date(ms + 6 * 3600e3).toISOString().slice(0, 10);
async function loadStaff() {
  const a = await redis('HGETALL', 'ob'), st = {};
  for (let i = 0; i < a.length; i += 2) if (a[i].startsWith('staff/')) st[a[i].slice(6)] = J(a[i + 1]);
  for (let i = 0; i < a.length; i += 2) if (a[i].startsWith('prof/')) { const id = a[i].slice(5), p = J(a[i + 1]); if (st[id]) Object.assign(st[id], { name: p.name || st[id].name }); }
  return st;
}
const person = (st, id) => id === 'admin' ? { id, sid: 'ADMIN', name: 'Admin', des: 'Admin', role: 'admin' } : { id, sid: st[id].sid || id, name: st[id].name || id, des: st[id].des || '', role: st[id].role };
// Who may see whom: staff -> self; supervisor -> self + everyone below; MD -> everyone but Admin; Admin -> everyone.
function visible(uid, admin, st) {
  const ids = Object.keys(st);
  if (admin) return ['admin', ...ids];
  const me = st[uid]; if (!me) return [];
  if (me.role === 'md') return ids;
  if (me.role === 'supervisor') { const out = new Set([uid]); let grow = true; while (grow) { grow = false; for (const i of ids) if (!out.has(i) && out.has(st[i].sup)) { out.add(i); grow = true; } } return [...out]; }
  return [uid];
}
// Approvers of an employee: every supervisor above them in the reporting line, the MD, and the Admin. Nobody approves their own record (except the Admin).
function chain(id, st) { const out = []; let c = st[id] && st[id].sup, n = 0; while (c && c !== 'admin' && st[c] && n++ < 12) { out.push(c); c = st[c].sup; } return out; }
function canApprove(viewer, admin, target, st) {
  if (admin) return true; if (target === 'admin' || !st[viewer]) return false; if (viewer === target) return false;
  return st[viewer].role === 'md' || chain(target, st).includes(viewer);
}
// First IN = attendance IN, last OUT = attendance OUT, every OUT that is followed by an IN = one movement record.
function digest(punches, ap, date, today, now, ov) {
  ap = ap || {};
  const ps = punches || [], first = ps.find(p => p.type === 'IN') || null, lastP = ps[ps.length - 1] || null;
  const lastOut = lastP && lastP.type === 'OUT' ? lastP : null, moves = [];
  for (let i = 0; i < ps.length - 1; i++) if (ps[i].type === 'OUT' && ps[i + 1].type === 'IN') { const a = ap['m' + ps[i].t]; moves.push({ out: ps[i], in: ps[i + 1], mins: Math.round((ps[i + 1].t - ps[i].t) / 60000), status: a ? a.status : 'Pending', by: a ? a.by : '', at: a ? a.at : 0, note: a ? a.note || '' : '' }); }
  const status = !lastP ? 'none' : lastP.type === 'IN' ? 'in' : 'out';
  // Day check: first IN to final OUT must be at least 8 hours, otherwise the day is RED until a supervisor approves it (then GREEN).
  let day = { state: 'open', mins: 0 };
  if (first) {
    const missing = status === 'in' && date && today && date < today;
    if (lastOut || missing) {
      const mins = lastOut ? Math.round((lastOut.t - first.t) / 60000) : 0, a = ap.day && (ap.day.lastT === (lastOut ? lastOut.t : 0)) ? ap.day : null;
      day = { mins, missing: !!missing };
      if (!missing && mins >= MINMINS) day.state = 'full';
      else day.state = a ? (a.status === 'Approved' ? 'approved' : 'rejected') : 'pending', Object.assign(day, a ? { by: a.by, at: a.at, note: a.note || '' } : {});
    }
  }
  const tm = C.timing(first, lastOut, date, today, now || Date.now(), ov, ap);
  if (tm && tm.state === 'off') day = { state: 'off', mins: first && lastOut ? Math.round((lastOut.t - first.t) / 60000) : 0 }; // work on a holiday: the 8-hour check does not apply
  const cnt = k => moves.filter(m => m.status === k).length;
  return { first, lastOut, moves, total: cnt('Approved'), pending: cnt('Pending'), rejected: cnt('Rejected'), day, tm, status, punches: ps.length };
}
async function geocode(lat, lng) {
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 2500);
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lng}`, { signal: c.signal, headers: { 'User-Agent': 'ObeliskGroupPortal/1.0', 'Accept-Language': 'en' } });
    clearTimeout(t); if (!r.ok) return ''; const j = await r.json(); return String(j.display_name || '').slice(0, 160);
  } catch (e) { return ''; }
}
module.exports = async (req, res) => {
  const out = (c, o) => { res.statusCode = c; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  try {
    if (!A.ok()) return out(500, { error: 'Storage is not connected in Vercel yet.' });
    if (req.method !== 'POST') return out(405, { error: 'POST only' });
    const b = typeof req.body === 'string' ? J(req.body) : req.body || {};
    const admin = A.isAdmin(req), uid = admin ? 'admin' : A.check(req.headers['x-staff'] || '');
    if (!uid) return out(401, { error: 'Please sign in again.' });
    const st = await loadStaff(); if (!admin && !st[uid]) return out(403, { error: 'Your account was not found.' });
    const now = Date.now(), today = dhaka(now), key = d => 'att/' + uid + '/' + d;
    const rd = async k => { const v = await redis('HGET', 'att', k); return v ? J(v) : { punches: [] }; };
    const ov = await C.load();
    if (b.op === 'state') {
      const r = await rd(key(today)), d = digest(r.punches, r.ap, today, today, now, ov), ps = r.punches;
      const dayInfo = d.day, di = C.dayInfo(today, ov);
      return out(200, { now, date: today, punches: ps, next: d.status === 'in' ? 'OUT' : 'IN', status: d.status, ins: ps.filter(p => p.type === 'IN').length, outs: ps.filter(p => p.type === 'OUT').length, count: ps.length, max: MAXP, day: dayInfo, tm: d.tm, office: { off: di.off, name: di.name, ...C.hours(today) }, me: person(st, uid), canTeam: admin || st[uid].role !== 'team' });
    }
    if (b.op === 'punch') {
      const lat = +b.lat, lng = +b.lng;
      if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (b.lat === '' || b.lat == null)) return out(400, { error: 'Your location could not be read. Please turn on Location on your device, allow it for this site and try again.' });
      const r = await rd(key(today)), ps = r.punches, d = digest(ps, r.ap, today, today), want = d.status === 'in' ? 'OUT' : 'IN';
      if (b.expect != null && +b.expect !== ps.length) return out(409, { error: 'Your record changed on another device. Please check the latest status and try again.' });
      if (ps.length >= MAXP) return out(400, { error: `You have reached the daily limit of ${MAXP} punches (IN + OUT).` });
      const p = { type: want, t: now, lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, acc: Math.round(+b.acc || 0) };
      if (want === 'OUT') {
        const kind = ['end', 'official', 'personal'].includes(b.kind) ? b.kind : 'end', reason = String(b.reason || '').trim().slice(0, 300);
        if (kind === 'official' && reason.length < 3) return out(400, { error: 'Please write the reason for an official movement or travel.' });
        p.kind = kind; if (reason) p.reason = reason;
      }
      p.addr = await geocode(p.lat, p.lng);
      ps.push(p); await redis('HSET', 'att', key(today), JSON.stringify({ uid, date: today, punches: ps, ap: r.ap || {} }));
      return out(200, { ok: true, punch: p, now, next: want === 'IN' ? 'OUT' : 'IN' });
    }
    if (b.op === 'records') {
      const vis = visible(uid, admin, st), from = /^\d{4}-\d{2}-\d{2}$/.test(b.from) ? b.from : today, to = /^\d{4}-\d{2}-\d{2}$/.test(b.to) ? b.to : today;
      if (from > to) return out(400, { error: 'The From date is after the To date.' });
      if ((Date.parse(to) - Date.parse(from)) / 864e5 > 400) return out(400, { error: 'Please choose a range of 400 days or less.' });
      let want = vis; if (b.who === 'me') want = [uid]; else if (b.who && b.who !== 'all') want = vis.includes(b.who) ? [b.who] : [];
      const days = []; for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
      const keys = []; want.forEach(u => days.forEach(d => keys.push('att/' + u + '/' + d)));
      const rows = [];
      for (let i = 0; i < keys.length; i += 200) {
        const part = keys.slice(i, i + 200), vals = part.length ? await redis('HMGET', 'att', ...part) : [];
        vals.forEach((v, j) => { if (!v) return; const [, u, d] = part[j].split('/'), r = J(v), g = digest(r.punches, r.ap, d, today, now, ov); rows.push({ date: d, ...person(st, u), first: g.first, lastOut: g.lastOut, tm: g.tm, moves: g.moves, total: g.total, pending: g.pending, rejected: g.rejected, day: g.day, status: g.status, punches: r.punches, canApprove: canApprove(uid, admin, u, st) }); });
      }
      rows.sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));
      return out(200, { now, from, to, rows, people: vis.map(u => person(st, u)) });
    }
    if (b.op === 'approve') {
      const tu = String(b.uid || ''), d = String(b.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || (tu !== 'admin' && !st[tu])) return out(400, { error: 'Record not found.' });
      if (!canApprove(uid, admin, tu, st)) return out(403, { error: 'You are not an approver for this employee.' });
      const dec = b.decision === 'Rejected' ? 'Rejected' : 'Approved', note = String(b.note || '').trim().slice(0, 300);
      const k = 'att/' + tu + '/' + d, r = await rd(k); if (!r.punches.length) return out(404, { error: 'Record not found.' }); r.ap = r.ap || {};
      const g = digest(r.punches, r.ap, d, today, now, ov), who = admin ? 'Admin' : st[uid].name;
      const aft = b.kind === 'late' && g.tm && g.tm.why === 'after'; // arrival after 10:30: a normal approve / reject
      if (b.kind === 'late' && !aft ? dec === 'Approved' && !note : dec === 'Rejected' && !note) return out(400, { error: b.kind === 'late' && !aft ? 'Please write the reason for removing it from the late count.' : 'Please write a short reason when rejecting.' });
      if (b.kind === 'move') { const m = g.moves.find(x => x.out.t === +b.outT); if (!m) return out(404, { error: 'Movement not found.' }); r.ap['m' + m.out.t] = { status: dec, by: who, byId: uid, at: now, note }; }
      else if (b.kind === 'day') { if (!['pending', 'rejected', 'approved'].includes(g.day.state) && g.day.state !== 'full') return out(400, { error: 'This day is not ready for approval yet.' }); if (g.day.state === 'full') return out(400, { error: 'This day is already 8 hours or more; no approval needed.' }); r.ap.day = { status: dec, by: who, byId: uid, at: now, note, lastT: g.lastOut ? g.lastOut.t : 0 }; }
      else if (b.kind === 'late') { if (!g.tm || !['late', 'early', 'noout', 'waived'].includes(g.tm.state)) return out(400, { error: 'There is no late or early-leave record on this day.' }); r.ap.late = { status: dec, by: who, byId: uid, at: now, note }; }
      else return out(400, { error: 'Unknown approval type.' });
      await redis('HSET', 'att', k, JSON.stringify({ uid: tu, date: d, punches: r.punches, ap: r.ap })); return out(200, { ok: true });
    }
    if (b.op === 'pending') {
      const days = Math.min(+b.days || 60, 120), list = visible(uid, admin, st).filter(u => canApprove(uid, admin, u, st)), keys = [];
      list.forEach(u => { for (let i = 0; i < days; i++) keys.push('att/' + u + '/' + dhaka(now - i * 864e5)); });
      const rows = [];
      for (let i = 0; i < keys.length; i += 200) {
        const part = keys.slice(i, i + 200), vals = await redis('HMGET', 'att', ...part);
        vals.forEach((v, j) => { if (!v) return; const [, u, d] = part[j].split('/'), r = J(v), g = digest(r.punches, r.ap, d, today, now, ov); const mv = g.moves.filter(m => m.status === 'Pending'), dayP = g.day.state === 'pending', lateP = !!g.tm && ['late', 'early', 'noout'].includes(g.tm.state) && !g.tm.kept; if (mv.length || dayP || lateP) rows.push({ date: d, ...person(st, u), first: g.first, lastOut: g.lastOut, moves: g.moves, day: g.day, tm: g.tm, latePending: lateP, dayPending: dayP, movesPending: mv.length }); });
      }
      rows.sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));
      return out(200, { now, rows });
    }
    return out(400, { error: 'Unknown request.' });
  } catch (e) { return out(500, { error: String(e.message || e) }); }
};
module.exports.digest = digest;
