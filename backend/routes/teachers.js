const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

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

// ---------- LISTE DES ENSEIGNANTS ----------
router.get('/teachers', async (req, res) => {
  try {
    const user = optionalUser(req);
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.avatar_url, u.bio,
              (SELECT COUNT(*) FROM follows WHERE teacher_id = u.id)::int AS followers_count,
              (SELECT COUNT(*) FROM lessons WHERE teacher_id = u.id)::int AS lessons_count,
              (SELECT ROUND(AVG(rating)::numeric, 1)::float FROM teacher_ratings WHERE teacher_id = u.id) AS rating,
              (SELECT COUNT(*) FROM teacher_ratings WHERE teacher_id = u.id)::int AS ratings_count,
              COALESCE(NULLIF(u.specialty, ''), (SELECT string_agg(DISTINCT s.name, ', ') FROM lessons l JOIN subjects s ON s.id = l.subject_id WHERE l.teacher_id = u.id)) AS subjects,
              EXISTS (SELECT 1 FROM follows WHERE teacher_id = u.id AND follower_id = $1) AS following
       FROM users u
       WHERE u.role = 'teacher'
       ORDER BY followers_count DESC, u.full_name`,
      [user ? user.id : null]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- SUIVRE / NE PLUS SUIVRE (bascule) ----------
router.post('/teachers/:id/follow', requireAuth, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.id, 10);
    if (teacherId === req.user.id) {
      return res.status(400).json({ message: 'Tu ne peux pas te suivre toi-même' });
    }
    const del = await pool.query(
      'DELETE FROM follows WHERE follower_id = $1 AND teacher_id = $2',
      [req.user.id, teacherId]
    );
    let following = false;
    if (del.rowCount === 0) {
      await pool.query('INSERT INTO follows (follower_id, teacher_id) VALUES ($1, $2)', [req.user.id, teacherId]);
      following = true;
    }
    const count = await pool.query('SELECT COUNT(*)::int AS n FROM follows WHERE teacher_id = $1', [teacherId]);
    res.json({ following, followers_count: count.rows[0].n });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;