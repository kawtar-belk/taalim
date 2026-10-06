const pool = require('./db');

async function setup() {
  // Un élève peut suivre plusieurs enseignants
  await pool.query(`
    CREATE TABLE IF NOT EXISTS follows (
      follower_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      teacher_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (follower_id, teacher_id)
    );
  `);
  console.log('✅ Table follows prête');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});