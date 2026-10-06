const express = require('express');
const pool = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// ---------- NIVEAUX ----------
router.get('/levels', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM levels ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- MATIÈRES (d'un niveau) ----------
// Exemple : GET /api/subjects?level_id=3
router.get('/subjects', async (req, res) => {
  try {
    const { level_id } = req.query;
    const result = level_id
      ? await pool.query('SELECT * FROM subjects WHERE level_id = $1 ORDER BY id', [level_id])
      : await pool.query('SELECT * FROM subjects ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- AJOUTER UNE MATIÈRE (enseignant) ----------
router.post('/subjects', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { level_id, name } = req.body;
    if (!level_id || !name) {
      return res.status(400).json({ message: 'level_id et name sont obligatoires' });
    }
    const result = await pool.query(
      'INSERT INTO subjects (level_id, name) VALUES ($1, $2) RETURNING *',
      [level_id, name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- LEÇONS (d'une matière) ----------
// Exemple : GET /api/lessons?subject_id=1
router.get('/lessons', async (req, res) => {
  try {
    const { subject_id } = req.query;
    const result = subject_id
      ? await pool.query('SELECT * FROM lessons WHERE subject_id = $1 ORDER BY id', [subject_id])
      : await pool.query('SELECT * FROM lessons ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- UNE SEULE LEÇON ----------
router.get('/lessons/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM lessons WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Leçon introuvable' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- AJOUTER UNE LEÇON (enseignant) ----------
router.post('/lessons', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { subject_id, title, summary, video_url, pdf_url } = req.body;
    if (!subject_id || !title) {
      return res.status(400).json({ message: 'subject_id et title sont obligatoires' });
    }
    const result = await pool.query(
      `INSERT INTO lessons (subject_id, teacher_id, title, summary, video_url, pdf_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [subject_id, req.user.id, title, summary, video_url, pdf_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});
// ---------- LEÇON TERMINÉE ? ----------
router.get('/lessons/:id/progress', requireAuth, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT 1 FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2',
      [req.user.id, req.params.id]
    );
    res.json({ completed: r.rows.length > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- MARQUER TERMINÉE / ANNULER (bascule) ----------
router.post('/lessons/:id/progress', requireAuth, async (req, res) => {
  try {
    const del = await pool.query(
      'DELETE FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2',
      [req.user.id, req.params.id]
    );
    let completed = false;
    if (del.rowCount === 0) {
      await pool.query(
        'INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2)',
        [req.user.id, req.params.id]
      );
      completed = true;
    }
    res.json({ completed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});
module.exports = router;