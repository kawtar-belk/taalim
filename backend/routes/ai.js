const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const SYSTEM = `Tu es un assistant pédagogique pour une plateforme éducative marocaine.
Tu aides les élèves à comprendre leurs cours (maths, physique, langues...).
Explique simplement, étape par étape, et réponds dans la langue de l'élève
(arabe, darija ou français). Ne donne pas juste la réponse finale: guide l'élève.`;

// Limite simple: 20 messages par minute et par utilisateur
const hits = new Map();
function rateLimit(userId) {
  const now = Date.now();
  const list = (hits.get(userId) || []).filter((t) => now - t < 60000);
  if (list.length >= 20) return false;
  list.push(now);
  hits.set(userId, list);
  return true;
}

router.post('/ai/chat', requireAuth, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: 'Clé API manquante' });
    }
    if (!rateLimit(req.user.id)) {
      return res.status(429).json({ message: 'Trop de messages, attends un peu' });
    }

    const history = Array.isArray(req.body.messages) ? req.body.messages.slice(-20) : [];
    const clean = history
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (clean.length === 0 || clean[clean.length - 1].role !== 'user') {
      return res.status(400).json({ message: 'Message invalide' });
    }

    // Format Gemini: "assistant" devient "model"
    const contents = clean.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

        const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents,
      generationConfig: { maxOutputTokens: 1000 },
    });

    let r, data;
    for (let attempt = 1; attempt <= 3; attempt++) {
      r = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body,
      });
      data = await r.json();
      if (r.ok) break;
      if ((r.status === 503 || r.status === 429) && attempt < 3) {
        await new Promise((ok) => setTimeout(ok, attempt * 2000)); // 2s, puis 4s
        continue;
      }
      break;
    }

    if (!r.ok) {
      console.error('Gemini error:', JSON.stringify(data));
      const busy = r.status === 503 || r.status === 429;
      return res.status(502).json({
        message: busy ? 'Le service IA est occupé, réessaie dans un instant' : 'Erreur du service IA',
      });
    }

   
    const reply =
      (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim() ||
      'Je n’ai pas pu répondre, reformule ta question.';
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur du service IA' });
  }
});

module.exports = router;