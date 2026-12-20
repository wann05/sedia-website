import mysql from 'mysql2';
import { env } from './env.js';

// timezone 'local' menyamakan pembacaan DATETIME MySQL (waktu server/NOW()) ke objek Date agar JSON menghasilkan format ISO seperti mockDb.
const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'local',
});

export default pool.promise();
