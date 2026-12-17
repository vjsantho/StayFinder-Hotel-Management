const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function initDatabase() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    await pool.query(sql);
    console.log('Database table "hotels" is ready.');
  } catch (error) {
    console.error('Failed to initialize database:', error.message || error.code);
  } finally {
    await pool.end();
  }
}

initDatabase();
