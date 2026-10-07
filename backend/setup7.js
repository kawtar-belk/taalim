const pool = require('./db');

// Structure du système éducatif marocain
const DATA = {
  'الابتدائي': {
    desc: 'من السنة الأولى إلى السادسة ابتدائي',
    grades: ['الأولى ابتدائي', 'الثانية ابتدائي', 'الثالثة ابتدائي', 'الرابعة ابتدائي', 'الخامسة ابتدائي', 'السادسة ابتدائي'],
  },
  'الإعدادي': {
    desc: 'من الأولى إلى الثالثة إعدادي',
    grades: ['الأولى إعدادي', 'الثانية إعدادي', 'الثالثة إعدادي'],
  },
  'الثانوي التأهيلي': {
    desc: 'الجذع المشترك وسلكا الباكالوريا',
    grades: ['الجذع المشترك', 'الأولى باكالوريا', 'الثانية باكالوريا'],
  },
  'الجامعي': {
    desc: 'دروس وموارد جامعية',
    grades: ['السنة الأولى', 'السنة الثانية', 'السنة الثالثة'],
  },
};

async function setup() {
  // Nouvelle table des années
  await pool.query(`
    CREATE TABLE IF NOT EXISTS grades (
      id SERIAL PRIMARY KEY,
      level_id INTEGER REFERENCES levels(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL,
      position INTEGER DEFAULT 0
    );
  `);
  // Les matières peuvent être rattachées à une année
  await pool.query(`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS grade_id INTEGER REFERENCES grades(id) ON DELETE CASCADE;`);
  // Nouvelle colonne pour l'icône de chaque cycle
  await pool.query(`ALTER TABLE levels ADD COLUMN IF NOT EXISTS icon VARCHAR(30);`);

  // On remet les cycles à zéro (les anciennes matières de test sont supprimées avec)
  await pool.query('DELETE FROM lessons');
  await pool.query('DELETE FROM subjects');
  await pool.query('DELETE FROM grades');
  await pool.query('DELETE FROM levels');
  await pool.query('ALTER SEQUENCE levels_id_seq RESTART WITH 1');

  const icons = { 'الابتدائي': 'backpack', 'الإعدادي': 'book', 'الثانوي التأهيلي': 'school', 'الجامعي': 'business' };

  for (const [name, info] of Object.entries(DATA)) {
    const lvl = await pool.query(
      'INSERT INTO levels (name, description, icon) VALUES ($1, $2, $3) RETURNING id',
      [name, info.desc, icons[name]]
    );
    let pos = 1;
    for (const g of info.grades) {
      await pool.query('INSERT INTO grades (level_id, name, position) VALUES ($1, $2, $3)', [lvl.rows[0].id, g, pos++]);
    }
  }

  console.log('✅ Cycles et années créés');
  await pool.end();
}

setup().catch((err) => {
  console.error('❌ Erreur :', err.message);
  pool.end();
});