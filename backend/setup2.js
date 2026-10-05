const pool = require('./db');

async function setup() {
  // Niveaux scolaires (Primaire, Collège, Lycée, Université)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS levels (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT
    );
  `);

  // Matières (Mathématiques, Physique...)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS subjects (
      id SERIAL PRIMARY KEY,
      level_id INTEGER REFERENCES levels(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL
    );
  `);

  // Leçons (vidéo + PDF)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lessons (
      id SERIAL PRIMARY KEY,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
      teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(200) NOT NULL,
      summary TEXT,
      video_url TEXT,
      pdf_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // Quelques données de départ pour tester
  await pool.query(`
    INSERT INTO levels (name, description)
    SELECT * FROM (VALUES
      ('Primaire', 'De la 1ère à la 6ème année'),
      ('Collège', 'De la 1ère à la 3ème année'),
      ('Lycée', 'Tronc commun et Baccalauréat'),
      ('Université', 'Cours et ressources universitaires')
    ) AS v(name, description)
    WHERE NOT EXISTS (SELECT 1 FROM levels);
  `);

  console.log('✅ Tables levels, subjects, lessons prêtes');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});