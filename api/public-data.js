const { get } = require('@vercel/blob');
let branchNames = {};
try { branchNames = require('../branch-names.json'); } catch (e) {}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await get('admin-data.json', { access: 'public', useCache: false });
    if (!r || !r.stream) { res.status(200).json({ overrides: {}, blocked: {}, branchNames }); return; }
    const text = await new Response(r.stream).text();
    const d = JSON.parse(text);
    delete d.authHash;
    d.branchNames = branchNames;
    res.status(200).json(d);
  } catch (e) {
    res.status(200).json({ overrides: {}, blocked: {}, branchNames });
  }
};
