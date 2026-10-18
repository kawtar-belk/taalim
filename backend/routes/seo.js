const express = require('express');
const pool = require('../db');

const router = express.Router();
const SITE_URL = process.env.SITE_URL || 'https://korapes.com';
const APP_URL = process.env.APP_URL || 'https://app.korapes.com';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// Empêche la fermeture de la balise <script> via le contenu
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

router.get('/p/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(404).send('Not found');

    const r = await pool.query(
      `SELECT p.id, p.title, p.content, p.created_at, p.attachment_url, u.full_name AS author
       FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = $1`,
      [id]
    );
    if (r.rows.length === 0) return res.status(404).send('Not found');

    const p = r.rows[0];
    const content = p.content || '';
    const headline = p.title || content.slice(0, 60) || 'منشور';
    const title = esc(headline);
    const desc = esc(content.slice(0, 160));
    const canonical = `${SITE_URL}/p/${p.id}`;   // URL publique indexée
    const appUrl = `${APP_URL}/p/${p.id}`;       // lien vers l'app (doit matcher linking)
    const isImg = p.attachment_url && /\.(jpg|jpeg|png|webp)$/i.test(p.attachment_url);

    res.set('Content-Type', 'text/html; charset=utf-8').send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | تعليم</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${canonical}">
  ${isImg ? `<meta property="og:image" content="${esc(p.attachment_url)}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${jsonLd({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    author: { '@type': 'Person', name: p.author },
    datePublished: p.created_at,
    mainEntityOfPage: canonical,
  })}</script>
</head>
<body>
  <article>
    <h1>${title}</h1>
    <p>${esc(p.author)}</p>
    <p>${esc(content)}</p>
  </article>
  <p><a href="${appUrl}">فتح في التطبيق</a></p>
</body>
</html>`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erreur');
  }
});

router.get('/sitemap.xml', async (req, res) => {
  try {
    const r = await pool.query('SELECT id, created_at FROM posts ORDER BY id DESC LIMIT 1000');
    const items = r.rows.map((p) =>
      `<url><loc>${SITE_URL}/p/${p.id}</loc><lastmod>${new Date(p.created_at).toISOString()}</lastmod></url>`
    ).join('');
    res.set('Content-Type', 'application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`
    );
  } catch (err) {
    console.error(err);
    res.status(500).send('Erreur');
  }
});

module.exports = router;