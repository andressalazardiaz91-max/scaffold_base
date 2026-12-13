const crypto = require('crypto');

// Una sola cuenta de administrador, con contraseña en ADMIN_PASSWORD.
const COOKIE = 'molly_admin';
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();

let password = process.env.ADMIN_PASSWORD || null;
if (!password && process.env.NODE_ENV !== 'production') {
  password = crypto.randomBytes(9).toString('base64url');
  console.log(`🔑 [Admin] Contraseña temporal para /admin: ${password}`);
  console.log('   Cambia en cada arranque. Define ADMIN_PASSWORD para fijar la tuya.');
} else if (!password) {
  console.warn('⚠️ [Admin] Falta ADMIN_PASSWORD: el acceso a /admin queda cerrado.');
}

// En memoria: reiniciar el servidor cierra todas las sesiones.
const sessions = new Map(); // hash del token -> vencimiento
const failures = new Map(); // ip -> { count, until }

function sweep(now) {
  for (const [key, until] of sessions) if (until <= now) sessions.delete(key);
  for (const [ip, f] of failures) if (f.until <= now) failures.delete(ip);
}

function sessionKey(req) {
  const match = /(?:^|;\s*)molly_admin=([\w-]+)/.exec(req.headers.cookie || '');
  return match ? sha256(match[1]).toString('hex') : null;
}

function isAdmin(req) {
  const key = sessionKey(req);
  return Boolean(key) && (sessions.get(key) || 0) > Date.now();
}

function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (isAdmin(req)) return next();
  return res.status(401).json({ success: false, error: 'Inicia sesión como administrador.' });
}

const cookieOptions = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/api' });

function login(req, res) {
  const now = Date.now();
  sweep(now);
  if (!password) {
    return res.status(503).json({ success: false, error: 'Acceso cerrado: falta definir ADMIN_PASSWORD en el servidor.' });
  }
  const failed = failures.get(req.ip);
  if (failed && failed.count >= MAX_FAILURES) {
    const minutes = Math.ceil((failed.until - now) / 60000);
    res.set('Retry-After', String(minutes * 60));
    return res.status(429).json({ success: false, error: `Demasiados intentos. Prueba de nuevo en ${minutes} min.` });
  }
  const given = req.body?.password;
  if (typeof given !== 'string' || !crypto.timingSafeEqual(sha256(given), sha256(password))) {
    failures.set(req.ip, { count: (failed?.count || 0) + 1, until: now + WINDOW_MS });
    return res.status(401).json({ success: false, error: 'Contraseña incorrecta.' });
  }
  failures.delete(req.ip);
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(sha256(token).toString('hex'), now + SESSION_MS);
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_MS });
  return res.json({ success: true });
}

function logout(req, res) {
  const key = sessionKey(req);
  if (key) sessions.delete(key);
  res.clearCookie(COOKIE, cookieOptions(req));
  res.json({ success: true });
}

module.exports = { isAdmin, requireAdmin, login, logout };
