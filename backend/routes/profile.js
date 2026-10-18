const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const FIELDS = 'id, full_name, email, role, avatar_url, bio, specialty, study_level';

// Mon profil
router.get('/me', requireAuth, async (req, res) => {
  try {
    const r = await pool.query(`SELECT ${FIELDS} FROM users WHERE id = $1`, [req.user.id]);
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Modifier mon profil
router.put('/me', requireAuth, async (req, res) => {
  try {
    const { full_name, bio, avatar_url, specialty, study_level } = req.body;
    const r = await pool.query(
      `UPDATE users SET
         full_name = COALESCE(NULLIF($1, ''), full_name),
         bio = COALESCE($2, bio),
         avatar_url = COALESCE($3, avatar_url),
         specialty = COALESCE($4, specialty),
         study_level = COALESCE($5, study_level)
       WHERE id = $6
       RETURNING ${FIELDS}`,
      [
        full_name ? full_name.trim() : null,
        bio ?? null,
        avatar_url ?? null,
        specialty ?? null,
        study_level ?? null,
        req.user.id,
      ]
    );
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Changer l'email (mot de passe actuel obligatoire)
router.put('/me/email', requireAuth, async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const current = req.body.current_password || '';
    if (!email.includes('@')) return res.status(400).json({ message: 'Email invalide' });

    const u = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!(await bcrypt.compare(current, u.rows[0].password_hash))) {
      return res.status(401).json({ message: 'Mot de passe actuel incorrect' });
    }
    const exists = await pool.query('SELECT id FROM users WHERE email = $1 AND id <> $2', [email, req.user.id]);
    if (exists.rows.length > 0) return res.status(409).json({ message: 'Cet email est déjà utilisé' });

    const r = await pool.query(`UPDATE users SET email = $1 WHERE id = $2 RETURNING ${FIELDS}`, [email, req.user.id]);
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Changer le mot de passe
router.put('/me/password', requireAuth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!new_password || new_password.length < 8) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères' });
    }
    const u = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!(await bcrypt.compare(current_password || '', u.rows[0].password_hash))) {
      return res.status(401).json({ message: 'Mot de passe actuel incorrect' });
    }
    const hash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ message: 'Mot de passe modifié' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Profil public d'un enseignant (infos + ses cours)
router.get('/teachers/:id', requireAuth, async (req, res) => {
  try {
    const tid = parseInt(req.params.id, 10);
    if (Number.isNaN(tid)) return res.status(400).json({ message: 'Invalide' });
    const t = await pool.query(
      `SELECT u.id, u.full_name, u.avatar_url, u.bio, u.specialty,
              (SELECT COUNT(*) FROM follows WHERE teacher_id = u.id)::int AS followers_count,
              (SELECT ROUND(AVG(rating)::numeric, 1)::float FROM teacher_ratings WHERE teacher_id = u.id) AS rating,
              (SELECT COUNT(*) FROM teacher_ratings WHERE teacher_id = u.id)::int AS ratings_count,
              (SELECT rating FROM teacher_ratings WHERE teacher_id = u.id AND user_id = $2) AS my_rating,
              EXISTS (SELECT 1 FROM follows WHERE teacher_id = u.id AND follower_id = $2) AS following
       FROM users u WHERE u.id = $1 AND u.role = 'teacher'`,
      [tid, req.user.id]
    );
    if (t.rows.length === 0) return res.status(404).json({ message: 'Introuvable' });
    const lessons = await pool.query(
      `SELECT l.id, l.title, l.video_url, l.pdf_url, s.name AS subject_name
       FROM lessons l JOIN subjects s ON s.id = l.subject_id
       WHERE l.teacher_id = $1 ORDER BY l.created_at DESC`,
      [tid]
    );
    res.json({ ...t.rows[0], lessons: lessons.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Noter un enseignant (1 à 5)
router.post('/teachers/:id/rate', requireAuth, async (req, res) => {
  try {
    const rating = parseInt(req.body.rating, 10);
    const tid = parseInt(req.params.id, 10);
    if (!(rating >= 1 && rating <= 5) || Number.isNaN(tid)) {
      return res.status(400).json({ message: 'Note invalide' });
    }
    if (tid === req.user.id) return res.status(400).json({ message: 'Impossible' });
    await pool.query(
      `INSERT INTO teacher_ratings (teacher_id, user_id, rating) VALUES ($1, $2, $3)
       ON CONFLICT (teacher_id, user_id) DO UPDATE SET rating = EXCLUDED.rating`,
      [tid, req.user.id, rating]
    );
    const avg = await pool.query(
      'SELECT ROUND(AVG(rating)::numeric, 1)::float AS rating, COUNT(*)::int AS ratings_count FROM teacher_ratings WHERE teacher_id = $1',
      [tid]
    );
    res.json({ ...avg.rows[0], my_rating: rating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;