// Lead Database API. Every permission and every privacy rule is enforced HERE, on the server.
const A = require('./_auth.js'), redis = A.redis;
const J = JSON.parse;
const TYPES = ['Booking', 'Instalment', 'Final Payment', 'Other Receipt'];
const PII = ['name', 'contact', 'address', 'prof', 'vcard', 'photo', 'nid', 'nidcopy', 'nominee', 'remarks'];
const COLS = [['leadId', 'Lead ID'], ['bdate', 'Booking Date'], ['name', 'Customer Name'], ['contact', 'Contact No.'], ['address', 'Address'], ['prof', 'Profession'], ['vcard', 'Visiting Card'], ['photo', 'Photograph'], ['nid', 'NID No.'], ['nidcopy', 'NID Copy'], ['nominee', 'Nominee NID'], ['exec', 'Sales Executive'], ['tl', 'Team Leader'], ['src', 'Lead Source'], ['pkg', 'Package'], ['shares', 'No. of Shares'], ['rate', 'Rate / Share'], ['total', 'Total Value'], ['bookAg', 'Booking Money Agreed'], ['inst', 'Instalments (No.)'], ['first', 'First Instalment Date'], ['monthly', 'Monthly Instalment'], ['cBook', 'Booking Collected'], ['cInst', 'Instalments Collected'], ['cFinal', 'Final Payment Collected'], ['cTotal', 'Total Collected'], ['due', 'Balance Due'], ['instDue', 'Instalments Due to Date'], ['overdue', 'Overdue Amount'], ['next', 'Next Instalment Due'], ['status', 'Payment Status'], ['allotElig', 'Allotment Eligible'], ['allotStatus', 'Allotment Status'], ['allotDate', 'Allotment Date'], ['cert', 'Certificate / Folio No.'], ['bstatus', 'Booking Status'], ['refReq', 'Refund Request Date'], ['refDed', 'Refund Deduction'], ['refNet', 'Net Refund'], ['refEarliest', 'Earliest Refund Date'], ['auth', 'Authorization'], ['authBy', 'Authorized By'], ['entryBy', 'Entered By'], ['remarks', 'Remarks']];
const ALLCOLS = COLS.map(c => c[0]);
const SUPCOLS = ALLCOLS.filter(c => !PII.includes(c));
const REPORTS = ['summary', 'monthly', 'target', 'tentative', 'outstanding', 'collections'];
const dflt = () => ({
  faceValue: 10, sharesPerLot: 170000, bookingPerLot: 100000, instalments: 24, revDate: '2027-05-01', revPct: 0.5,
  refund: { min: 20000, pct: 0.1, max: 50000, days: 120 },
  packages: [['Platinum Tk 25 Lac Pack', 250000], ['Diamond Tk 20 Lac Pack', 200000], ['Palladium Tk 15 Lac Pack', 150000], ['Gold Tk 10 Lac Pack', 100000], ['Silver Tk 5 Lac Pack', 50000], ['Bronze Tk 2.50 Lac Pack', 25000]],
  teamLeaders: ['BD Director', 'Sales Director'], sources: ['Direct', 'Event', 'Other', 'Referral', 'Social Media', 'Walk-in'],
  modes: ['Bank Transfer', 'bKash / Nagad', 'Card', 'Cash', 'Cheque'], allotStatuses: ['Pending', 'Allotted', 'On Hold'], bstatuses: ['Active', 'Refund Requested', 'Refunded', 'Cancelled'],
  professions: [['Agro Business', ['Farmer / Agriculturist']], ['Banking & Finance', ['Accountant / Auditor', 'Banker / Financial Advisor', 'Economist', 'Investor']], ['Business Owner & Self-Employed', ['Business Owner / Entrepreneur', 'Freelancer / Self-Employed']], ['Construction & Technical', ['Construction Worker / Contractor', 'Electrician / Plumber', 'Mechanic / Technician']], ['Corporate Professional', ['Executive / Manager', 'Consultant', 'Human Resources Specialist']], ['Creative & Media', ['Designer', 'Journalist / Writer', 'Photographer / Videographer', 'Event Planner']], ['Defense', ['Police Officer / Firefighter', 'Military / Armed Forces']], ['Education', ['Professor / Lecturer', 'Teacher']], ['Engineering & Architecture', ['Architect', 'Civil / Mechanical / Electrical Engineer']], ['Government & Public Service', ['Civil Servant / Government Employee', 'Social Worker']], ['Healthcare & Medical', ['Doctor / Physician', 'Dentist', 'Pharmacist', 'Nurse', 'Physical Therapist', 'Psychologist / Counselor', 'Veterinarian']], ['Homemaker, Retired, Student & Others', ['Homemaker', 'Retired', 'Student', 'Unemployed']], ['Hospitality, Retail & Personal Services', ['Chef / Baker', 'Hairdresser / Beautician', 'Retail / Hospitality Worker']], ['IT, Data & Digital Content', ['IT Specialist / Software Developer', 'Data Analyst / Scientist', 'Content Creator']], ['Legal', ['Lawyer / Paralegal']], ['Sales & Marketing', ['Sales Representative', 'Marketing / Advertising Specialist', 'Real Estate Agent / Broker']]],
  targets: [{ q: 'Q1 2027', lots: 150, from: '2027-01-01', to: '2027-03-31' }, { q: 'Q2 2027', lots: 150, from: '2027-04-01', to: '2027-06-30' }, { q: 'Q3 2027', lots: 100, from: '2027-07-01', to: '2027-09-30' }, { q: 'Q4 2027', lots: 100, from: '2027-10-01', to: '2027-12-31' }],
  staffTargets: {}, strict: false, perms: {}
});
// ---------- dates & money ----------
const todayStr = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return { y, m, d }; };
const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const addM = (s, n) => { if (!s) return ''; const { y, m, d } = pd(s), t = (y * 12 + m - 1) + n, ny = Math.floor(t / 12), nm = t % 12 + 1; return `${ny}-${String(nm).padStart(2, '0')}-${String(Math.min(d, dim(ny, nm))).padStart(2, '0')}`; };
const monthsBetween = (a, b) => { const x = pd(a), y = pd(b); let n = (y.y - x.y) * 12 + y.m - x.m; if (y.d < x.d && y.d < dim(y.y, y.m)) n--; return n; };
const r2 = n => Math.round((+n || 0) * 100) / 100;
const mk = s => String(s || '').slice(0, 7);
// ---------- calculations (mirrors the Excel formulas) ----------
function calc(b, cc, cfg, T) {
  const pk = cfg.packages.find(p => p[0] === b.pkg), shares = pk ? +pk[1] : 0;
  const rate = b.bdate >= cfg.revDate ? cfg.faceValue * (1 + cfg.revPct) : cfg.faceValue, total = shares * rate, n = +b.inst || cfg.instalments, bookAg = +b.bookAg || 0;
  const monthly = n > 0 ? (total - bookAg) / n : 0, first = b.bdate ? addM(b.bdate, 1) : '';
  const sum = t => cc.filter(c => c.stage === 'Confirmed' && c.type === t).reduce((a, c) => a + c.amount, 0);
  const cBook = sum('Booking'), cInst = sum('Instalment'), cFinal = sum('Final Payment'), cOther = sum('Other Receipt'), cTotal = cBook + cInst + cFinal;
  const due = total > 0 ? total - cTotal : 0, instDue = !first || T < first ? 0 : Math.min(n, monthsBetween(first, T) + 1);
  const active = !b.bstatus || b.bstatus === 'Active';
  const overdue = active ? Math.max(0, bookAg + instDue * monthly - cTotal) : 0;
  const next = due <= 0 ? 'Paid' : monthly <= 0 ? '' : addM(first, Math.min(n - 1, Math.max(0, Math.floor((cTotal - bookAg) / monthly))));
  let status = total === 0 ? 'Available for Sale' : b.bstatus === 'Cancelled' ? 'Cancelled' : b.bstatus === 'Refunded' ? 'Refunded' : b.bstatus === 'Refund Requested' ? 'Refund Requested' : due <= 0 ? 'Fully Paid' : cBook < bookAg ? 'Booking Pending' : overdue > 0 ? 'Overdue' : 'On Track';
  const refund = b.bstatus === 'Refund Requested' || b.bstatus === 'Refunded';
  const refDed = refund ? Math.min(cTotal, Math.min(cfg.refund.max, Math.max(cfg.refund.min, cfg.refund.pct * cTotal))) : '';
  return { leadId: b.leadId, bdate: b.bdate, name: b.name, contact: b.contact, address: b.address, prof: b.prof, vcard: b.vcard ? 'Yes' : 'No', photo: b.photo ? 'Yes' : 'No', nid: b.nid, nidcopy: b.nidcopy ? 'Yes' : 'No', nominee: b.nominee, exec: b.execName, tl: b.tl, src: b.src, pkg: b.pkg, shares, rate, total, bookAg, inst: n, first, monthly: r2(monthly), cBook, cInst, cFinal, cOther, cTotal, due: r2(due), instDue, overdue: r2(overdue), next, status, allotElig: due <= 0 && total > 0 ? 'Yes' : 'No', allotStatus: b.allotStatus || 'Pending', allotDate: b.allotDate || '', cert: b.cert || '', bstatus: b.bstatus || 'Active', refReq: b.refReq || '', refDed: refund ? r2(refDed) : '', refNet: refund ? r2(cTotal - refDed) : '', refEarliest: refund && b.refReq ? addDays(b.refReq, cfg.refund.days) : '', auth: b.auth, authBy: b.authByName || '', entryBy: b.entryByName || '', remarks: b.remarks || '' };
}
const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// ---------- storage ----------
async function loadAll() {
  const a = await redis('HGETALL', 'lead'), bk = {}, col = {}; let cfg = {};
  for (let i = 0; i < a.length; i += 2) { const k = a[i]; if (k.startsWith('bk/')) bk[k.slice(3)] = J(a[i + 1]); else if (k.startsWith('col/')) col[k.slice(4)] = J(a[i + 1]); else if (k === 'cfg') cfg = J(a[i + 1]); }
  return { bk, col, cfg: Object.assign(dflt(), cfg) };
}
async function loadStaff() {
  const a = await redis('HGETALL', 'ob'), st = {};
  for (let i = 0; i < a.length; i += 2) if (a[i].startsWith('staff/')) st[a[i].slice(6)] = J(a[i + 1]);
  for (let i = 0; i < a.length; i += 2) if (a[i].startsWith('prof/')) { const id = a[i].slice(5), p = J(a[i + 1]); if (st[id]) Object.assign(st[id], { name: p.name || st[id].name }); }
  return st;
}
const nameOf = (st, id) => id === 'admin' ? 'Admin' : (st[id] && st[id].name) || id || '';
// ---------- permissions ----------
function permOf(uid, admin, st, cfg) {
  if (admin) return { lvl: 'admin', admin: true, entry: 1, edit: 1, authorize: 1, collect: 1, deposit: 1, verify: 1, confirm: 1, manage: 1, reports: Object.fromEntries(REPORTS.map(r => [r, true])), cols: ALLCOLS };
  const s = st[uid]; if (!s) return null; const p = cfg.perms[uid] || {}, role = s.role;
  if (role !== 'md' && !p.enabled) return null;
  const lvl = p.lvl || (role === 'md' ? 'md' : role === 'supervisor' ? 'supervisor' : 'staff');
  const full = lvl === 'md', base = full ? ALLCOLS : lvl === 'supervisor' ? SUPCOLS : ALLCOLS;
  const defRep = full ? Object.fromEntries(REPORTS.map(r => [r, true])) : { summary: true, outstanding: true, tentative: true, collections: true, monthly: false, target: false };
  return { lvl, admin: false, entry: !!p.entry, edit: !!p.edit, authorize: !!p.authorize, collect: !!p.collect, deposit: !!p.deposit, verify: !!p.verify, confirm: !!p.confirm, manage: !!p.manage, reports: Object.assign(defRep, p.reports || {}), cols: p.cols ? base.filter(c => p.cols.includes(c)) : base };
}
const supsOf = (uid, st, cfg) => { const l = ((cfg.perms[uid] || {}).sups || []).filter(Boolean); if (l.length) return l; const s = st[uid]; return s && s.sup && s.sup !== 'admin' ? [s.sup] : []; };
const canAuthorize = (b, uid, P, st, cfg) => P.admin || (P.authorize && (supsOf(b.entryBy, st, cfg).includes(uid) || (!supsOf(b.entryBy, st, cfg).length && P.lvl !== 'staff')));
function scope(b, row, uid, P, st, cfg) {
  if (P.admin || P.lvl === 'md') return true;
  if (P.lvl === 'supervisor') return b.authBy === uid || (b.auth === 'Pending' && canAuthorize(b, uid, P, st, cfg));
  const mine = b.entryBy === uid || b.execId === uid; if (!mine) return false;
  return !(row.due <= 0 || row.bstatus === 'Cancelled' || row.bstatus === 'Refunded') || row.total === 0;
}
const mask = (row, P) => { const o = {}; P.cols.forEach(c => { if (c in row) o[c] = row[c]; }); o.leadId = row.leadId; return o; };
// ---------- main ----------
module.exports = async (req, res) => {
  const out = (c, o) => { res.statusCode = c; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  try {
    if (!A.ok()) return out(500, { error: 'Storage is not connected in Vercel yet.' });
    if (req.method !== 'POST') return out(405, { error: 'POST only' });
    const b = typeof req.body === 'string' ? J(req.body) : req.body || {};
    const admin = A.isAdmin(req), uid = admin ? 'admin' : A.check(req.headers['x-staff'] || '');
    if (!uid) return out(401, { error: 'Please sign in again.' });
    const T = todayStr(), D = await loadAll(), st = await loadStaff(), cfg = D.cfg, P = permOf(uid, admin, st, cfg);
    if (b.op === 'me') {
      if (!P) return out(200, { ok: false });
      return out(200, { ok: true, uid, name: nameOf(st, uid), lvl: P.lvl, perm: { entry: P.entry, edit: P.edit, authorize: P.authorize, collect: P.collect, deposit: P.deposit, verify: P.verify, confirm: P.confirm, manage: P.manage, reports: P.reports }, cols: COLS.filter(c => P.cols.includes(c[0])), lists: lists(cfg, st), today: T });
    }
    if (!P) return out(403, { error: 'You do not have access to the Lead Database.' });
    const log = (rec, what) => { (rec.log = rec.log || []).push({ t: Date.now(), by: nameOf(st, uid), what }); };
    const save = (k, v) => redis('HSET', 'lead', k, JSON.stringify(v));
    const byLead = {}; Object.values(D.col).forEach(c => (byLead[c.leadId] = byLead[c.leadId] || []).push(c));
    const rowOf = bk => { bk.execName = nameOf(st, bk.execId); bk.authByName = nameOf(st, bk.authBy); bk.entryByName = nameOf(st, bk.entryBy); return calc(bk, byLead[bk.leadId] || [], cfg, T); };
    const all = Object.values(D.bk).map(bk => ({ bk, row: rowOf(bk) }));
    const vis = all.filter(x => scope(x.bk, x.row, uid, P, st, cfg));
    const visIds = new Set(vis.map(x => x.bk.leadId));
    const num = v => Number(v), need = (c, m) => { if (!c) throw Object.assign(new Error(m || 'Not allowed.'), { code: 403 }); };
    // ----- reads -----
    if (b.op === 'bookings') return out(200, { rows: vis.map(x => ({ ...mask(x.row, P), _id: x.bk.leadId, _auth: x.bk.auth, _can: { authorize: x.bk.auth === 'Pending' && canAuthorize(x.bk, uid, P, st, cfg), edit: bookEditable(x.bk, uid, P) } })).sort((a, c) => c.leadId.localeCompare(a.leadId)) });
    if (b.op === 'booking') {
      const x = vis.find(v => v.bk.leadId === b.id); need(x, 'Lead not found.');
      const raw = { ...mask(x.row, P) }; return out(200, { row: raw, log: P.admin || P.lvl === 'md' ? x.bk.log || [] : (x.bk.log || []).map(l => ({ t: l.t, by: l.by, what: l.what })), edit: bookEditable(x.bk, uid, P) ? maskEdit(pick(x.bk, ['name', 'contact', 'address', 'prof', 'vcard', 'photo', 'nid', 'nidcopy', 'nominee', 'tl', 'src', 'remarks', 'execId', 'pkg', 'bookAg', 'inst', 'bdate', 'allotStatus', 'allotDate', 'cert', 'bstatus', 'refReq']), P) : {}, can: { edit: bookEditable(x.bk, uid, P), authorize: x.bk.auth === 'Pending' && canAuthorize(x.bk, uid, P, st, cfg), manage: P.manage } });
    }
    if (b.op === 'collections') {
      const seeAll = P.admin || P.lvl === 'md' || P.deposit || P.verify || P.confirm;
      const rows = Object.values(D.col).filter(c => seeAll || visIds.has(c.leadId)).map(c => ({ ...c, collector: nameOf(st, c.by), depBy: nameOf(st, c.depBy), verBy: nameOf(st, c.verBy), conBy: nameOf(st, c.conBy), log: undefined, _can: colCan(c, uid, P, cfg) })).sort((a, c) => c.receipt.localeCompare(a.receipt));
      return out(200, { rows });
    }
    if (b.op === 'report') {
      const k = b.name; need(P.reports[k], 'You do not have permission for this report.');
      return out(200, report(k, b, vis, all, D, cfg, st, P, T, byLead));
    }
    // ----- writes -----
    if (b.op === 'booking_new') {
      need(P.entry, 'You do not have permission to enter bookings.'); const f = b.f || {};
      const e = vBook(f, cfg); if (e) return out(400, { error: e });
      const seq = await redis('INCR', 'lead:seq:bk'), id = 'OD-' + String(seq).padStart(4, '0');
      const execId = P.manage && f.execId ? f.execId : uid;
      const rec = { leadId: id, bdate: f.bdate, name: S(f.name), contact: S(f.contact), address: S(f.address), prof: S(f.prof), vcard: !!f.vcard, photo: !!f.photo, nid: S(f.nid), nidcopy: !!f.nidcopy, nominee: S(f.nominee), execId, tl: S(f.tl), src: S(f.src), pkg: f.pkg, bookAg: num(f.bookAg), inst: num(f.inst) || cfg.instalments, remarks: S(f.remarks), allotStatus: 'Pending', bstatus: 'Active', auth: 'Pending', entryBy: uid, created: Date.now() };
      log(rec, 'Booking entered'); await save('bk/' + id, rec); return out(200, { id });
    }
    if (b.op === 'booking_edit') {
      const x = all.find(v => v.bk.leadId === b.id); need(x && visIds.has(b.id), 'Lead not found.'); need(bookEditable(x.bk, uid, P), 'You cannot edit this booking.');
      const f = b.f || {}, rec = x.bk, m = P.manage || P.admin, keys = ['name', 'contact', 'address', 'prof', 'nid', 'nominee', 'tl', 'src', 'remarks'];
      keys.forEach(k => { if (k in f) rec[k] = S(f[k]); }); ['vcard', 'photo', 'nidcopy'].forEach(k => { if (k in f) rec[k] = !!f[k]; });
      if (rec.auth === 'Pending' || m) { if (f.pkg) { if (!cfg.packages.find(p => p[0] === f.pkg)) return out(400, { error: 'Unknown package.' }); rec.pkg = f.pkg; } if ('bookAg' in f) rec.bookAg = num(f.bookAg); if ('bdate' in f && f.bdate) rec.bdate = f.bdate; if (f.inst) rec.inst = num(f.inst); }
      if (m) { if (f.execId) rec.execId = f.execId; ['allotStatus', 'allotDate', 'cert', 'refReq'].forEach(k => { if (k in f) rec[k] = S(f[k]); }); if (f.bstatus) { if (!cfg.bstatuses.includes(f.bstatus)) return out(400, { error: 'Unknown booking status.' }); rec.bstatus = f.bstatus; } }
      const e = vBook({ ...rec, bookAg: rec.bookAg, inst: rec.inst }, cfg); if (e) return out(400, { error: e });
      log(rec, 'Booking updated'); await save('bk/' + rec.leadId, rec); return out(200, {});
    }
    if (b.op === 'booking_auth') {
      const x = all.find(v => v.bk.leadId === b.id); need(x && visIds.has(b.id), 'Lead not found.'); need(x.bk.auth === 'Pending', 'This booking is already decided.');
      need(canAuthorize(x.bk, uid, P, st, cfg), 'Only an authorised supervisor of the person who entered this booking can authorise it.');
      if (!['Authorized', 'Rejected'].includes(b.decision)) return out(400, { error: 'Invalid decision.' });
      if (cfg.strict && x.bk.entryBy === uid && !P.admin) return out(400, { error: 'You cannot authorise a booking you entered yourself.' });
      x.bk.auth = b.decision; x.bk.authBy = uid; x.bk.authAt = Date.now(); log(x.bk, 'Booking ' + b.decision + (b.note ? ': ' + S(b.note) : '')); await save('bk/' + b.id, x.bk); return out(200, {});
    }
    if (b.op === 'booking_delete') { need(P.admin, 'Only the Admin can delete a booking.'); if (Object.values(D.col).some(c => c.leadId === b.id)) return out(400, { error: 'This lead has collections and cannot be deleted. Mark it Cancelled instead.' }); await redis('HDEL', 'lead', 'bk/' + b.id); return out(200, {}); }
    if (b.op === 'col_new') {
      need(P.collect, 'You do not have permission to record collections.'); const f = b.f || {};
      const x = all.find(v => v.bk.leadId === f.leadId); need(x && visIds.has(f.leadId), 'Lead ID not found or not available to you.');
      if (x.bk.auth !== 'Authorized') return out(400, { error: 'This booking is not authorised yet. A supervisor must authorise it before money is collected.' });
      if (x.row.bstatus === 'Cancelled' || x.row.bstatus === 'Refunded') return out(400, { error: 'This booking is ' + x.row.bstatus + '.' });
      const amt = num(f.amount); if (!(amt > 0)) return out(400, { error: 'Enter a valid amount.' }); if (!TYPES.includes(f.type)) return out(400, { error: 'Choose a payment type.' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date || '') || f.date > T) return out(400, { error: 'Enter a valid collection date (not in the future).' });
      if (!cfg.modes.includes(f.mode)) return out(400, { error: 'Choose a payment mode.' });
      const pend = (byLead[f.leadId] || []).filter(c => c.stage !== 'Rejected' && c.type !== 'Other Receipt').reduce((a, c) => a + c.amount, 0);
      if (f.type !== 'Other Receipt' && pend + amt > x.row.total + 0.5) return out(400, { error: 'This amount is more than the remaining balance including receipts still waiting for confirmation.' });
      const seq = await redis('INCR', 'lead:seq:col'), rc = 'RC-' + String(seq).padStart(4, '0');
      const rec = { receipt: rc, leadId: f.leadId, date: f.date, type: f.type, instNo: S(f.instNo), amount: amt, mode: f.mode, ref: S(f.ref), remarks: S(f.remarks), by: uid, stage: 'Collected', at: Date.now() };
      log(rec, 'Collected Tk ' + amt); await save('col/' + rc, rec); return out(200, { receipt: rc });
    }
    if (b.op === 'col_stage') {
      const c = D.col[b.id]; need(c, 'Receipt not found.'); const g = colCan(c, uid, P, cfg), s = b.stage;
      if (s === 'reject') { need(g.reject, 'You cannot reject this receipt at this stage.'); c.stage = 'Rejected'; c.reason = S(b.note); log(c, 'Rejected' + (b.note ? ': ' + S(b.note) : '')); }
      else if (s === 'deposit') { need(g.deposit, 'Not allowed at this stage.'); if (!S(b.ref)) return out(400, { error: 'Enter the bank / deposit reference.' }); c.stage = 'Deposited'; c.depBy = uid; c.depRef = S(b.ref); c.depAt = Date.now(); log(c, 'Deposit received. Ref: ' + S(b.ref)); }
      else if (s === 'verify') { need(g.verify, 'Not allowed at this stage.'); c.stage = 'Verified'; c.verBy = uid; c.verAt = Date.now(); log(c, 'Deposit verified'); }
      else if (s === 'confirm') { need(g.confirm, 'Not allowed at this stage.'); c.stage = 'Confirmed'; c.conBy = uid; c.conAt = Date.now(); log(c, 'Final confirmation'); }
      else return out(400, { error: 'Invalid stage.' });
      await save('col/' + c.receipt, c); return out(200, {});
    }
    if (b.op === 'cfg_get') { need(P.admin, 'Admin only.'); return out(200, { cfg, staff: Object.entries(st).map(([id, s]) => ({ id, name: s.name, sid: s.sid, role: s.role, sup: s.sup, des: s.des })), cols: COLS, reports: REPORTS, supcols: SUPCOLS }); }
    if (b.op === 'cfg_set') {
      need(P.admin, 'Admin only.'); const c = b.cfg || {}, n = { ...cfg };
      ['faceValue', 'sharesPerLot', 'bookingPerLot', 'instalments', 'revPct'].forEach(k => { if (k in c) { if (!(num(c[k]) >= 0)) throw new Error('Invalid number for ' + k); n[k] = num(c[k]); } });
      if (c.revDate) n.revDate = c.revDate; if (c.refund) n.refund = { min: num(c.refund.min), pct: num(c.refund.pct), max: num(c.refund.max), days: num(c.refund.days) };
      ['teamLeaders', 'sources', 'modes', 'allotStatuses', 'bstatuses'].forEach(k => { if (Array.isArray(c[k])) n[k] = c[k].map(S).filter(Boolean); });
      if (Array.isArray(c.packages)) n.packages = c.packages.map(p => [S(p[0]), num(p[1])]).filter(p => p[0] && p[1] > 0);
      if (Array.isArray(c.targets)) n.targets = c.targets.map(t => ({ q: S(t.q), lots: num(t.lots), from: t.from, to: t.to }));
      if (c.staffTargets) n.staffTargets = c.staffTargets; if ('strict' in c) n.strict = !!c.strict;
      if (Array.isArray(c.professions)) n.professions = c.professions;
      await save('cfg', n); return out(200, {});
    }
    if (b.op === 'perm_set') {
      need(P.admin, 'Admin only.'); if (!st[b.uid]) return out(404, { error: 'Staff not found.' }); const p = b.perm || {};
      const clean = { enabled: !!p.enabled, lvl: ['staff', 'supervisor', 'md'].includes(p.lvl) ? p.lvl : undefined, sups: (p.sups || []).filter(x => st[x]) };
      ['entry', 'edit', 'authorize', 'collect', 'deposit', 'verify', 'confirm', 'manage'].forEach(k => clean[k] = !!p[k]);
      clean.reports = Object.fromEntries(REPORTS.map(r => [r, !!(p.reports || {})[r]]));
      if (Array.isArray(p.cols)) clean.cols = p.cols.filter(c => ALLCOLS.includes(c));
      cfg.perms[b.uid] = clean; await save('cfg', cfg); return out(200, {});
    }
    return out(400, { error: 'Unknown request.' });
  } catch (e) { out(e.code || 500, { error: e.message }); }
};
function S(v) { return String(v == null ? '' : v).trim().slice(0, 300); }
function maskEdit(o, P) { const r = {}; Object.keys(o).forEach(k => { if (P.cols.includes(k === 'execId' ? 'exec' : k)) r[k] = o[k]; }); return r; }
function pick(o, ks) { const r = {}; ks.forEach(k => r[k] = o[k]); return r; }
function lists(cfg, st) { return { packages: cfg.packages, teamLeaders: cfg.teamLeaders, sources: cfg.sources, modes: cfg.modes, allotStatuses: cfg.allotStatuses, bstatuses: cfg.bstatuses, professions: cfg.professions, types: TYPES, instalments: cfg.instalments, bookingPerLot: cfg.bookingPerLot, sharesPerLot: cfg.sharesPerLot, revDate: cfg.revDate, faceValue: cfg.faceValue, revPct: cfg.revPct, staff: Object.entries(st).map(([id, s]) => ({ id, name: s.name })), strict: cfg.strict }; }
function bookEditable(bk, uid, P) { return P.admin || P.manage || (P.edit && bk.auth === 'Pending' && bk.entryBy === uid) || (P.edit && bk.entryBy === uid || P.edit && bk.execId === uid); }
function vBook(f, cfg) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.bdate || '')) return 'Enter the booking date.';
  if (!S(f.name)) return 'Enter the customer name.'; if (!/^[+\d][\d\s\-]{6,}$/.test(S(f.contact))) return 'Enter a valid contact number.'; if (!S(f.address)) return 'Enter the address.';
  const pk = cfg.packages.find(p => p[0] === f.pkg); if (!pk) return 'Choose a package.';
  const rate = f.bdate >= cfg.revDate ? cfg.faceValue * (1 + cfg.revPct) : cfg.faceValue, total = pk[1] * rate;
  const ba = Number(f.bookAg); if (!(ba > 0) || ba > total) return 'Booking money must be more than 0 and not more than the total value (Tk ' + total.toLocaleString('en-IN') + ').';
  const n = Number(f.inst) || cfg.instalments; if (!(n >= 1 && n <= 120)) return 'Instalments must be between 1 and 120.';
  return '';
}
function colCan(c, uid, P, cfg) {
  const strictBad = pers => cfg.strict && !P.admin && pers.includes(uid);
  const g = { deposit: false, verify: false, confirm: false, reject: false };
  if (c.stage === 'Collected') { g.deposit = P.admin || P.deposit; g.reject = P.admin || P.verify || P.confirm; }
  if (c.stage === 'Deposited') { g.verify = (P.admin || P.verify) && !strictBad([c.by, c.depBy]); g.reject = P.admin || P.verify || P.confirm; }
  if (c.stage === 'Verified') { g.confirm = (P.admin || P.confirm) && !strictBad([c.by, c.depBy, c.verBy]); g.reject = P.admin || P.confirm; }
  return g;
}
// ---------- reports ----------
function report(k, b, vis, all, D, cfg, st, P, T, byLead) {
  const rows = vis.map(x => x.row), ids = new Set(rows.map(r => r.leadId)), live = r => r.bstatus !== 'Cancelled' && r.bstatus !== 'Refunded';
  const confirmed = Object.values(D.col).filter(c => c.stage === 'Confirmed' && ids.has(c.leadId));
  const sumBy = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  if (k === 'summary') {
    const lv = rows.filter(live), pend = Object.values(D.col).filter(c => ids.has(c.leadId) || P.admin || P.lvl === 'md');
    const stage = s => ({ n: pend.filter(c => c.stage === s).length, amt: sumBy(pend.filter(c => c.stage === s), c => c.amount) });
    const cnt = s => rows.filter(r => r.status === s).length;
    const q = cfg.targets.map(t => { const lots = sumBy(lv.filter(r => r.bdate >= t.from && r.bdate <= t.to), r => r.shares) / cfg.sharesPerLot; return { q: t.q, target: t.lots, booked: r2(lots), pct: t.lots ? lots / t.lots : 0, gap: Math.max(0, r2(t.lots - lots)) }; });
    return { today: T, bookings: rows.length, shares: sumBy(lv, r => r.shares), lots: r2(sumBy(lv, r => r.shares) / cfg.sharesPerLot), value: sumBy(lv, r => r.total), cBook: sumBy(rows, r => r.cBook), cInst: sumBy(rows, r => r.cInst), cFinal: sumBy(rows, r => r.cFinal), cTotal: sumBy(rows, r => r.cTotal), due: sumBy(rows.filter(r => ['On Track', 'Overdue', 'Booking Pending'].includes(r.status)), r => r.due), overdue: sumBy(rows, r => r.overdue), status: ['On Track', 'Overdue', 'Booking Pending', 'Fully Paid', 'Refund Requested', 'Refunded', 'Cancelled'].map(s => [s, cnt(s)]), allot: { eligible: rows.filter(r => r.allotElig === 'Yes').length, allotted: rows.filter(r => r.allotStatus === 'Allotted').length, pending: rows.filter(r => r.allotElig === 'Yes' && r.allotStatus !== 'Allotted').length }, pipeline: { Collected: stage('Collected'), Deposited: stage('Deposited'), Verified: stage('Verified') }, authPending: vis.filter(x => x.bk.auth === 'Pending').length, quarters: q };
  }
  if (k === 'monthly') {
    const y = +b.year || +T.slice(0, 4), out = [];
    for (let m = 1; m <= 12; m++) {
      const key = `${y}-${String(m).padStart(2, '0')}`, end = key + '-31', nb = vis.filter(x => mk(x.bk.bdate) === key), cm = confirmed.filter(c => mk(c.date) === key);
      const cb = sumBy(cm.filter(c => c.type === 'Booking'), c => c.amount), ci = sumBy(cm.filter(c => c.type === 'Instalment'), c => c.amount), co = sumBy(cm.filter(c => c.type === 'Final Payment' || c.type === 'Other Receipt'), c => c.amount);
      let tent = 0; rows.filter(live).forEach(r => { if (mk(r.bdate) === key) tent += r.bookAg; for (let i = 0; i < r.inst; i++) if (mk(addM(r.first, i)) === key) tent += r.monthly; });
      const bookedTo = sumBy(rows.filter(r => live(r) && r.bdate <= end), r => r.total), colTo = sumBy(confirmed.filter(c => c.date <= end && c.type !== 'Other Receipt' && live(byRow(rows, c.leadId))), c => c.amount);
      out.push({ month: key, leads: nb.length, value: sumBy(nb.filter(x => live(x.row)), x => x.row.total), cBook: cb, cInst: ci, cOther: co, cTotal: cb + ci + co, tent: r2(tent), outstanding: r2(Math.max(0, bookedTo - colTo)) });
    }
    return { year: y, rows: out };
  }
  if (k === 'target') {
    const y = +b.year || +T.slice(0, 4), inY = r => r.bdate && r.bdate.slice(0, 4) === String(y), lv = rows.filter(r => live(r) && inY(r));
    const who = new Map(); vis.forEach(x => { const id = x.bk.execId; if (!who.has(id)) who.set(id, { id, name: nameOf(st, id) }); });
    const staffRows = [...who.values()].map(w => { const mine = lv.filter(r => vis.find(x => x.bk.leadId === r.leadId).bk.execId === w.id), lots = sumBy(mine, r => r.shares) / cfg.sharesPerLot, tg = +cfg.staffTargets[w.id] || 0; return { name: w.name, leads: mine.length, lots: r2(lots), value: sumBy(mine, r => r.total), collected: sumBy(mine, r => r.cTotal), target: tg, pct: tg ? lots / tg : null }; }).sort((a, c) => c.value - a.value);
    const tls = [...new Set(lv.map(r => r.tl || '(none)'))].map(t => { const mine = lv.filter(r => (r.tl || '(none)') === t); return { name: t, leads: mine.length, lots: r2(sumBy(mine, r => r.shares) / cfg.sharesPerLot), value: sumBy(mine, r => r.total), collected: sumBy(mine, r => r.cTotal) }; });
    const q = cfg.targets.filter(t => t.from.slice(0, 4) === String(y) || t.to.slice(0, 4) === String(y)).map(t => { const m = rows.filter(r => live(r) && r.bdate >= t.from && r.bdate <= t.to), lots = sumBy(m, r => r.shares) / cfg.sharesPerLot, col = sumBy(m, r => r.cTotal); return { q: t.q, target: t.lots, booked: r2(lots), pct: t.lots ? lots / t.lots : 0, gap: Math.max(0, r2(t.lots - lots)), value: sumBy(m, r => r.total), collected: col }; });
    return { year: y, quarters: q, staff: staffRows, teams: tls };
  }
  if (k === 'tentative') {
    const start = (b.from || T.slice(0, 7)), months = [], lines = [], sel = b.month || '';
    for (let i = 0; i < 12; i++) months.push(mk(addM(start + '-01', i)));
    const per = Object.fromEntries(months.map(m => [m, { month: m, booking: 0, instalment: 0, n: 0 }]));
    rows.filter(r => live(r) && r.due > 0 && r.bstatus !== 'Refund Requested').forEach(r => {
      const bk = vis.find(x => x.bk.leadId === r.leadId).bk;
      const owedB = Math.max(0, r.bookAg - r.cBook), k0 = mk(r.bdate);
      const push = (m, amt, kind) => { if (!per[m] || amt <= 0) return; per[m][kind] += amt; per[m].n++; if (sel === m) lines.push({ leadId: r.leadId, exec: r.exec, kind, amount: r2(amt), due: r.due, name: P.cols.includes('name') ? r.name : undefined }); };
      if (owedB > 0) push(k0 < start ? start : k0, owedB, 'booking');
      let paidI = Math.max(0, r.cTotal - r.bookAg);
      for (let i = 0; i < r.inst; i++) { const m = mk(addM(r.first, i)), a = Math.max(0, r.monthly - Math.max(0, Math.min(r.monthly, paidI))); paidI = Math.max(0, paidI - r.monthly); push(m < start ? start : m, a, 'instalment'); }
    });
    return { start, months: months.map(m => ({ ...per[m], total: r2(per[m].booking + per[m].instalment) })), lines };
  }
  if (k === 'outstanding') {
    const list = rows.filter(r => live(r) && r.due > 0).map(r => ({ ...mask(r, P), _o: r.overdue })).sort((a, c) => c._o - a._o || c.due - a.due);
    return { rows: list, total: sumBy(rows.filter(r => live(r) && r.due > 0), r => r.due), overdue: sumBy(rows, r => r.overdue) };
  }
  if (k === 'collections') {
    const y = b.from || '', rowsC = confirmed.filter(c => !y || c.date >= y).sort((a, c) => c.date.localeCompare(a.date));
    const byMode = {}; rowsC.forEach(c => byMode[c.mode] = (byMode[c.mode] || 0) + c.amount); const byType = {}; rowsC.forEach(c => byType[c.type] = (byType[c.type] || 0) + c.amount);
    return { byMode, byType, total: sumBy(rowsC, c => c.amount), count: rowsC.length };
  }
  return {};
}
function byRow(rows, id) { return rows.find(r => r.leadId === id) || { bstatus: 'Active' }; }
module.exports.calc = calc; module.exports.addM = addM; module.exports.monthsBetween = monthsBetween;
