const pool = require('./db');

async function setup() {
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(200);`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS teacher_ratings (
      teacher_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      PRIMARY KEY (teacher_id, user_id)
    );
  `);
  console.log('✅ avatar_url, bio, teacher_ratings prêts');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});