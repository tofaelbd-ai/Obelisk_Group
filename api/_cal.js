// Office calendar and office-time rules, shared by api/cal.js and api/att.js (not a route: the name starts with an underscore).
const A = require('./_auth.js');
// Government of Bangladesh holidays 2027 (Ministry of Public Administration list, 5 Nov 2026).
// t: G = general holiday, E = executive order. m: 1 = depends on the moon, the date can change.
const GOV = {
  '2027-01-24': [['Shab-e-Barat', 'শবে বরাত', 'E', 1]],
  '2027-02-21': [["Shaheed Day & International Mother Language Day", 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস', 'G', 0]],
  '2027-03-05': [['Jumatul Bida', 'জুমাতুল বিদা', 'G', 0]],
  '2027-03-07': [['Shab-e-Qadr', 'শবে কদর', 'E', 1]],
  '2027-03-08': [['Eid-ul-Fitr holiday', 'ঈদুল ফিতরের ছুটি', 'E', 1]],
  '2027-03-09': [['Eid-ul-Fitr holiday', 'ঈদুল ফিতরের ছুটি', 'E', 1]],
  '2027-03-10': [['Eid-ul-Fitr', 'ঈদুল ফিতর', 'G', 1]],
  '2027-03-11': [['Eid-ul-Fitr holiday', 'ঈদুল ফিতরের ছুটি', 'E', 1]],
  '2027-03-12': [['Eid-ul-Fitr holiday', 'ঈদুল ফিতরের ছুটি', 'E', 1]],
  '2027-03-26': [['Independence & National Day', 'স্বাধীনতা ও জাতীয় দিবস', 'G', 0]],
  '2027-04-13': [['Chaitra Sankranti (3 hill districts only)', 'চৈত্র সংক্রান্তি (শুধু তিন পার্বত্য জেলা)', 'G', 0]],
  '2027-04-14': [['Bengali New Year', 'বাংলা নববর্ষ', 'E', 0]],
  '2027-05-01': [['May Day', 'মে দিবস', 'G', 0]],
  '2027-05-15': [['Eid-ul-Azha holiday', 'ঈদুল আজহার ছুটি', 'E', 1]],
  '2027-05-16': [['Eid-ul-Azha holiday', 'ঈদুল আজহার ছুটি', 'E', 1]],
  '2027-05-17': [['Eid-ul-Azha', 'ঈদুল আজহা', 'G', 1]],
  '2027-05-18': [['Eid-ul-Azha holiday', 'ঈদুল আজহার ছুটি', 'E', 1]],
  '2027-05-19': [['Eid-ul-Azha holiday', 'ঈদুল আজহার ছুটি', 'E', 1]],
  '2027-05-20': [['Buddha Purnima', 'বুদ্ধ পূর্ণিমা', 'G', 1], ['Eid-ul-Azha holiday', 'ঈদুল আজহার ছুটি', 'E', 1]],
  '2027-06-16': [['Ashura', 'আশুরা', 'E', 1]],
  '2027-08-05': [['July Mass Uprising Day', 'জুলাই গণ-অভ্যুত্থান দিবস', 'G', 0]],
  '2027-08-15': [['Eid-e-Miladunnabi', 'ঈদে মিলাদুন্নবী (সা.)', 'G', 1]],
  '2027-08-25': [['Janmashtami', 'জন্মাষ্টমী', 'G', 0]],
  '2027-10-09': [['Durga Puja (Maha Nabami)', 'দুর্গাপূজা (মহানবমী)', 'E', 0]],
  '2027-10-10': [['Durga Puja (Bijoya Dashami)', 'দুর্গাপূজা (বিজয়া দশমী)', 'G', 0]],
  '2027-11-07': [['National Revolution & Solidarity Day', 'জাতীয় বিপ্লব ও সংহতি দিবস', 'G', 0]],
  '2027-12-16': [['Victory Day', 'বিজয় দিবস', 'G', 0]],
  '2027-12-25': [['Christmas Day', 'বড়দিন', 'G', 0]]
};
const WEEKLY = 2; // Tuesday
const RULE_FROM = '2027-01-03'; // late rules start here; 2 Jan 2027 is never counted because the system started at midday
// Minutes after midnight, Bangladesh time. grace: last IN minute that is not late. cut: an IN after this needs the supervisor's approval; it counts as late until approved.
const HOURS = { normal: { start: 570, grace: 585, cut: 630, end: 1110 }, friday: { start: 600, grace: 600, cut: 630, end: 1110 } };
const wd = d => new Date(d + 'T00:00:00Z').getUTCDay();
const hours = d => wd(d) === 5 ? HOURS.friday : HOURS.normal;
const minOf = ms => Math.floor(((ms + 6 * 3600e3) % 864e5) / 60000);
const FIELD = 'cal/days'; // kept in the 'att' hash so that "Download full backup" and Restore include it
const load = async () => { const v = await A.redis('HGET', 'att', FIELD); return v ? JSON.parse(v) : {}; };
const save = o => A.redis('HSET', 'att', FIELD, JSON.stringify(o));
// What a date is for Obelisk. Order: Admin's own decision for the day, an allowed government holiday, the weekly holiday, working day.
function dayInfo(d, ov) {
  const o = (ov || {})[d] || {}, g = GOV[d];
  if (o.day === 'work') return { off: false, kind: 'work', name: 'Working day (set by Admin)' };
  if (o.day === 'off') return { off: true, kind: 'own', name: o.name || 'Obelisk holiday' };
  if (g && o.gov === 'allow') return { off: true, kind: 'gov', name: g.map(x => x[0]).join(' / ') };
  if (wd(d) === WEEKLY) return { off: true, kind: 'week', name: 'Weekly holiday (Tuesday)' };
  return { off: false, kind: 'work', name: '' };
}
/* Office-time check of one day.
   on = in time; await = still to complete the day; made = late time made up after 6:30 PM; late = counted late;
   early = left before 6:30 PM; noout = no OUT recorded; off = came on a holiday; waived = removed by supervisor/Admin. */
function timing(first, lastOut, date, today, now, ov, ap) {
  if (!first || date < RULE_FROM) return null;
  const di = dayInfo(date, ov); if (di.off) return { state: 'off', name: di.name, late: 0 };
  const h = hours(date), m = minOf(first.t), late = m > h.grace ? m - h.start : 0, perm = m > h.cut, need = h.end + (perm ? 0 : late);
  const r = { state: '', late, need, start: h.start, why: '' }, out = lastOut ? minOf(lastOut.t) : null;
  if (perm) { r.state = 'late'; r.why = 'after'; }
  else if (out !== null && out >= need) r.state = late ? 'made' : 'on';
  else if (date === today && (!lastOut || minOf(now) < need)) r.state = 'await';
  else if (!lastOut) { r.state = late ? 'late' : 'noout'; r.why = 'noout'; }
  else { r.state = late ? 'late' : 'early'; r.why = 'short'; r.left = out; }
  const a = ap && ap.late;
  if (a && ['late', 'early', 'noout'].includes(r.state)) { Object.assign(r, { by: a.by, at: a.at, note: a.note || '', was: r.state }); if (a.status === 'Approved') r.state = 'waived'; else r.kept = true; }
  return r;
}
module.exports = { GOV, WEEKLY, RULE_FROM, HOURS, hours, load, save, dayInfo, timing, minOf };
