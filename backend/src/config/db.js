import mysql from 'mysql2/promise';

export const pool = await mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'vault_demo',
  port: Number(process.env.DB_PORT || 8889),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});