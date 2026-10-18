require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const pool = require('./db');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET manquant dans .env');
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Le serveur fonctionne ✅' });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/lessons'));
app.use('/api', require('./routes/posts'));
app.use('/api', require('./routes/teachers'));
app.use('/api', require('./routes/upload'));
app.use('/api', require('./routes/groups'));
app.use('/api', require('./routes/ai'));
app.use('/api', require('./routes/exercises'));
app.use('/api', require('./routes/profile'));
app.use('/', require('./routes/seo'));

// ---------- WebSocket (chat en temps réel) ----------
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Authentification du socket avec le token JWT
io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    next();
  } catch (e) {
    next(new Error('Token invalide'));
  }
});

io.on('connection', (socket) => {
  // Rejoindre la "salle" d'un groupe (si membre)
  socket.on('join', async (groupId) => {
    try {
      const m = await pool.query(
        'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
        [groupId, socket.user.id]
      );
      if (m.rows.length > 0) socket.join('group:' + groupId);
    } catch (err) {
      console.error(err);
    }
  });

  // Envoyer un message
  socket.on('message', async ({ groupId, content } = {}) => {
    try {
      if (!content || !content.trim()) return;

      const m = await pool.query(
        'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
        [groupId, socket.user.id]
      );
      if (m.rows.length === 0) return;

      const saved = await pool.query(
        'INSERT INTO messages (group_id, user_id, content) VALUES ($1, $2, $3) RETURNING id, created_at',
        [groupId, socket.user.id, content.trim()]
      );
      const u = await pool.query('SELECT full_name FROM users WHERE id = $1', [socket.user.id]);

      io.to('group:' + groupId).emit('message', {
        id: saved.rows[0].id,
        group_id: groupId,
        user_id: socket.user.id,
        author_name: u.rows[0].full_name,
        content: content.trim(),
        created_at: saved.rows[0].created_at,
      });
    } catch (err) {
      console.error(err);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});