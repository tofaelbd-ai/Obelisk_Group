// Obelisk Calendar API. Every signed-in staff member can view it; only the Admin can change it. Government holidays are suggestions; the Admin decides which ones Obelisk takes.
const A = require('./_auth.js'), C = require('./_cal.js');
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
module.exports = async (req, res) => {
  const out = (c, o) => { res.statusCode = c; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  try {
    if (!A.ok()) return out(500, { error: 'Storage is not connected in Vercel yet.' });
    if (req.method !== 'POST') return out(405, { error: 'POST only' });
    const admin = A.isAdmin(req), uid = admin ? 'admin' : A.check(req.headers['x-staff'] || '');
    if (!uid) return out(401, { error: 'Please sign in again.' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (!admin) {
      if (b.op !== 'get') return out(403, { error: 'Only the Admin can change the calendar.' });
      const s = await A.redis('HGET', 'ob', 'staff/' + uid); if (!s || JSON.parse(s).active === false) return out(403, { error: 'Your account is not active.' });
    }
    const days = await C.load(), today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
    if (!admin) { // staff see only the confirmed calendar: no undecided or refused government holidays
      const gov = {}, d2 = {};
      for (const d in days) { const o = days[d]; if (o.gov === 'allow' && C.GOV[d] && !o.day) { gov[d] = C.GOV[d]; d2[d] = { gov: 'allow' }; } else if (o.day) d2[d] = { day: o.day, name: o.name || '' }; }
      return out(200, { today, gov, days: d2, weekly: C.WEEKLY, hours: C.HOURS });
    }
    const reply = () => out(200, { today, gov: C.GOV, days, weekly: C.WEEKLY, hours: C.HOURS });
    if (b.op === 'get') return reply();
    const put = (d, p) => { const o = Object.assign({}, days[d], p, { at: Date.now() }); for (const k in o) if (o[k] === '') delete o[k]; if (!o.gov && !o.day) delete days[d]; else days[d] = o; };
    if (b.op === 'gov') { // allow / deny / '' (undecided) for one or more government holidays
      const list = Array.isArray(b.dates) ? b.dates.slice(0, 60) : [], v = b.v;
      if (!list.length || !list.every(d => C.GOV[d]) || !['allow', 'deny', ''].includes(v)) return out(400, { error: 'Please choose a government holiday.' });
      // A decision on the holiday replaces any earlier "holiday / working day" setting on the same date.
      list.forEach(d => put(d, { gov: v, day: '', name: '' })); await C.save(days); return reply();
    }
    if (b.op === 'day') { // off = declare a holiday, work = office open, '' = back to the normal calendar
      const from = String(b.date || ''), to = String(b.to || from), name = String(b.name || '').trim().slice(0, 120);
      if (!isDate(from) || !isDate(to)) return out(400, { error: 'Please choose a valid date.' });
      const n = Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
      if (n < 0) return out(400, { error: 'The last day is before the first day.' });
      if (n > 30) return out(400, { error: 'Please declare 31 days or less at a time.' });
      if (!['off', 'work', ''].includes(b.v)) return out(400, { error: 'Unknown request.' });
      if (b.v === 'off' && !name) return out(400, { error: 'Please write the name of the holiday.' });
      for (let i = 0; i <= n; i++) put(new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10), { day: b.v, name: b.v === 'off' ? name : '' });
      await C.save(days); return reply();
    }
    return out(400, { error: 'Unknown request.' });
  } catch (e) { return out(500, { error: String(e.message || e) }); }
};
