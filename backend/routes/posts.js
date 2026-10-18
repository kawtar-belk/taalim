const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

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

router.get('/posts', async (req, res) => {
  try {
    const user = optionalUser(req);
    const result = await pool.query(
      `SELECT p.id, p.title, p.content, p.created_at, p.attachment_url,
              u.full_name AS author_name,
              u.avatar_url AS author_avatar,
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

router.post('/posts', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { title, content, attachment_url } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Le contenu est obligatoire' });
    }
    const result = await pool.query(
      'INSERT INTO posts (author_id, title, content, attachment_url) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, title || null, content.trim(), attachment_url || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

router.post('/posts/:id/like', requireAuth, async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    if (Number.isNaN(postId)) return res.status(400).json({ message: 'Invalide' });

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

router.get('/posts/:id/comments', async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    if (Number.isNaN(postId)) return res.status(400).json({ message: 'Invalide' });

    const result = await pool.query(
      `SELECT c.id, c.content, c.created_at, u.full_name AS author_name
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1 ORDER BY c.created_at ASC`,
      [postId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

router.post('/posts/:id/comments', requireAuth, async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    if (Number.isNaN(postId)) return res.status(400).json({ message: 'Invalide' });

    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Commentaire vide' });
    }
    const result = await pool.query(
      'INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [postId, req.user.id, content.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

router.get('/posts/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalide' });

    const user = optionalUser(req);
    const r = await pool.query(
      `SELECT p.id, p.title, p.content, p.created_at, p.attachment_url,
              u.full_name AS author_name, u.avatar_url AS author_avatar,
              (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id)::int AS likes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id)::int AS comments_count,
              EXISTS (SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = $2) AS liked
       FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = $1`,
      [id, user ? user.id : null]
    );
    if (r.rows.length === 0) return res.status(404).json({ message: 'Introuvable' });
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;