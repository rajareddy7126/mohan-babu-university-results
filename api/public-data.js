const { list } = require('@vercel/blob');
let branchNames = {};
try { branchNames = require('../branch-names.json'); } catch (e) {}
async function loadLatest() {
  const listed = await list({ prefix: 'admin-data/', limit: 1000 });
  const blobs = (listed.blobs || []).slice().sort(function (a, b) { return new Date(b.uploadedAt) - new Date(a.uploadedAt); });
  if (!blobs.length) return {};
  const res = await fetch(blobs[0].url, { cache: 'no-store' });
  if (!res.ok) return {};
  return JSON.parse(await res.text());
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const d = await loadLatest();
    delete d.authHash;
    d.branchNames = branchNames;
    res.status(200).json(d);
  } catch (e) {
    res.status(200).json({ overrides: {}, blocked: {}, settings: {}, branchNames });
  }
};
