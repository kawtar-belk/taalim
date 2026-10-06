const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Lire le token s'il existe (sans bloquer) pour savoir si l'utilisateur a aimé
function optionalUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return null;
  }
}

// ---------- LISTE DES PUBLICATIONS ----------
router.get('/posts', async (req, res) => {
  try {
    const user = optionalUser(req);
    const result = await pool.query(
      `SELECT p.id, p.title, p.content, p.created_at,
              u.full_name AS author_name,
              (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id)::int AS likes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id)::int AS comments_count,
              EXISTS (SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = $1) AS liked
       FROM posts p
       JOIN users u ON u.id = p.author_id
       ORDER BY p.created_at DESC
       LIMIT 50`,
      [user ? user.id : null]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- PUBLIER (enseignant) ----------
router.post('/posts', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Le contenu est obligatoire' });
    }
    const result = await pool.query(
      'INSERT INTO posts (author_id, title, content) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, title || null, content.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- J'AIME / ANNULER (bascule) ----------
router.post('/posts/:id/like', requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const del = await pool.query(
      'DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2',
      [postId, req.user.id]
    );
    let liked = false;
    if (del.rowCount === 0) {
      await pool.query('INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2)', [postId, req.user.id]);
      liked = true;
    }
    const count = await pool.query('SELECT COUNT(*)::int AS n FROM post_likes WHERE post_id = $1', [postId]);
    res.json({ liked, likes_count: count.rows[0].n });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- COMMENTAIRES D'UN POST ----------
router.get('/posts/:id/comments', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.content, c.created_at, u.full_name AS author_name
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1 ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- AJOUTER UN COMMENTAIRE ----------
router.post('/posts/:id/comments', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Commentaire vide' });
    }
    const result = await pool.query(
      'INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, req.user.id, content.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;