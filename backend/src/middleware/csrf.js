import { nanoid } from 'nanoid';

// Issue CSRF (double-submit) — client must send this token back in 'x-csrf-token'
export function issueCsrf(_req, res) {
  const token = nanoid(32);
  res.cookie('csrf-token', token, {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60
  });
  res.json({ csrfToken: token });
}

export function verifyCsrf(req, res, next) {
  const method = req.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return next();
  const header = req.get('x-csrf-token');
  const cookie = req.cookies['csrf-token'];
  if (!header || !cookie || header !== cookie) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  next();
}