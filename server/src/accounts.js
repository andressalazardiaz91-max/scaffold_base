const crypto = require('crypto');
const { promisify } = require('util');
const db = require('./db');
const { createLimiter } = require('./limiter');

const scrypt = promisify(crypto.scrypt);
const COOKIE = 'molly_session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const PREFERENCES = ['carnivoro', 'marino', 'vegetariano', 'vegano'];
const MIN_AGE = 13;

const limiter = createLimiter({ max: 8, windowMs: 15 * 60 * 1000 });
const signups = createLimiter({ max: 20, windowMs: 60 * 60 * 1000 });

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return `${salt.toString('hex')}:${(await scrypt(password, salt, 64)).toString('hex')}`;
}

async function checkPassword(password, stored) {
  // Con un correo que no existe se calcula igual, para no revelar por el tiempo de respuesta qué correos están registrados.
  const [salt, hash] = (stored || `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
  const given = await scrypt(password, Buffer.from(salt, 'hex'), 64);
  return crypto.timingSafeEqual(given, Buffer.from(hash, 'hex')) && Boolean(stored);
}

const tokenHash = (req) => {
  const match = /(?:^|;\s*)molly_session=([\w-]+)/.exec(req.headers.cookie || '');
  return match ? crypto.createHash('sha256').update(match[1]).digest('hex') : null;
};

const cookieOptions = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/api' });

function readProfile({ name, birthYear, preference } = {}) {
  const year = new Date().getFullYear();
  const profile = { name: typeof name === 'string' ? name.trim() : '', birthYear: Number(birthYear), preference };
  if (!profile.name || profile.name.length > 60) throw new db.ApiError(400, 'Escribe tu nombre (hasta 60 letras).');
  if (!Number.isInteger(profile.birthYear) || profile.birthYear < year - 110 || profile.birthYear > year) {
    throw new db.ApiError(400, 'Escribe un año de nacimiento válido, por ejemplo 1995.');
  }
  if (year - profile.birthYear < MIN_AGE) throw new db.ApiError(400, `Necesitas tener al menos ${MIN_AGE} años para crear una cuenta.`);
  if (!PREFERENCES.includes(preference)) throw new db.ApiError(400, 'Elige tu tipo de comida.');
  return profile;
}

const readEmail = (email) => {
  const value = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (value.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new db.ApiError(400, 'Escribe un correo válido, por ejemplo ana@correo.com.');
  return value;
};

async function account(user) {
  await db.recordVisit(user.id);
  const { name, email, birthYear, preference } = user;
  return { user: { name, email, birthYear, preference }, ...(await db.getHistory(user.id)) };
}

async function openSession(req, res, user) {
  const token = crypto.randomBytes(32).toString('base64url');
  await db.createSession(crypto.createHash('sha256').update(token).digest('hex'), user.id, Date.now() + SESSION_MS);
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_MS });
  res.json({ success: true, data: await account(user) });
}

async function register(req, res) {
  const body = req.body || {};
  const profile = readProfile(body);
  const email = readEmail(body.email);
  const { password } = body;
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) {
    throw new db.ApiError(400, 'La contraseña necesita al menos 8 caracteres.');
  }
  signups.check(req.ip);
  signups.fail(req.ip);
  const user = await db.createUser({ ...profile, email, passwordHash: await hashPassword(password) });
  await openSession(req, res, user);
}

async function login(req, res) {
  const { password } = req.body || {};
  const email = readEmail(req.body?.email);
  if (typeof password !== 'string' || !password || password.length > 200) throw new db.ApiError(400, 'Escribe tu contraseña.');
  limiter.check(req.ip);
  const user = await db.findUserByEmail(email);
  if (!(await checkPassword(password, user?.passwordHash))) {
    limiter.fail(req.ip);
    throw new db.ApiError(401, 'El correo o la contraseña no coinciden.');
  }
  limiter.clear(req.ip);
  await openSession(req, res, user);
}

async function logout(req, res) {
  const key = tokenHash(req);
  if (key) await db.deleteSession(key);
  res.clearCookie(COOKIE, cookieOptions(req));
  res.json({ success: true });
}

async function currentUser(req) {
  const key = tokenHash(req);
  return key ? db.findUserBySession(key) : undefined;
}

async function requireUser(req) {
  const user = await currentUser(req);
  if (!user) throw new db.ApiError(401, 'Tu sesión terminó. Vuelve a entrar.');
  return user;
}

// Sin sesión responde data: null, no un error: la web pública consulta esto en cada visita.
async function me(req, res) {
  const user = await currentUser(req);
  res.json({ success: true, data: user ? await account(user) : null });
}

async function updateMe(req, res) {
  const user = await requireUser(req);
  const profile = readProfile(req.body);
  await db.updateUser(user.id, profile);
  res.json({ success: true, data: await account({ ...user, ...profile }) });
}

const pick = (chosen) => async (req, res) => {
  const user = await requireUser(req);
  if (!db.isDish(req.params.slug)) throw new db.ApiError(404, 'Ese plato ya no está en la lista.');
  await db.setPick(user.id, req.params.slug, chosen);
  res.json({ success: true, data: await account(user) });
};

module.exports = { register, login, logout, me, updateMe, pick };
