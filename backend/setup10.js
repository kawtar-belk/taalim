const pool = require('./db');

async function setup() {
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS specialty VARCHAR(120);`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS study_level VARCHAR(100);`);
  await pool.query(`ALTER TABLE posts ADD COLUMN IF NOT EXISTS attachment_url TEXT;`);
  console.log('✅ specialty, study_level, attachment_url prêts');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});