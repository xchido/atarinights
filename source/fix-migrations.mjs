import 'dotenv/config';
import mysql from 'mysql2/promise';
import { readFileSync } from 'fs';
import { createHash } from 'crypto';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const files = ['0002_damp_jean_grey.sql', '0003_gorgeous_bastion.sql'];
for (const f of files) {
  const sql = readFileSync('drizzle/' + f, 'utf8');
  const hash = createHash('sha256').update(sql).digest('hex');
  try {
    await conn.query('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)', [hash, Date.now()]);
    console.log('Recorded migration:', f, hash.slice(0, 16));
  } catch(e) {
    if (e.message.includes('Duplicate')) {
      console.log('Already recorded:', f);
    } else {
      console.error('Error:', f, e.message);
    }
  }
}

// Verify all tables
const [tables] = await conn.query('SHOW TABLES');
console.log('Tables:', tables.map(t => Object.values(t)[0]));

// Verify columns on venues table
const [cols] = await conn.query('DESCRIBE venues');
console.log('Venues columns:', cols.map(c => c.Field));

await conn.end();
