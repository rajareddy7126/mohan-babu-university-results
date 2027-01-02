const crypto = require('crypto');
const { list, put } = require('@vercel/blob');
function sha(s) { return crypto.createHash('sha256').update(String(s)).digest('hex'); }
function uniq() { return Date.now() + '-' + Math.random().toString(36).slice(2, 8); }
async function loadData() {
  try {
    const listed = await list({ prefix: 'admin-data/', limit: 1000 });
    const blobs = (listed.blobs || []).slice().sort(function (a, b) { return new Date(b.uploadedAt) - new Date(a.uploadedAt); });
    if (!blobs.length) return {};
    const res = await fetch(blobs[0].url, { cache: 'no-store' });
    if (!res.ok) return {};
    return JSON.parse(await res.text());
  } catch (e) { return {}; }
}
async function saveData(d) {
  await put('admin-data/' + uniq() + '.json', JSON.stringify(d), { access: 'public', addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Method not allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const action = body.action || 'save';
  let data = await loadData();
  const expected = data.authHash || sha(String(process.env.ADMIN_PASSWORD || 'admin123').trim());
  const supplied = sha(String(body.password || '').trim());
  const ok = supplied.length === expected.length && crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  if (!ok) { res.status(401).json({ ok: false, error: 'Wrong password' }); return; }
  try {
    if (action === 'verify') { res.status(200).json({ ok: true }); return; }
    if (action === 'saveSettings') {
      const presets = ['default', 'blue', 'green', 'purple', 'orange', 'pink', 'bw', 'custom'];
      const presetColors = {
        default: { accent: '#b91c1c', navy: '#16294d' },
        blue:    { accent: '#2563eb', navy: '#1e3a5f' },
        green:   { accent: '#15803d', navy: '#14532d' },
        purple:  { accent: '#7c3aed', navy: '#4c1d95' },
        orange:  { accent: '#ea580c', navy: '#7c2d12' },
        pink:    { accent: '#db2777', navy: '#831843' },
        bw:      { accent: '#111827', navy: '#000000' }
      };
      function validColor(c, fallback) {
        c = String(c || '').trim();
        return /^#[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : fallback;
      }
      const incoming = body.settings || {};
      const preset = presets.indexOf(incoming.preset) !== -1 ? incoming.preset : 'default';
      const cur = data.settings || {};
      const settings = {
        preset,
        accent: validColor(incoming.accent, (presetColors[preset] || presetColors.default).accent),
        navy: validColor(incoming.navy, (presetColors[preset] || presetColors.default).navy),
        title: String(incoming.title || '').trim().slice(0, 80),
        subtitle: String(incoming.subtitle || '').trim().slice(0, 120),
        notice: String(incoming.notice || '').trim().slice(0, 500),
        themeImageUrl: cur.themeImageUrl || '',
        adminBgUrl: cur.adminBgUrl || ''
      };
      async function uploadImage(b64, prefix) {
        if (!b64 || typeof b64 !== 'string') return null;
        if (b64.length > 4000000) throw new Error('Image too large — please use a smaller photo');
        const buf = Buffer.from(b64.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64');
        if (!buf.length) return null;
        const up = await put(prefix + uniq() + '.jpg', buf, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg' });
        return up.url;
      }
      if (incoming.removeThemeImage) settings.themeImageUrl = '';
      else if (incoming.themeImageBase64) {
        const u = await uploadImage(incoming.themeImageBase64, 'theme/home-');
        if (u) settings.themeImageUrl = u;
      }
      if (incoming.removeAdminBg) settings.adminBgUrl = '';
      else if (incoming.adminBgBase64) {
        const u = await uploadImage(incoming.adminBgBase64, 'theme/admin-bg-');
        if (u) settings.adminBgUrl = u;
      }
      data.settings = settings;
      data.seeded = true;
      await saveData(data);
      res.status(200).json({ ok: true, settings }); return;
    }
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
        const up = await put('blocked/' + roll + '-' + uniq() + '.jpg', Buffer.from(body.posterBase64, 'base64'), { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg' });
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
