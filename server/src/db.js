const mysql = require('mysql2/promise');

// Tablas con prefijo propio: no se tocan las de la plantilla ni las de versiones anteriores.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS molly_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    birth_year SMALLINT NOT NULL,
    preference VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS molly_sessions (
    token_hash CHAR(64) PRIMARY KEY,
    user_id INT NOT NULL,
    expires_at BIGINT NOT NULL,
    INDEX (expires_at)
  )`,
  // Días en formato AAAA-MM-DD, hora de Lima.
  `CREATE TABLE IF NOT EXISTS molly_visits (
    user_id INT NOT NULL,
    day CHAR(10) NOT NULL,
    PRIMARY KEY (user_id, day)
  )`,
  `CREATE TABLE IF NOT EXISTS molly_picks (
    user_id INT NOT NULL,
    day CHAR(10) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    PRIMARY KEY (user_id, day, slug)
  )`
];

const RETRY_MS = 30000;
const AGES = [['Menos de 18', 0], ['18 a 24', 18], ['25 a 34', 25], ['35 a 44', 35], ['45 a 54', 45], ['55 o más', 55]];

let catalog = null; // módulo apps/shared/dishes.mjs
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
      console.warn(`⚠️ [DB] MySQL no disponible (${e.message}). Las cuentas quedan en pausa hasta recuperar la conexión.`);
    }
  }
}

async function initDB() {
  catalog = await import('../../apps/shared/dishes.mjs');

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
    [30, 'vegano', 8], [41, 'carnivoro', 6], [17, 'carnivoro', 4], [28, 'marino', 9], [36, 'vegetariano', 7], [23, 'carnivoro', 5],
    [34, 'marino', 6], [47, 'vegano', 3], [25, 'carnivoro', 10], [32, 'vegetariano', 4], [57, 'carnivoro', 2], [21, 'vegano', 7]
  ];
  const year = Number(today().slice(0, 4));
  demo.forEach(([age, preference, days], i) => {
    const id = -(i + 1);
    memory.users.push({ id, name: `Ejemplo ${i + 1}`, email: null, passwordHash: null, birthYear: year - age, preference, demo: true });
    const own = catalog.DISHES.filter((d) => d.preference === preference);
    for (let n = 0; n < days; n++) {
      const day = today(n * 2 + (i % 3));
      memory.visits.push({ userId: id, day });
      // Los primeros platos de cada grupo se eligen más; de vez en cuando prueban otro tipo.
      const pool = (n + i) % 5 === 0 ? catalog.DISHES : own;
      memory.picks.push({ userId: id, day, slug: pool[Math.floor(((n * 7 + i * 3) % 10) ** 2 / 100 * pool.length)].slug });
    }
  });
}

// --- Cuentas ---
const toUser = (row) => row && {
  id: row.id, name: row.name, email: row.email, passwordHash: row.password_hash, birthYear: row.birth_year, preference: row.preference
};

async function createUser({ name, email, passwordHash, birthYear, preference }) {
  const taken = () => new ApiError(409, 'Ya hay una cuenta con ese correo. Inicia sesión.');
  if (!useMySQL()) {
    if (memory.users.some((u) => u.email === email)) throw taken();
    const user = { id: memory.users.filter((u) => !u.demo).length + 1, name, email, passwordHash, birthYear, preference };
    memory.users.push(user);
    return user;
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO molly_users (name, email, password_hash, birth_year, preference) VALUES (?, ?, ?, ?, ?)',
      [name, email, passwordHash, birthYear, preference]
    );
    return { id: result.insertId, name, email, birthYear, preference };
  } catch (error) {
    throw error.code === 'ER_DUP_ENTRY' ? taken() : error;
  }
}

async function findUserByEmail(email) {
  if (!useMySQL()) return memory.users.find((u) => u.email === email);
  const [rows] = await pool.query('SELECT * FROM molly_users WHERE email = ?', [email]);
  return toUser(rows[0]);
}

async function updateUser(id, { name, birthYear, preference }) {
  if (!useMySQL()) {
    Object.assign(memory.users.find((u) => u.id === id), { name, birthYear, preference });
    return;
  }
  await pool.query('UPDATE molly_users SET name = ?, birth_year = ?, preference = ? WHERE id = ?', [name, birthYear, preference, id]);
}

async function createSession(tokenHash, userId, expiresAt) {
  const now = Date.now();
  if (!useMySQL()) {
    for (const [key, s] of memory.sessions) if (s.expiresAt <= now) memory.sessions.delete(key);
    memory.sessions.set(tokenHash, { userId, expiresAt });
    return;
  }
  await pool.query('DELETE FROM molly_sessions WHERE expires_at <= ?', [now]);
  await pool.query('INSERT INTO molly_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [tokenHash, userId, expiresAt]);
}

async function findUserBySession(tokenHash) {
  if (!useMySQL()) {
    const session = memory.sessions.get(tokenHash);
    return session && session.expiresAt > Date.now() ? memory.users.find((u) => u.id === session.userId) : undefined;
  }
  const [rows] = await pool.query(
    'SELECT u.* FROM molly_sessions s JOIN molly_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?',
    [tokenHash, Date.now()]
  );
  return toUser(rows[0]);
}

async function deleteSession(tokenHash) {
  if (!useMySQL()) {
    memory.sessions.delete(tokenHash);
    return;
  }
  await pool.query('DELETE FROM molly_sessions WHERE token_hash = ?', [tokenHash]);
}

// --- Calendario y platos elegidos ---
async function recordVisit(userId) {
  const day = today();
  if (useMySQL()) {
    await pool.query('INSERT IGNORE INTO molly_visits (user_id, day) VALUES (?, ?)', [userId, day]);
  } else if (!memory.visits.some((v) => v.userId === userId && v.day === day)) {
    memory.visits.push({ userId, day });
  }
}

async function getHistory(userId) {
  if (!useMySQL()) {
    return {
      today: today(),
      visits: memory.visits.filter((v) => v.userId === userId).map((v) => v.day),
      picks: memory.picks.filter((p) => p.userId === userId).map(({ day, slug }) => ({ day, slug }))
    };
  }
  const [[visits], [picks]] = await Promise.all([
    pool.query('SELECT day FROM molly_visits WHERE user_id = ? ORDER BY day', [userId]),
    pool.query('SELECT day, slug FROM molly_picks WHERE user_id = ? ORDER BY day', [userId])
  ]);
  return { today: today(), visits: visits.map((v) => v.day), picks };
}

const isDish = (slug) => Boolean(catalog.findDish(slug));

// Solo se elige o se quita para hoy: los días pasados quedan como registro.
async function setPick(userId, slug, chosen) {
  const day = today();
  if (useMySQL()) {
    await pool.query(chosen
      ? 'INSERT IGNORE INTO molly_picks (user_id, day, slug) VALUES (?, ?, ?)'
      : 'DELETE FROM molly_picks WHERE user_id = ? AND day = ? AND slug = ?', [userId, day, slug]);
    return;
  }
  memory.picks = memory.picks.filter((p) => !(p.userId === userId && p.day === day && p.slug === slug));
  if (chosen) memory.picks.push({ userId, day, slug });
}

// --- Métricas del panel ---
async function getStats() {
  let users;
  let picks;
  let visits;
  if (useMySQL()) {
    const [[userRows], [pickRows], [visitRows]] = await Promise.all([
      pool.query('SELECT birth_year AS birthYear, preference, COUNT(*) AS n FROM molly_users GROUP BY birth_year, preference'),
      pool.query('SELECT slug, COUNT(*) AS n FROM molly_picks GROUP BY slug'),
      pool.query('SELECT COUNT(*) AS n FROM molly_visits WHERE day = ?', [today()])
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
  createUser, findUserByEmail, updateUser,
  createSession, findUserBySession, deleteSession,
  recordVisit, getHistory, isDish, setPick,
  getStats
};
