const mysql = require('mysql2/promise');

// Tablas con prefijo propio: no se tocan las de la plantilla ni las de versiones anteriores.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS molly_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    birth_year SMALLINT NOT NULL,
    sex VARCHAR(10) NOT NULL,
    weight DECIMAL(4,1) NOT NULL,
    height SMALLINT NOT NULL,
    activity VARCHAR(10) NOT NULL,
    goal VARCHAR(10) NOT NULL,
    preference VARCHAR(20) NOT NULL,
    care TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS molly_profile_sessions (
    token_hash CHAR(64) PRIMARY KEY,
    user_id INT NOT NULL,
    expires_at BIGINT NOT NULL,
    INDEX (expires_at), INDEX (user_id)
  )`,
  // Días en formato AAAA-MM-DD, hora de Lima.
  `CREATE TABLE IF NOT EXISTS molly_profile_visits (
    user_id INT NOT NULL,
    day CHAR(10) NOT NULL,
    PRIMARY KEY (user_id, day)
  )`,
  // Porción y versión que se recomendaron ese día.
  `CREATE TABLE IF NOT EXISTS molly_profile_picks (
    user_id INT NOT NULL,
    day CHAR(10) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    portion DECIMAL(3,2) NOT NULL,
    vegan TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day, slug)
  )`
];

const RETRY_MS = 30000;
const AGES = [['18 a 24', 18], ['25 a 34', 25], ['35 a 44', 35], ['45 a 54', 45], ['55 o más', 55]];

let catalog = null; // módulo apps/shared/dishes.mjs
let planner = null; // módulo apps/shared/plan.mjs
const memory = { users: [], sessions: new Map(), visits: [], picks: [] };
let pool = null;
let isConnectedToMySQL = false;
let lastDbError = null;
let lastAttempt = 0;
let connecting = null;

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isConfigured = () => Boolean(
  process.env.DATABASE_URL || process.env.MYSQL_URL || process.env.DB_HOST || process.env.MYSQL_HOST
);

function dbConfig() {
  return {
    url: process.env.DATABASE_URL || process.env.MYSQL_URL,
    host: process.env.DB_HOST || process.env.MYSQL_HOST,
    user: process.env.DB_USER || process.env.MYSQL_USER || 'root',
    password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || '',
    database: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'demo',
    port: parseInt(process.env.DB_PORT || '3306', 10)
  };
}

// Verifica la conexión, y crea las tablas.
async function openPool(candidate) {
  let conn;
  try {
    conn = await candidate.getConnection();
    for (const sql of SCHEMA) await conn.query(sql);
    conn.release();
  } catch (error) {
    if (conn) conn.release();
    await candidate.end().catch(() => {});
    throw error;
  }
  if (pool) pool.end().catch(() => {});
  pool = candidate;
  isConnectedToMySQL = true;
  lastDbError = null;
}

// Busca MySQL en las redes internas típicas de Docker/Dokploy.
async function discoverHosts() {
  const net = require('net');
  const candidates = [];
  for (let i = 2; i <= 30; i++) candidates.push(`172.18.0.${i}`);
  for (let i = 1; i <= 254; i++) candidates.push(`10.0.1.${i}`);
  candidates.push('172.18.0.1', '172.17.0.1');

  const check = (ip) => new Promise((resolve) => {
    const s = new net.Socket();
    s.setTimeout(250);
    s.once('connect', () => { s.destroy(); resolve(ip); });
    s.once('timeout', () => { s.destroy(); resolve(null); });
    s.once('error', () => { resolve(null); });
    s.connect(3306, ip);
  });
  return (await Promise.all(candidates.map(check))).filter(Boolean);
}

async function connect() {
  lastAttempt = Date.now();
  const { url, host, user, password, database, port } = dbConfig();
  const options = { user, password, database, waitForConnections: true, connectionLimit: 10 };
  try {
    console.log(`🔄 [DB] Conectando a MySQL (${url ? 'DATABASE_URL' : `${host}:${port}`})...`);
    await openPool(mysql.createPool(url || { ...options, host, port, connectTimeout: 8000 }));
    console.log('✅ [DB] Conectado a MySQL');
  } catch (error) {
    lastDbError = error.message || error.code;
    console.warn(`⚠️ [DB] Conexión directa falló: ${lastDbError}. Escaneando red interna...`);
    try {
      const [ip] = await discoverHosts();
      if (!ip) throw new Error('sin resultados');
      await openPool(mysql.createPool({ ...options, host: ip, port: 3306, connectTimeout: 5000 }));
      console.log(`✅ [DB] Conectado a MySQL en ${ip}`);
    } catch (e) {
      isConnectedToMySQL = false;
      console.warn(`⚠️ [DB] MySQL no disponible (${e.message}). Los perfiles quedan en pausa hasta recuperar la conexión.`);
    }
  }
}

async function initDB() {
  catalog = await import('../../apps/shared/dishes.mjs');
  planner = await import('../../apps/shared/plan.mjs');

  if (!isConfigured()) {
    console.log('ℹ️ [DB] Sin DB_HOST ni DATABASE_URL. Operando en memoria con usuarios de ejemplo.');
    seedDemo();
    return;
  }
  await connect();
}

// Reintenta en segundo plano, como mucho cada 30 s, para no bloquear las peticiones.
function retryIfNeeded() {
  if (isConfigured() && !isConnectedToMySQL && !connecting && Date.now() - lastAttempt > RETRY_MS) {
    connecting = connect().finally(() => { connecting = null; });
  }
}

// Con MySQL configurado pero caído no se escribe en memoria: se perdería sin avisar.
function useMySQL() {
  if (isConnectedToMySQL) return true;
  if (!isConfigured()) return false;
  retryIfNeeded();
  throw new ApiError(503, 'El servicio no está disponible. Inténtalo en unos minutos.');
}

const LIMA = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' });
const today = (offset = 0) => LIMA.format(new Date(Date.now() - offset * 86400000));

// --- Datos de ejemplo (solo sin base de datos configurada) ---
function seedDemo() {
  // [edad, preferencia, días con sesión]
  const demo = [
    [22, 'vegano', 9], [31, 'carnivoro', 12], [27, 'marino', 6], [45, 'carnivoro', 4], [19, 'vegetariano', 8], [38, 'marino', 10],
    [29, 'vegano', 14], [33, 'carnivoro', 7], [24, 'vegetariano', 5], [52, 'marino', 3], [26, 'carnivoro', 11], [61, 'vegetariano', 2],
    [30, 'vegano', 8], [41, 'carnivoro', 6], [18, 'carnivoro', 4], [28, 'marino', 9], [36, 'vegetariano', 7], [23, 'carnivoro', 5],
    [34, 'marino', 6], [47, 'vegano', 3], [25, 'carnivoro', 10], [32, 'vegetariano', 4], [57, 'carnivoro', 2], [21, 'vegano', 7]
  ];
  const year = Number(today().slice(0, 4));
  demo.forEach(([age, preference, days], i) => {
    const id = -(i + 1);
    memory.users.push({ id, birthYear: year - age, preference, demo: true });
    const own = catalog.DISHES.filter((d) => d.preference === preference);
    for (let n = 0; n < days; n++) {
      const day = today(n * 2 + (i % 3));
      memory.visits.push({ userId: id, day });
      // Los primeros platos de cada grupo se eligen más; de vez en cuando prueban otro tipo.
      const pool = (n + i) % 5 === 0 ? catalog.DISHES : own;
      memory.picks.push({ userId: id, day, portion: 1, vegan: false, slug: pool[Math.floor(((n * 7 + i * 3) % 10) ** 2 / 100 * pool.length)].slug });
    }
  });
}

// --- Perfiles ---
const COLUMNS = { name: 'name', birthYear: 'birth_year', sex: 'sex', weight: 'weight', height: 'height', activity: 'activity', goal: 'goal', preference: 'preference', care: 'care' };
const FIELDS = Object.keys(COLUMNS);

// MySQL devuelve los decimales como texto y los booleanos como 0 o 1.
const toUser = (row) => row && {
  id: row.id, ...Object.fromEntries(FIELDS.map((f) => [f, row[COLUMNS[f]]])), weight: Number(row.weight), care: Boolean(row.care)
};

async function createUser(profile) {
  if (!useMySQL()) {
    memory.lastId = (memory.lastId || 0) + 1;
    memory.users.push({ id: memory.lastId, ...profile });
    return { id: memory.lastId, ...profile };
  }
  const [result] = await pool.query(
    `INSERT INTO molly_profiles (${FIELDS.map((f) => COLUMNS[f]).join(', ')}) VALUES (${FIELDS.map(() => '?').join(', ')})`,
    FIELDS.map((f) => profile[f])
  );
  return { id: result.insertId, ...profile };
}

async function updateUser(id, profile) {
  if (!useMySQL()) {
    Object.assign(memory.users.find((u) => u.id === id), profile);
    return;
  }
  await pool.query(
    `UPDATE molly_profiles SET ${FIELDS.map((f) => `${COLUMNS[f]} = ?`).join(', ')} WHERE id = ?`,
    [...FIELDS.map((f) => profile[f]), id]
  );
}

async function deleteUser(id) {
  if (!useMySQL()) {
    for (const [key, s] of memory.sessions) if (s.userId === id) memory.sessions.delete(key);
    memory.visits = memory.visits.filter((v) => v.userId !== id);
    memory.picks = memory.picks.filter((p) => p.userId !== id);
    memory.users = memory.users.filter((u) => u.id !== id);
    return;
  }
  for (const table of ['sessions', 'visits', 'picks']) await pool.query(`DELETE FROM molly_profile_${table} WHERE user_id = ?`, [id]);
  await pool.query('DELETE FROM molly_profiles WHERE id = ?', [id]);
}

async function createSession(tokenHash, userId, expiresAt) {
  const now = Date.now();
  if (!useMySQL()) {
    for (const [key, s] of memory.sessions) if (s.expiresAt <= now) memory.sessions.delete(key);
    memory.sessions.set(tokenHash, { userId, expiresAt });
    return;
  }
  await pool.query('DELETE FROM molly_profile_sessions WHERE expires_at <= ?', [now]);
  await pool.query('INSERT INTO molly_profile_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [tokenHash, userId, expiresAt]);
}

async function findUserBySession(tokenHash) {
  if (!useMySQL()) {
    const session = memory.sessions.get(tokenHash);
    return session && session.expiresAt > Date.now() ? memory.users.find((u) => u.id === session.userId) : undefined;
  }
  const [rows] = await pool.query(
    'SELECT u.* FROM molly_profile_sessions s JOIN molly_profiles u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?',
    [tokenHash, Date.now()]
  );
  return toUser(rows[0]);
}

// --- Calendario y platos elegidos ---
async function recordVisit(userId) {
  const day = today();
  if (useMySQL()) {
    await pool.query('INSERT IGNORE INTO molly_profile_visits (user_id, day) VALUES (?, ?)', [userId, day]);
  } else if (!memory.visits.some((v) => v.userId === userId && v.day === day)) {
    memory.visits.push({ userId, day });
  }
}

async function getHistory(userId) {
  if (!useMySQL()) {
    return {
      today: today(),
      visits: memory.visits.filter((v) => v.userId === userId).map((v) => v.day),
      picks: memory.picks.filter((p) => p.userId === userId).map(({ day, slug, portion, vegan }) => ({ day, slug, portion, vegan }))
    };
  }
  const [[visits], [picks]] = await Promise.all([
    pool.query('SELECT day FROM molly_profile_visits WHERE user_id = ? ORDER BY day', [userId]),
    pool.query('SELECT day, slug, portion, vegan FROM molly_profile_picks WHERE user_id = ? ORDER BY day', [userId])
  ]);
  return { today: today(), visits: visits.map((v) => v.day), picks: picks.map((p) => ({ ...p, portion: Number(p.portion), vegan: Boolean(p.vegan) })) };
}

const isDish = (slug) => Boolean(catalog.findDish(slug));

// Solo se elige o se quita para hoy: los días pasados quedan como registro.
async function setPick(user, slug, chosen) {
  const day = today();
  const { portion, vegan } = planner.forPerson(catalog.findDish(slug), user, planner.planOf(user, day));
  if (useMySQL()) {
    if (chosen) await pool.query('INSERT IGNORE INTO molly_profile_picks (user_id, day, slug, portion, vegan) VALUES (?, ?, ?, ?, ?)', [user.id, day, slug, portion, vegan]);
    else await pool.query('DELETE FROM molly_profile_picks WHERE user_id = ? AND day = ? AND slug = ?', [user.id, day, slug]);
    return;
  }
  const same = (p) => p.userId === user.id && p.day === day && p.slug === slug;
  if (!chosen) memory.picks = memory.picks.filter((p) => !same(p));
  else if (!memory.picks.some(same)) memory.picks.push({ userId: user.id, day, slug, portion, vegan });
}

// --- Métricas del panel ---
async function getStats() {
  let users;
  let picks;
  let visits;
  if (useMySQL()) {
    const [[userRows], [pickRows], [visitRows]] = await Promise.all([
      pool.query('SELECT birth_year AS birthYear, preference, COUNT(*) AS n FROM molly_profiles GROUP BY birth_year, preference'),
      pool.query('SELECT slug, COUNT(*) AS n FROM molly_profile_picks GROUP BY slug'),
      pool.query('SELECT COUNT(*) AS n FROM molly_profile_visits WHERE day = ?', [today()])
    ]);
    users = userRows;
    picks = pickRows;
    visits = visitRows[0].n;
  } else {
    users = memory.users.map((u) => ({ ...u, n: 1 }));
    picks = memory.picks.map((p) => ({ slug: p.slug, n: 1 }));
    visits = memory.visits.filter((v) => v.day === today()).length;
  }

  const sum = (rows) => rows.reduce((n, r) => n + Number(r.n), 0);
  const year = Number(today().slice(0, 4));
  const ageIndex = (u) => AGES.findLastIndex(([, from]) => year - u.birthYear >= from);
  const total = sum(users);
  return {
    totals: {
      users: total,
      visitsToday: visits,
      picks: sum(picks),
      averageAge: total ? Math.round(users.reduce((n, u) => n + (year - u.birthYear) * Number(u.n), 0) / total) : null
    },
    demoUsers: users.filter((u) => u.demo).length,
    byPreference: Object.keys(catalog.PREFERENCES).map((id) => ({ id, count: sum(users.filter((u) => u.preference === id)) })),
    byAge: AGES.map(([label], i) => ({ label, count: sum(users.filter((u) => ageIndex(u) === i)) })),
    byDish: catalog.DISHES.map(({ slug }) => ({ slug, count: sum(picks.filter((p) => p.slug === slug)) })).sort((x, y) => y.count - x.count)
  };
}

// --- Estado ---
function getDbStatus() {
  const { url, host, database } = dbConfig();
  return {
    mode: isConnectedToMySQL ? 'mysql' : 'in-memory',
    configured: isConfigured(),
    connected: isConnectedToMySQL,
    host: host || (url ? 'via-database-url' : null),
    database: url || host ? database : null,
    error: lastDbError
  };
}

// Consulta real a la base, con su latencia.
async function checkDb() {
  retryIfNeeded();
  if (!isConnectedToMySQL) return { ...getDbStatus(), latencyMs: null };
  const start = Date.now();
  try {
    await pool.query('SELECT 1');
    lastDbError = null;
    return { ...getDbStatus(), latencyMs: Date.now() - start };
  } catch (error) {
    lastDbError = error.message || error.code;
    return { ...getDbStatus(), connected: false, latencyMs: null };
  }
}

module.exports = {
  ApiError, initDB, getDbStatus, checkDb,
  options: () => ({ ...catalog, ...planner }), currentYear: () => Number(today().slice(0, 4)),
  createUser, updateUser, deleteUser,
  createSession, findUserBySession,
  recordVisit, getHistory, isDish, setPick,
  getStats
};
