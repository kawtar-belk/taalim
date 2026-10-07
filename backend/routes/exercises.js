const express = require('express');
const pool = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Liste des exercices d'une matière (SANS la bonne réponse)
router.get('/exercises', requireAuth, async (req, res) => {
  try {
    const sid = parseInt(req.query.subject_id, 10);
    if (Number.isNaN(sid)) return res.status(400).json({ message: 'subject_id invalide' });
    const r = await pool.query(
      `SELECT e.id, e.question, e.options,
              a.chosen_index, a.is_correct,
              CASE WHEN a.user_id IS NOT NULL THEN e.correct_index END AS correct_index,
              CASE WHEN a.user_id IS NOT NULL THEN e.explanation END AS explanation
       FROM exercises e
       LEFT JOIN exercise_attempts a ON a.exercise_id = e.id AND a.user_id = $2
       WHERE e.subject_id = $1 ORDER BY e.id`,
      [sid, req.user.id]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Ajouter un exercice (enseignant)
router.post('/exercises', requireAuth, requireRole('teacher'), async (req, res) => {
  try {
    const { subject_id, question, options, correct_index, explanation } = req.body;
    if (!subject_id || !question || !Array.isArray(options) || options.length < 2
        || !Number.isInteger(correct_index) || correct_index < 0 || correct_index >= options.length) {
      return res.status(400).json({ message: 'Données invalides' });
    }
    const r = await pool.query(
      `INSERT INTO exercises (subject_id, teacher_id, question, options, correct_index, explanation)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [subject_id, req.user.id, question.trim(), JSON.stringify(options), correct_index, explanation || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Répondre (une seule fois par exercice)
router.post('/exercises/:id/answer', requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const chosen = req.body.chosen_index;
    const ex = await pool.query('SELECT correct_index, explanation, options FROM exercises WHERE id = $1', [id]);
    if (ex.rows.length === 0) return res.status(404).json({ message: 'Introuvable' });
    const e = ex.rows[0];
    if (!Number.isInteger(chosen) || chosen < 0 || chosen >= e.options.length) {
      return res.status(400).json({ message: 'Choix invalide' });
    }
    const ok = chosen === e.correct_index;
    await pool.query(
      `INSERT INTO exercise_attempts (user_id, exercise_id, chosen_index, is_correct)
       VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [req.user.id, id, chosen, ok]
    );
    res.json({ is_correct: ok, correct_index: e.correct_index, explanation: e.explanation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;