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

// ---------- ANNÉES D'UN CYCLE ----------
router.get('/grades', async (req, res) => {
  try {
    const { level_id } = req.query;
    const r = level_id
      ? await pool.query(
          `SELECT g.*, (SELECT COUNT(*) FROM subjects s WHERE s.grade_id = g.id)::int AS subjects_count
           FROM grades g WHERE g.level_id = $1 ORDER BY g.position`, [level_id])
      : await pool.query('SELECT * FROM grades ORDER BY level_id, position');
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- MATIÈRES ----------
router.get('/subjects', async (req, res) => {
  try {
    const { level_id, grade_id } = req.query;
    let r;
    if (grade_id) {
      r = await pool.query(
        `SELECT s.*, (SELECT COUNT(*) FROM lessons l WHERE l.subject_id = s.id)::int AS lessons_count
         FROM subjects s WHERE s.grade_id = $1 ORDER BY s.id`, [grade_id]);
    } else if (level_id) {
      r = await pool.query('SELECT * FROM subjects WHERE level_id = $1 ORDER BY id', [level_id]);
    } else {
      r = await pool.query('SELECT * FROM subjects ORDER BY id');
    }
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- AJOUTER UNE MATIÈRE (enseignant) ----------
router.post('/subjects', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { grade_id, name } = req.body;
    if (!grade_id || !name || !name.trim()) {
      return res.status(400).json({ message: 'grade_id et name sont obligatoires' });
    }
    const g = await pool.query('SELECT level_id FROM grades WHERE id = $1', [grade_id]);
    if (g.rows.length === 0) return res.status(400).json({ message: 'Année invalide' });
    const result = await pool.query(
      'INSERT INTO subjects (level_id, grade_id, name) VALUES ($1, $2, $3) RETURNING *',
      [g.rows[0].level_id, grade_id, name.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// ---------- LEÇONS ----------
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

// ---------- PROGRESSION ----------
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

// ---------- STATISTIQUES ----------
router.get('/me/stats', requireAuth, async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*)::int AS n FROM lessons');
    const done = await pool.query(
      'SELECT COUNT(*)::int AS n FROM lesson_progress WHERE user_id = $1',
      [req.user.id]
    );
    const following = await pool.query(
      'SELECT COUNT(*)::int AS n FROM follows WHERE follower_id = $1',
      [req.user.id]
    );
    const ex = await pool.query(
      'SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE is_correct)::int AS ok FROM exercise_attempts WHERE user_id = $1',
      [req.user.id]
    );
    const totalLessons = total.rows[0].n;
    const completed = done.rows[0].n;
    const fol = await pool.query('SELECT COUNT(*)::int AS n FROM follows WHERE teacher_id = $1', [req.user.id]);
    res.json({
      total_lessons: totalLessons,
      completed_lessons: completed,
      progress: totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0,
      following_count: following.rows[0].n,
      exercises_done: ex.rows[0].n,
      exercises_correct: ex.rows[0].ok,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;