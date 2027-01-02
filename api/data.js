// Shared storage for all devices (Upstash Redis, connected through Vercel Storage).
const SEED = {"s002": {"sid": "OG-002", "un": "Rudro", "name": "S M Suruzzaman Rudro", "email": "smrudro71@gmail.com", "des": "Managing Director", "ph": "+880 1746-443131", "role": "md", "sup": "admin", "pic": "8a99c79cdcfbc3ad8141bf42485e59aa"}, "s003": {"sid": "OG-003", "un": "Masum", "name": "Mostafizur Rahman Masum", "email": "tofaelbd@gmail.com", "des": "Director Business Development", "ph": "+8801805020377", "role": "supervisor", "sup": "s002", "pic": "256ffcbf1a4eecc73be852e88dd3ba69"}, "s010": {"sid": "OG-010", "un": "Tofael", "name": "Md Tofael Hossain", "email": "tofaelbd@gmail.com", "des": "Consultant Procurement and Compliance", "ph": "+8801754808001", "role": "supervisor", "sup": "s002", "pic": "9254e3371728d94c2de485aac6786601"}, "s011": {"sid": "OG-011", "un": "Achol", "name": "Achol Umme Hafsa Ahmed", "email": "tofaelbd@gmail.com", "des": "Executive, Admin", "ph": "+8801335448160", "role": "supervisor", "sup": "s002", "pic": "6b5ebffd734efa61d25030ed3ccb170a"}, "s021": {"sid": "OG-021", "un": "Shahadat", "name": "Shahadat Hossain", "email": "hn.shahadat@gmail.com", "des": "Director Head of Sales and Marketing", "ph": "+8801805020372", "role": "supervisor", "sup": "s002", "pic": "670ab63aea94a286f2208d112381643e"}, "s022": {"sid": "OG-022", "un": "Saiful", "name": "Md Saiful Islam", "email": "tofaelbd@gmail.com", "des": "Assistant Manager, Sales", "ph": "+8801805020376", "role": "team", "sup": "s021", "pic": "6a761060690ffc5055a7b5f823d180ef"}, "s023": {"sid": "OG-023", "un": "Mymona", "name": "Mymona Islam", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+8801805020373", "role": "team", "sup": "s021", "pic": "49a895ff96c894ebfe21bea6e2ac70cf"}, "s024": {"sid": "OG-024", "un": "Priom", "name": "Priom Shamik Rehan", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1709-326755", "role": "team", "sup": "s021", "pic": "c9140a191e6544093eb9f6f751c4bfa4"}, "s025": {"sid": "OG-025", "un": "Mithila", "name": "Nastain Haque Mithila", "email": "tofaelbd@gmail.com", "des": "Executive, Sales", "ph": "+880 1805-020375", "role": "team", "sup": "s021", "pic": "5ee647e21c3c8b8c79ff15a74abb8556"}, "s026": {"sid": "OG-026", "un": "Naznin", "name": "Naznin Soltana", "email": "najninsultana1234@gmail.com", "des": "Executive, Sales", "ph": "+8801687715595", "role": "team", "sup": "s021", "pic": "c3132cac276df6ac2a5d970c90bb9eff"}};
const SEED_POSTS = {"p001": {"title": "Welcome to Obelisk Group", "body": "Obelisk Group brings together two companies with one promise: ethical products, honest commitments and fair prices. Obelisk Properties Ltd. builds smart, safe homes. Obelisk Dairy Industries PLC brings pure nutrition to every family.", "pic": "post1", "fit": "", "t": 1798400000000}, "p002": {"title": "Smart Home. Obelisk Properties Ltd.", "body": "Smart, safe, earthquake-resilient apartments, delivered with precise engineering, fair pricing and timely handover. The Essence of Excellence: premium spaces, distinctive lifestyles, lasting value.", "pic": "post2", "fit": "", "t": 1798399940000}, "p003": {"title": "Our dairy plant is taking shape in Santhia, Pabna", "body": "Construction of Obelisk Dairy Industries PLC is under way. Insha'Allah, we plan to start production within the next few months and enter the market step by step. Illustrative image; the plant is under construction.", "pic": "post3", "fit": "", "t": 1798399880000}, "p004": {"title": "Phase 1: 15+ premium dairy and food products", "body": "Ghee, yogurt, mozzarella and cheddar cheese, pasteurized milk, butter, milk shake, chocolate and hazelnut spreads and more. Our priority is quality, hygiene, taste and your trust.", "pic": "post4", "fit": "", "t": 1798399820000}, "p005": {"title": "Phase 2: scaling up to 5,00,000 litres a day", "body": "Our second phase targets production capacity of up to 5,00,000 litres of dairy products per day, alongside 25 to 30+ varieties of premium chocolate. First the home market, then the world.", "pic": "post5", "fit": "", "t": 1798399760000}, "p006": {"title": "Our future dairy farm: about 2,000 cows", "body": "Our long-term plan is a dairy farm of about 2,000 cows supplying around 50,000 litres of fresh milk a day. Farm, processing, production, distribution and retail: one integrated dairy ecosystem.", "pic": "post6", "fit": "contain", "t": 1798399700000}, "p007": {"title": "Phase 3: Obelisk Sweetmeat & Dessert", "body": "Our own outlets, first in Dhaka and then in districts and major cities, with popular sweets and desserts from Turkey, Egypt, India and Pakistan and the finest traditional sweets of Bangladesh. Our vision: a world-class sweet brand from Bangladesh.", "pic": "post7", "fit": "contain", "t": 1798399640000}, "p008": {"title": "Become a proud shareholder of Obelisk Dairy Industries PLC", "body": "Own a part of the vision. Shares are offered at Tk 10 each in six categories, from Silver and Gold to Platinum, with easy payment. Returns depend on the company's actual business performance and applicable law.", "pic": "post8", "fit": "", "t": 1798399580000}, "p009": {"title": "Shareholder benefits: more than just a share", "body": "Dividend opportunity, share value growth potential, share transfer, scholarship and healthcare benefits, and a path to board representation, each subject to the Articles, applicable law and approvals.", "pic": "post9", "fit": "", "t": 1798399520000}, "p010": {"title": "Our Vision: a trusted business group, in Bangladesh and the world", "body": "Smart, safe homes and healthy lives, built with ethical products and a commitment kept. Excellence, innovation, precision, integrity, commitment, inclusivity and timely delivery guide everything we do.", "pic": "post10", "fit": "contain", "t": 1798399460000}};
const OPEN = ['tasks','notes','prof','resets'], ADMIN = ['staff','gallery','text','posts','cred'];
const AUTH = require('./_auth.js');
const find = end => process.env[Object.keys(process.env).find(k => k.endsWith(end))];
const URL_ = find('KV_REST_API_URL') || find('UPSTASH_REDIS_REST_URL');
const TOKEN = find('KV_REST_API_TOKEN') || find('UPSTASH_REDIS_REST_TOKEN');
async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
/* ---- Data safety: automatic snapshots, never re-seed over lost data, admin backup/restore ---- */
const dayKey = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
async function snap(arr, tag) {
  if (!arr || !arr.length) return null;
  const key = 'bk:' + new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12) + (tag ? '-' + tag : '');
  await redis('SET', key, JSON.stringify(arr), 'EX', 60 * 86400);
  await redis('LPUSH', 'bk:idx', key); await redis('LTRIM', 'bk:idx', 0, 59); return key;
}
const toMap = a => { const m = {}; for (let i = 0; i < a.length; i += 2) m[a[i]] = a[i + 1]; return m; };
const SELF = ['jd', 'dob', 'sal', 'lr', 'inc', 'nr', 'ad', 'ec', 'ecp', 'ach', 'plan'], LONG = ['ach', 'plan'];
module.exports = async (req, res) => {
  const out = (c, o) => { res.statusCode = c; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
  try {
    if (!URL_ || !TOKEN) return out(500, { error: 'Storage is not connected in Vercel yet.' });
    const img = new (require('url').URL)(req.url, 'http://x').searchParams.get('img');
    if (req.method === 'GET' && img) {
      const d = await redis('GET', 'img:' + img);
      if (!d) return out(404, {});
      res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.end(Buffer.from(d.split(',')[1], 'base64'));
    }
    if (req.method === 'GET') {
      let a = await redis('HGETALL', 'ob');
      if (!a.length) {
        if (await redis('SET', 'seeded:staff', '1', 'NX')) { // very first run only: load the starter staff list
          for (const k in SEED) await redis('HSETNX', 'ob', 'staff/' + k, JSON.stringify(SEED[k]));
        } else { // data existed before but is now empty: restore the newest automatic snapshot instead of starting over
          let s = await redis('GET', 'bk:latest'); if (!s) { const idx = await redis('LRANGE', 'bk:idx', 0, 0); s = idx && idx[0] ? await redis('GET', idx[0]) : null; }
          if (s) { const arr = JSON.parse(s); for (let i = 0; i < arr.length; i += 400) await redis('HSET', 'ob', ...arr.slice(i, i + 400)); }
        }
        a = await redis('HGETALL', 'ob');
      } else await redis('SET', 'seeded:staff', '1', 'NX');
      if (await redis('SETNX', 'seeded:posts', '1')) for (const k in SEED_POSTS) await redis('HSETNX', 'ob', 'posts/' + k, JSON.stringify(SEED_POSTS[k]));
      a = await redis('HGETALL', 'ob');
      try { if (a.length && await redis('SET', 'bk:day:' + dayKey(), '1', 'NX', 'EX', 90000)) await snap(a, 'daily'); } catch (e) {}
      const all = {};
      for (let i = 0; i < a.length; i += 2) { const [c, id] = a[i].split('/'); (all[c] = all[c] || {})[id] = JSON.parse(a[i + 1]); }
      delete all.cred; // password hashes are never sent to browsers
      res.setHeader('Cache-Control', 'no-store'); return out(200, all);
    }
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const pw = process.env.ADMIN_PASSWORD, isAdmin = !!pw && decodeURIComponent(req.headers['x-admin'] || '') === pw;
    if (b.op === 'login') return isAdmin ? out(200, {}) : out(401, { error: 'Incorrect admin password.' });
    if (b.op === 'slogin') {
      const id = String(b.id || ''), k = 'fail:' + id;
      if (+(await redis('GET', k) || 0) >= 10) return out(429, { error: 'Too many attempts. Please wait 15 minutes.' });
      const c = await redis('HGET', 'ob', 'cred/' + id);
      if (!c) return out(404, { error: 'No password has been issued for you yet. Please ask the Admin to issue one.' });
      const cr = JSON.parse(c);
      try { const so = await redis('HGET', 'ob', 'staff/' + id); if (so && JSON.parse(so).active === false) return out(403, { error: 'Your account is inactive. Please contact the Admin.' }); } catch (e) {}
      if (typeof b.h !== 'string' || b.h !== cr.h) { await redis('INCR', k); await redis('EXPIRE', k, 900); return out(401, { error: 'Incorrect password.' }); }
      await redis('DEL', k);
      return out(200, { tmp: !!cr.tmp, token: AUTH.mint(id) });
    }
    if (b.op === 'setpw') {
      const id = String(b.id || '');
      if (!id || AUTH.check(req.headers['x-staff'] || '') !== id) return out(401, { error: 'Please sign in again.' });
      if (typeof b.h !== 'string' || !/^[0-9a-f]{64}$/.test(b.h)) return out(400, { error: 'Invalid password data.' });
      await redis('HSET', 'ob', 'cred/' + id, JSON.stringify({ h: b.h, t: Date.now() }));
      return out(200, {});
    }
    if (b.op === 'hrself') { // a staff member keeps their own personal and salary details up to date
      const uid = AUTH.check(req.headers['x-staff'] || '');
      if (!uid) return out(401, { error: 'Please sign in again.' });
      const so = await redis('HGET', 'ob', 'staff/' + uid); if (!so || JSON.parse(so).active === false) return out(403, { error: 'Not allowed.' });
      const d = b.data && typeof b.data === 'object' ? b.data : null; if (!d) return out(400, { error: 'Invalid data.' });
      const clean = {};
      for (const k of SELF) if (k in d) {
        const v = d[k];
        if (k === 'sal' || k === 'inc') { if (v !== '' && !(typeof v === 'number' && isFinite(v) && v >= 0)) return out(400, { error: 'Salary and increment must be numbers.' }); clean[k] = v; }
        else clean[k] = String(v == null ? '' : v).slice(0, LONG.includes(k) ? 5000 : 300);
      }
      const old = JSON.parse(await redis('HGET', 'hr', uid) || '{}');
      await redis('HSET', 'hr', uid, JSON.stringify(Object.assign(old, clean)));
      try { await redis('SET', 'bk:hr:latest', JSON.stringify(await redis('HGETALL', 'hr'))); } catch (e) {}
      return out(200, {});
    }
    if (b.op === 'hrremark') { // a supervisor (or the admin) adds a permanent remark about a person in their team
      const staffId = isAdmin ? 'admin' : AUTH.check(req.headers['x-staff'] || '');
      if (!staffId) return out(401, { error: 'Please sign in again.' });
      const id = String(b.id || ''), tx = String(b.tx || '').trim().slice(0, 4000);
      if (!id || !tx) return out(400, { error: 'Please write the remark.' });
      const a = toMap(await redis('HGETALL', 'ob') || []), st = {};
      for (const k in a) if (k.indexOf('staff/') === 0) { try { st[k.slice(6)] = JSON.parse(a[k]); } catch (e) {} }
      if (!st[id]) return out(404, { error: 'Staff member not found.' });
      let by = 'Admin';
      if (!isAdmin) {
        const me = st[staffId]; if (!me || me.active === false) return out(403, { error: 'Not allowed.' });
        const direct = Object.keys(st).filter(i => st[i].sup === staffId), ok = new Set(direct);
        if (me.role === 'md') Object.keys(st).forEach(i => { if (direct.includes(st[i].sup)) ok.add(i); });
        if (!ok.has(id)) return out(403, { error: 'You can write remarks only for your own team.' });
        by = me.name;
      }
      const old = JSON.parse(await redis('HGET', 'hr', id) || '{}'), now = Date.now(), entry = { t: now, d: new Date(now + 6 * 3600e3).toISOString().slice(0, 10), by, tx };
      old.rem = [...(old.rem || []), entry];
      await redis('HSET', 'hr', id, JSON.stringify(old));
      try { await redis('SET', 'bk:hr:latest', JSON.stringify(await redis('HGETALL', 'hr'))); } catch (e) {}
      return out(200, { entry });
    }
    if (b.op === 'hrget' || b.op === 'hrset') { // private HR details (salary, reviews, correspondence): never part of the public data feed
      const staffId = isAdmin ? '' : AUTH.check(req.headers['x-staff'] || '');
      if (!isAdmin && !staffId) return out(401, { error: 'Please sign in again.' });
      if (b.op === 'hrset') {
        if (!isAdmin) return out(403, { error: 'Only the Admin can do this.' });
        const id = String(b.id || ''), d = b.data && typeof b.data === 'object' ? b.data : null;
        if (!id || !d) return out(400, { error: 'Invalid data.' });
        const KEYS = ['jd', 'dob', 'sal', 'lr', 'nr', 'ad', 'ec', 'ecp', 'nt', 'corr', 'rev', 'rem', 'inc'], clean = {};
        for (const k of KEYS) if (k in d) clean[k] = d[k];
        if (JSON.stringify(clean).length > 150000) return out(400, { error: 'Too much data.' });
        const old = JSON.parse(await redis('HGET', 'hr', id) || '{}');
        await redis('HSET', 'hr', id, JSON.stringify(Object.assign(old, clean)));
        try { await redis('SET', 'bk:hr:latest', JSON.stringify(await redis('HGETALL', 'hr'))); } catch (e) {}
        return out(200, {});
      }
      const hr = toMap(await redis('HGETALL', 'hr') || []), hrAll = {};
      for (const k in hr) { try { hrAll[k] = JSON.parse(hr[k]); } catch (e) {} }
      if (isAdmin) return out(200, { hr: hrAll });
      const a = toMap(await redis('HGETALL', 'ob') || []), st = {};
      for (const k in a) if (k.indexOf('staff/') === 0) { try { st[k.slice(6)] = JSON.parse(a[k]); } catch (e) {} }
      const me = st[staffId]; if (!me || me.active === false) return out(403, { error: 'Not allowed.' });
      const direct = Object.keys(st).filter(i => st[i].sup === staffId), ok = new Set(direct);
      if (me.role === 'md') Object.keys(st).forEach(i => { if (direct.includes(st[i].sup)) ok.add(i); });
      const res = {};
      ok.forEach(i => { if (hrAll[i]) { const r = Object.assign({}, hrAll[i]); delete r.sal; delete r.nt; delete r.inc; res[i] = r; } });
      if (hrAll[staffId]) { const r = {}; SELF.forEach(k => { if (k in hrAll[staffId]) r[k] = hrAll[staffId][k]; }); res[staffId] = r; } // own details only: no notes, remarks or reviews
      return out(200, { hr: res });
    }
    if (b.op === 'visit') { // public visitor counter: one count for every visit (page load)
      const day = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
      const total = await redis('INCR', 'visits:total'), today = await redis('INCR', 'visits:' + day);
      await redis('EXPIRE', 'visits:' + day, 60 * 86400);
      return out(200, { total, today });
    }
    if (b.op === 'golive') { // one-time go-live cleanup: removes ALL tasks, task notifications, attendance and movement. Staff, profiles, HR, leads, website content stay untouched.
      if (!isAdmin) return out(403, { error: 'Only the Admin can do this.' });
      const okeys = (await redis('HKEYS', 'ob')).filter(k => k.startsWith('tasks/') || k.startsWith('notes/')), akeys = await redis('HKEYS', 'att');
      const counts = { tasks: okeys.filter(k => k[0] === 't').length, notes: okeys.filter(k => k[0] === 'n').length, attendance: akeys.length };
      if (b.dry) return out(200, { counts });
      if (String(b.confirm || '') !== 'GO LIVE') return out(400, { error: 'Confirmation text did not match.' });
      const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
      await snap(await redis('HGETALL', 'ob'), 'prelive'); // safety copy of everything in ob (kept 60 days)
      const att = akeys.length ? await redis('HGETALL', 'att') : []; if (att.length) await redis('SET', 'bk:att:prelive-' + stamp, JSON.stringify(att), 'EX', 60 * 86400);
      for (let i = 0; i < okeys.length; i += 200) await redis('HDEL', 'ob', ...okeys.slice(i, i + 200));
      for (let i = 0; i < akeys.length; i += 200) await redis('HDEL', 'att', ...akeys.slice(i, i + 200));
      return out(200, { removed: counts });
    }
    if (['bklist', 'bkfull', 'bkrestore'].includes(b.op)) {
      if (!isAdmin) return out(403, { error: 'Only the Admin can do this.' });
      if (b.op === 'bklist') return out(200, { list: await redis('LRANGE', 'bk:idx', 0, -1) });
      if (b.op === 'bkfull') {
        const [ob, lead, att, hr] = await Promise.all(['ob', 'lead', 'att', 'hr'].map(k => redis('HGETALL', k)));
        return out(200, { app: 'obelisk-backup', v: 1, at: new Date().toISOString(), ob: toMap(ob), lead: toMap(lead), att: toMap(att), hr: toMap(hr || []) });
      }
      let src = null;
      if (b.key) { const s = await redis('GET', String(b.key)); if (!s) return out(404, { error: 'That backup was not found.' }); src = { ob: toMap(JSON.parse(s)) }; }
      else if (b.full && b.full.app === 'obelisk-backup') src = b.full;
      else return out(400, { error: 'This is not an Obelisk backup file.' });
      await snap(await redis('HGETALL', 'ob'), 'prerestore'); // safety copy of what is there right now
      const counts = {};
      for (const h of ['ob', 'lead', 'att', 'hr']) {
        const m = src[h] || {}, flat = []; for (const f in m) { if (typeof m[f] === 'string') flat.push(f, m[f]); }
        for (let i = 0; i < flat.length; i += 400) await redis('HSET', h, ...flat.slice(i, i + 400));
        counts[h] = flat.length / 2;
      }
      return out(200, { restored: counts }); // restore only adds or replaces records; it never deletes anything
    }
    if (b.op === 'img') {
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.data) || b.data.length > 900000) return out(400, { error: 'Image is too large.' });
      const id = 'img_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await redis('SET', 'img:' + id, b.data); return out(200, { id });
    }
    if (!OPEN.includes(b.col) && !(isAdmin && ADMIN.includes(b.col))) return out(403, { error: 'Only the Admin can do this.' });
    if (b.col === 'prof' && !isAdmin) { // a person may change only their own contact details, never the designation
      const uid = AUTH.check(req.headers['x-staff'] || '');
      if (!uid || uid !== b.id || b.op === 'delete') return out(403, { error: 'You can edit only your own profile.' });
      const src = b.data && typeof b.data === 'object' ? b.data : {}, clean = {};
      for (const k of ['name', 'email', 'ph', 'pic', 'g']) if (k in src) clean[k] = String(src[k] == null ? '' : src[k]).slice(0, 400);
      b.data = clean;
    }
    const f = b.col + '/' + b.id;
    if (b.col === 'staff' && b.op !== 'delete') {
      const a = await redis('HGETALL', 'ob'), norm = v => String(v || '').trim().toLowerCase();
      for (let i = 0; i < a.length; i += 2) {
        if (a[i] === f || a[i].indexOf('staff/') !== 0) continue;
        const o = JSON.parse(a[i + 1]);
        for (const k of ['sid', 'un']) if (b.data[k] && norm(o[k]) === norm(b.data[k])) return out(409, { error: (k === 'sid' ? 'Staff ID ' : 'User Name ') + b.data[k] + ' is already in use.' });
      }
    }
    if (b.col === 'tasks' && b.op !== 'delete' && b.data) {
      // Remarks are permanent: earlier remarks are always kept, new ones are added with the next number, nobody can remove or rewrite them.
      const prev = JSON.parse(await redis('HGET', 'ob', f) || '{}'), pl = String(prev.remark || '').split('\n').filter(Boolean), strip = l => l.replace(/^R\d+\.\s/, '');
      if (typeof b.data.remark === 'string' || (b.op === 'set' && pl.length)) {
        const have = new Set(pl.map(strip)), add = String(b.data.remark || '').split('\n').filter(Boolean).filter(l => !have.has(strip(l)));
        let n = pl.length; b.data.remark = [...pl, ...add.map(l => 'R' + (++n) + '. ' + strip(l))].join('\n');
      }
    }
    if (b.col === 'tasks' && b.op !== 'delete' && b.data.hist) {
      const prev = JSON.parse(await redis('HGET', 'ob', f) || '{}'), seen = new Map();
      [...(prev.hist || []), ...b.data.hist].forEach(h => seen.set(JSON.stringify(h), h));
      b.data.hist = [...seen.values()].sort((x, y) => x.t - y.t);
    }
    if (b.op === 'delete') await redis('HDEL', 'ob', f);
    else if (b.op === 'set') await redis('HSET', 'ob', f, JSON.stringify(b.data));
    else {
      const old = await redis('HGET', 'ob', f); if (!old) return out(404, { error: 'Record not found' });
      await redis('HSET', 'ob', f, JSON.stringify(Object.assign(JSON.parse(old), b.data)));
    }
    try { // after every change: keep a rolling 'latest' copy; plus one dated snapshot at most every 5 minutes
      const all = await redis('HGETALL', 'ob'); await redis('SET', 'bk:latest', JSON.stringify(all));
      if (await redis('SET', 'bk:w', '1', 'NX', 'EX', 300)) await snap(all, 'auto');
    } catch (e) {}
    out(200, {});
  } catch (e) { out(500, { error: e.message }); }
};
