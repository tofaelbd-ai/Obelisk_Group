// Download of the Team Portal User Guide: signed-in staff and admin only.
const A = require('./_auth');
module.exports = (req, res) => {
  const admin = A.isAdmin(req), uid = admin ? 'admin' : A.check(req.headers['x-staff'] || '');
  if (!uid) { res.statusCode = 401; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"Please sign in to the Team Portal to download the guide."}'); }
  const pdf = Buffer.from(require('./_guidepdf'), 'base64');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Obelisk_Team_Portal_User_Guide.pdf"');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Length', pdf.length);
  res.end(pdf);
};
