// Team Portal User Guide: view (page images) and PDF download, for signed-in staff and admin only.
const A = require('./_auth');
module.exports = (req, res) => {
  const admin = A.isAdmin(req), uid = admin ? 'admin' : A.check(req.headers['x-staff'] || '');
  if (!uid) { res.statusCode = 401; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"Please sign in to the Team Portal to open the guide."}'); }
  const q = new URL(req.url, 'http://x').searchParams, pages = require('./_guidepages');
  res.setHeader('Cache-Control', 'private, no-store');
  if (q.get('n')) { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ pages: pages.length })); }
  if (q.get('p')) {
    const i = parseInt(q.get('p'), 10) - 1;
    if (!(i >= 0 && i < pages.length)) { res.statusCode = 404; return res.end(); }
    const img = Buffer.from(pages[i], 'base64');
    res.setHeader('Content-Type', 'image/png'); res.setHeader('Content-Length', img.length); return res.end(img);
  }
  const pdf = Buffer.from(require('./_guidepdf'), 'base64');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Obelisk_Team_Portal_User_Guide.pdf"');
  res.setHeader('Content-Length', pdf.length);
  res.end(pdf);
};
