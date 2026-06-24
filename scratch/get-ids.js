const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://postgres:postgres@localhost:5432/bookstore' });
pool.query('SELECT id FROM inventory."Department" LIMIT 1').then(r1 => {
  pool.query('SELECT id FROM inventory."Category" LIMIT 1').then(r2 => {
    console.log(r1.rows[0].id, r2.rows[0].id);
    pool.end();
  });
});
