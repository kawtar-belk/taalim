const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const allowed = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    // Nom aléatoire (jamais le nom d'origine) pour la sécurité
    const ext = allowed[file.mimetype] || '';
    cb(null, crypto.randomBytes(16).toString('hex') + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 Mo max
  fileFilter: (req, file, cb) => {
    if (allowed[file.mimetype]) cb(null, true);
    else cb(new Error('Type de fichier non autorisé (mp4, webm, mov, pdf, jpg, png, webp)'));
  },
});

router.post('/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: 'Aucun fichier' });

    // Les images sont permises à tous; vidéos et PDF seulement aux enseignants
    const isImage = req.file.mimetype.startsWith('image/');
    if (!isImage && req.user.role !== 'teacher') {
      fs.unlink(req.file.path, () => {});
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const base = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
    res.json({ url: `${base}/uploads/${req.file.filename}` });
  });
});

module.exports = router;