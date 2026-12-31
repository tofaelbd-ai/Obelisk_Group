// Shared helpers for the data and lead APIs (not a route: file name starts with an underscore).
const crypto = require('crypto');
const find = end => process.env[Object.keys(process.env).find(k => k.endsWith(end))];
const URL_ = find('KV_REST_API_URL') || find('UPSTASH_REDIS_REST_URL');
const TOKEN = find('KV_REST_API_TOKEN') || find('UPSTASH_REDIS_REST_TOKEN');
async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
const secret = () => process.env.LEAD_SECRET || crypto.createHash('sha256').update('obelisk|' + (process.env.ADMIN_PASSWORD || '') + '|' + TOKEN).digest('hex');
const b64 = s => Buffer.from(s).toString('base64url');
const mac = s => crypto.createHmac('sha256', secret()).update(s).digest('base64url');
const mint = (uid, hours = 12) => { const p = b64(uid + '|' + (Date.now() + hours * 3600e3)); return p + '.' + mac(p); };
function check(tok) {
  if (!tok || tok.indexOf('.') < 0) return '';
  const [p, m] = tok.split('.'); const good = mac(p);
  if (m.length !== good.length || !crypto.timingSafeEqual(Buffer.from(m), Buffer.from(good))) return '';
  const [uid, exp] = Buffer.from(p, 'base64url').toString().split('|');
  return Date.now() < +exp ? uid : '';
}
const isAdmin = req => { const pw = process.env.ADMIN_PASSWORD; return !!pw && decodeURIComponent(req.headers['x-admin'] || '') === pw; };
module.exports = { redis, mint, check, isAdmin, ok: () => !!URL_ && !!TOKEN };
