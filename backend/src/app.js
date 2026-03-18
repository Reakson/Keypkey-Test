import 'dotenv/config.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import router from './routes/index.js';
import { pool } from './config/db.js';
const app = express();

// Security & parsers
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS (allow frontend dev origin)
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Rate limit auth endpoints
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50 });
app.use(['/api/auth/register', '/api/auth/login'], authLimiter);

// API routes
app.use('/api', router);

// Health check
app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/dbcheck', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    res.json({ db: 'connected', rows });
  } catch (e) {
    console.error('DB check failed:', e);
    res.status(500).json({ error: e.message, code: e.code });
  }
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () =>
  console.log(`🔐 API running on http://localhost:${PORT}`)
);
