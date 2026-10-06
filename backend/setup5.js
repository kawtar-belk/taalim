const pool = require('./db');

async function setup() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      lesson_id INTEGER REFERENCES lessons(id) ON DELETE CASCADE,
      completed_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, lesson_id)
    );
  `);
  console.log('✅ Table lesson_progress prête');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});