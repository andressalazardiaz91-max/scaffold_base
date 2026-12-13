// Perfiles sin contraseña: los datos quedan unidos al navegador de la persona con una cookie.
const crypto = require('crypto');
const db = require('./db');
const { createLimiter } = require('./limiter');

const COOKIE = 'molly_perfil';
const SESSION_MS = 365 * 24 * 60 * 60 * 1000;
const signups = createLimiter({ max: 30, windowMs: 60 * 60 * 1000 });

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');
const tokenOf = (req) => /(?:^|;\s*)molly_perfil=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
const cookieOptions = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/api' });

const bad = (message) => new db.ApiError(400, message);
// Acepta "70,5" y "70.5".
const number = (value) => (value === '' || value == null ? NaN : Number(String(value).trim().replace(',', '.')));

function readProfile(body) {
  const { PREFERENCES, SEXES, ACTIVITIES, GOALS, MIN_AGE } = db.options();
  const { name, sex, activity, goal, preference, care } = body || {};
  const year = db.currentYear();
  const profile = {
    name: typeof name === 'string' ? name.trim() : '', birthYear: number(body?.birthYear), sex,
    weight: Math.round(number(body?.weight) * 10) / 10, height: Math.round(number(body?.height)),
    activity, goal, preference, care: care === true || care === 'on'
  };
  if (!profile.name || profile.name.length > 60) throw bad('Escribe tu nombre (hasta 60 letras).');
  if (!Number.isInteger(profile.birthYear) || profile.birthYear < year - 110 || profile.birthYear > year) throw bad('Escribe un año de nacimiento válido, por ejemplo 1995.');
  if (year - profile.birthYear < MIN_AGE) throw bad(`Las metas están hechas para adultos. Necesitas tener al menos ${MIN_AGE} años.`);
  if (!Object.hasOwn(SEXES, sex)) throw bad('Elige tu sexo. La fórmula de calorías lo necesita.');
  if (!(profile.weight >= 30 && profile.weight <= 300)) throw bad('Escribe tu peso en kilos, por ejemplo 68.');
  if (!(profile.height >= 120 && profile.height <= 230)) throw bad('Escribe tu talla en centímetros, por ejemplo 165.');
  if (!Object.hasOwn(ACTIVITIES, activity)) throw bad('Elige cuánto te mueves.');
  if (!Object.hasOwn(GOALS, goal)) throw bad('Elige tu objetivo.');
  if (!Object.hasOwn(PREFERENCES, preference)) throw bad('Elige tu tipo de comida.');
  return profile;
}

async function account({ id, ...user }) {
  await db.recordVisit(id);
  return { user, ...(await db.getHistory(id)) };
}

async function currentUser(req) {
  const token = tokenOf(req);
  return token ? db.findUserBySession(hash(token)) : undefined;
}

async function requireUser(req) {
  const user = await currentUser(req);
  if (!user) throw new db.ApiError(401, 'Cuéntanos primero tus datos.');
  return user;
}

async function create(req, res) {
  const profile = readProfile(req.body);
  signups.check(req.ip);
  signups.fail(req.ip);
  // Un navegador, un perfil: el anterior se reemplaza.
  const previous = await currentUser(req);
  const user = await db.createUser(profile);
  const token = crypto.randomBytes(32).toString('base64url');
  await db.createSession(hash(token), user.id, Date.now() + SESSION_MS);
  if (previous) await db.deleteUser(previous.id);
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_MS });
  res.json({ success: true, data: await account(user) });
}

// Sin perfil responde data: null, no un error: la web pública consulta esto en cada visita.
async function me(req, res) {
  const user = await currentUser(req);
  res.json({ success: true, data: user ? await account(user) : null });
}

async function update(req, res) {
  const user = await requireUser(req);
  const profile = readProfile(req.body);
  await db.updateUser(user.id, profile);
  res.json({ success: true, data: await account({ ...profile, id: user.id }) });
}

// Borra a la persona y todo su historial.
async function remove(req, res) {
  const user = await currentUser(req);
  if (user) await db.deleteUser(user.id);
  res.clearCookie(COOKIE, cookieOptions(req));
  res.json({ success: true });
}

const pick = (chosen) => async (req, res) => {
  const user = await requireUser(req);
  if (!db.isDish(req.params.slug)) throw new db.ApiError(404, 'Ese plato ya no está en la lista.');
  await db.setPick(user, req.params.slug, chosen);
  res.json({ success: true, data: await account(user) });
};

module.exports = { create, me, update, remove, pick };
