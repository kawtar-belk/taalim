const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Mes groupes
router.get('/groups', requireAuth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT g.id, g.name, g.invite_code,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id)::int AS members_count
       FROM groups g
       JOIN group_members m ON m.group_id = g.id
       WHERE m.user_id = $1
       ORDER BY g.created_at DESC`,
      [req.user.id]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Créer un groupe
router.post('/groups', requireAuth, async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Nom obligatoire' });
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    const g = await pool.query(
      'INSERT INTO groups (name, invite_code, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, code, req.user.id]
    );
    await pool.query('INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)', [g.rows[0].id, req.user.id]);
    res.status(201).json(g.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Rejoindre avec un code
router.post('/groups/join', requireAuth, async (req, res) => {
  try {
    const code = (req.body.code || '').trim().toUpperCase();
    const g = await pool.query('SELECT * FROM groups WHERE invite_code = $1', [code]);
    if (g.rows.length === 0) return res.status(404).json({ message: 'Code invalide' });
    await pool.query(
      'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [g.rows[0].id, req.user.id]
    );
    res.json(g.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

// Historique des messages (membres seulement)
router.get('/groups/:id/messages', requireAuth, async (req, res) => {
  try {
    const gid = parseInt(req.params.id, 10);
    if (Number.isNaN(gid)) return res.status(400).json({ message: 'Groupe invalide' });

    const member = await pool.query(
      'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
      [gid, req.user.id]
    );
    if (member.rows.length === 0) return res.status(403).json({ message: 'Accès refusé' });

    const r = await pool.query(
      `SELECT m.id, m.user_id, m.content, m.created_at, u.full_name AS author_name
       FROM messages m JOIN users u ON u.id = m.user_id
       WHERE m.group_id = $1 ORDER BY m.created_at ASC LIMIT 200`,
      [gid]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du serveur' });
  }
});

module.exports = router;