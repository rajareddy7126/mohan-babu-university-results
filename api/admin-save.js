const crypto = require('crypto');
const { get, put } = require('@vercel/blob');
function sha(s) { return crypto.createHash('sha256').update(String(s)).digest('hex'); }
async function loadData() {
  try {
    const r = await get('admin-data.json', { access: 'public', useCache: false });
    if (!r || !r.stream) return {};
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { return {}; }
}
async function saveData(d) {
  await put('admin-data.json', JSON.stringify(d), { access: 'public', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Method not allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const action = body.action || 'save';
  let data = await loadData();
  const expected = data.authHash || sha(process.env.ADMIN_PASSWORD || 'admin123');
  const supplied = sha(body.password || '');
  const ok = supplied.length === expected.length && crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  if (!ok) { res.status(401).json({ ok: false, error: 'Wrong password' }); return; }
  try {
    if (action === 'verify') { res.status(200).json({ ok: true }); return; }
    if (action === 'changePassword') {
      const nw = String(body.newPassword || '');
      if (nw.length < 6) { res.status(400).json({ ok: false, error: 'New password too short' }); return; }
      data.authHash = sha(nw); data.seeded = true;
      await saveData(data);
      res.status(200).json({ ok: true }); return;
    }
    const roll = String(body.roll || '').toUpperCase().trim();
    if (!roll) { res.status(400).json({ ok: false, error: 'Roll number required' }); return; }
    const authHash = data.authHash;
    data.overrides = data.overrides || {};
    data.blocked = data.blocked || {};
    if (body.student) {
      data.overrides[roll] = { n: String(body.student.n || ''), c: String(body.student.c || ''), g: String(body.student.g || ''), p: body.student.p ? 1 : 0 };
    }
    let posterUrl = null;
    if (body.blocked) {
      posterUrl = (data.blocked[roll] || {}).posterUrl || null;
      if (body.posterBase64) {
        const up = await put('blocked/' + roll + '.jpg', Buffer.from(body.posterBase64, 'base64'), { access: 'public', allowOverwrite: true, addRandomSuffix: false, contentType: 'image/jpeg' });
        posterUrl = up.url;
      }
      data.blocked[roll] = { msg: String(body.message || ''), posterUrl };
    } else {
      delete data.blocked[roll];
    }
    data.seeded = true;
    if (authHash) data.authHash = authHash;
    await saveData(data);
    res.status(200).json({ ok: true, posterUrl });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: String((e && e.message) || e) });
  }
};
