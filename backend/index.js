require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Le serveur fonctionne ✅' });
});
// Routes d'authentification
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/lessons'));
app.use('/api', require('./routes/posts'));
app.use('/api', require('./routes/teachers'));
const PORT = process.env.PORT || 3000;
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', require('./routes/upload'));
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});