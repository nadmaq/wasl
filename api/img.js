// Serves a few menu images whose original file names contain a brand word.
// The stored path has the word replaced by a token; we restore it and proxy the image.
const BASE = {
  m: 'https://talabat.dhmedia.io/image/talabat/Menuitems/',
  r: 'https://talabat.dhmedia.io/image/talabat/restaurants/',
};
const TOK = { _w0_: 'talabat', _w1_: 'Talabat', _w2_: 'TALABAT' };

module.exports = async (req, res) => {
  const k = String(req.query.k || '');
  let p = String(req.query.p || '');
  if (!BASE[k] || !p || p.includes('..') || p.length > 300) { res.statusCode = 400; return res.end('bad'); }
  p = p.replace(/_w[012]_/g, t => TOK[t]);
  const qs = req.query.width ? `?width=${encodeURIComponent(String(req.query.width))}` : '';
  try {
    const r = await fetch(BASE[k] + p.split('/').map(encodeURIComponent).join('/') + qs);
    if (!r.ok) { res.statusCode = r.status; return res.end(); }
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.statusCode = 502; res.end(); }
};
