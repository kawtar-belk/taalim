const pool = require('./db');

async function setup() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(10) NOT NULL CHECK (role IN ('teacher', 'student')),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log('✅');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌', err.message);
  pool.end();
});