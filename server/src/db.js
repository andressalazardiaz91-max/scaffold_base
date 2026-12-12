const mysql = require('mysql2/promise');

// Tablas propias de Hamburger Rapid. La tabla `products` de la plantilla no se usa ni se modifica.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS burgers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    level VARCHAR(20) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    layers TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ref VARCHAR(64) NOT NULL UNIQUE,
    customer_id VARCHAR(64) NOT NULL,
    offer_id VARCHAR(40),
    subtotal DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (customer_id)
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    slug VARCHAR(120) NOT NULL,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    qty INT NOT NULL,
    INDEX (order_id)
  )`
];

const RETRY_MS = 30000;

let menu = null; // módulo apps/shared/menu.mjs
let memory = { burgers: [], customers: new Map(), orders: [] };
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

async function seedBurgers(conn) {
  for (const b of menu.BURGERS) {
    await conn.query(
      'INSERT INTO burgers (slug, name, level, price, stock, description, layers) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [b.slug, b.name, b.level, b.price, b.stock, b.description, JSON.stringify(b.layers)]
    );
  }
}

// Textos e ingredientes salen siempre de menu.mjs, para que coincidan con las fotos. Precio y stock no se tocan.
async function syncContent(conn) {
  for (const b of menu.BURGERS) {
    await conn.query(
      'UPDATE burgers SET name = ?, level = ?, description = ?, layers = ? WHERE slug = ?',
      [b.name, b.level, b.description, JSON.stringify(b.layers), b.slug]
    );
  }
}

// Verifica la conexión, crea las tablas y siembra la carta si está vacía.
async function openPool(candidate) {
  let conn;
  try {
    conn = await candidate.getConnection();
    for (const sql of SCHEMA) await conn.query(sql);
    const [rows] = await conn.query('SELECT COUNT(*) AS count FROM burgers');
    if (rows[0].count === 0) {
      console.log(`🌱 [DB] Sembrando la carta (${menu.BURGERS.length} hamburguesas)...`);
      await seedBurgers(conn);
    } else {
      await syncContent(conn);
    }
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
      console.warn(`⚠️ [DB] MySQL no disponible (${e.message}). La carta se sirve desde memoria.`);
    }
  }
}

async function initDB() {
  menu = await import('../../apps/shared/menu.mjs');
  memory.burgers = menu.BURGERS.map((b) => ({ ...b }));

  if (!isConfigured()) {
    console.log('ℹ️ [DB] Sin DB_HOST ni DATABASE_URL. Operando en memoria con clientes de ejemplo.');
    seedDemoOrders();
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

// --- Datos de ejemplo (solo sin base de datos configurada) ---
function seedDemoOrders() {
  // [nombre, [[horas atrás, oferta, [[índice de hamburguesa, cantidad], ...]], ...]]
  const demo = [
    ['Lucía Paredes', [[3, 'corona', [[0, 2], [1, 1]]], [50, 'mesa', [[0, 3], [2, 1]]], [98, 'duo', [[3, 2]]], [143, null, [[9, 1]]]]],
    ['Mateo Quiroga', [[8, 'mesa', [[9, 2], [0, 2]]], [74, 'duo', [[2, 2], [8, 1]]], [121, null, [[2, 1]]]]],
    ['Valeria Núñez', [[26, 'duo', [[7, 2], [5, 1]]], [99, 'duo', [[7, 2]]], [150, null, [[1, 1]]]]],
    ['Bruno Salcedo', [[5, 'duo', [[8, 2], [3, 1]]], [78, 'duo', [[3, 2]]]]],
    ['Camila Ríos', [[30, 'corona', [[0, 1], [6, 1]]], [102, 'duo', [[6, 2]]]]],
    ['Diego Montes', [[12, 'duo', [[1, 2], [4, 1]]], [127, null, [[1, 1]]]]],
    ['Renata Solís', [[55, 'duo', [[6, 2]]], [146, null, [[6, 1]]]]],
    ['Tomás Beltrán', [[33, null, [[9, 1]]]]],
    ['Irene Cáceres', [[80, 'duo', [[5, 1], [4, 1]]]]],
    ['Joaquín Vera', [[125, null, [[4, 1]]]]]
  ];
  demo.forEach(([name, orders], c) => {
    const customerId = `demo-${c + 1}`;
    memory.customers.set(customerId, { id: customerId, name, demo: true });
    orders.forEach(([hoursAgo, offerId, lines], o) => {
      const items = lines.map(([i, qty]) => {
        const { slug, name: burger, price } = menu.BURGERS[i];
        return { slug, name: burger, price, qty };
      });
      const { subtotal, discount, total, offerId: applied } = menu.quoteOrder(items, offerId);
      memory.orders.push({
        ref: `${customerId}-${o + 1}`, customerId, offerId: applied, items, subtotal, discount, total,
        createdAt: new Date(Date.now() - hoursAgo * 3600000).toISOString()
      });
    });
  });
}

// --- Carta ---
function toBurger(row) {
  let layers = [];
  try { layers = JSON.parse(row.layers); } catch { /* fila editada a mano: se muestra sin ingredientes */ }
  return { ...row, price: Number(row.price), layers };
}

async function getProducts() {
  retryIfNeeded();
  if (!isConnectedToMySQL) return memory.burgers;
  const [rows] = await pool.query(
    'SELECT id, slug, name, level, price, stock, description, layers FROM burgers ORDER BY id'
  );
  return rows.map(toBurger);
}

async function addProduct({ name, level, price, stock, description, layers }) {
  const slug = `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;
  const burger = {
    slug, name, price,
    level: menu.LEVELS[level] ? level : 'clasica',
    stock: Math.max(0, parseInt(stock, 10) || 0),
    description: description || '',
    layers: Array.isArray(layers) && layers.length ? layers.filter((l) => menu.INGREDIENTS[l]) : menu.BURGERS[1].layers
  };
  if (isConnectedToMySQL) {
    const [result] = await pool.query(
      'INSERT INTO burgers (slug, name, level, price, stock, description, layers) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [slug, burger.name, burger.level, burger.price, burger.stock, burger.description, JSON.stringify(burger.layers)]
    );
    return { id: result.insertId, ...burger };
  }
  const created = { id: Math.max(0, ...memory.burgers.map((b) => b.id)) + 1, ...burger };
  memory.burgers.push(created);
  return created;
}

async function deleteProduct(id) {
  const numId = parseInt(id, 10);
  if (isConnectedToMySQL) {
    await pool.query('DELETE FROM burgers WHERE id = ?', [numId]);
    return;
  }
  memory.burgers = memory.burgers.filter((b) => b.id !== numId);
}

// Restablece la carta y su stock. Las órdenes y los clientes se conservan.
async function resetProducts() {
  if (!isConnectedToMySQL) {
    memory.burgers = menu.BURGERS.map((b) => ({ ...b }));
    return;
  }
  await inTransaction(async (conn) => {
    await conn.query('DELETE FROM burgers');
    await seedBurgers(conn);
  });
}

// --- Órdenes ---
async function inTransaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }
}

function priceItems(burgers, requested) {
  return requested.map(({ slug, qty }) => {
    const burger = burgers.find((b) => b.slug === slug);
    if (!burger) throw new ApiError(409, 'Una hamburguesa de tu orden ya no está en la carta.');
    if (burger.stock < qty) {
      throw new ApiError(409, burger.stock > 0
        ? `Solo quedan ${burger.stock} de ${burger.name}.`
        : `${burger.name} está agotada.`);
    }
    return { slug, name: burger.name, price: Number(burger.price), qty };
  });
}

// `ref` la genera la app: reenviar la misma orden no la duplica.
async function createOrder({ ref, customer, items, offerId }) {
  if (isConfigured() && !isConnectedToMySQL) {
    retryIfNeeded();
    throw new ApiError(503, 'La base de datos no está disponible.');
  }
  // Orden fijo para que dos compras simultáneas no se bloqueen entre sí.
  const requested = [...items].sort((a, b) => a.slug.localeCompare(b.slug));

  if (!isConnectedToMySQL) {
    const existing = memory.orders.find((o) => o.ref === ref);
    if (existing) return existing;
    const priced = priceItems(memory.burgers, requested);
    priced.forEach(({ slug, qty }) => { memory.burgers.find((b) => b.slug === slug).stock -= qty; });
    memory.customers.set(customer.id, { id: customer.id, name: customer.name, demo: false });
    const { subtotal, discount, total, offerId: applied } = menu.quoteOrder(priced, offerId);
    const order = {
      ref, customerId: customer.id, offerId: applied, items: priced, subtotal, discount, total,
      createdAt: new Date().toISOString()
    };
    memory.orders.push(order);
    return order;
  }

  const findExisting = async (conn) => {
    const [rows] = await conn.query('SELECT * FROM orders WHERE ref = ?', [ref]);
    if (!rows.length) return null;
    const [lines] = await conn.query('SELECT slug, name, price, qty FROM order_items WHERE order_id = ?', [rows[0].id]);
    return toOrder(rows[0], lines);
  };

  try {
    return await inTransaction(async (conn) => {
      const existing = await findExisting(conn);
      if (existing) return existing;

      const [stock] = await conn.query(
        'SELECT slug, name, price, stock FROM burgers WHERE slug IN (?) ORDER BY slug FOR UPDATE',
        [requested.map((i) => i.slug)]
      );
      const priced = priceItems(stock, requested);
      for (const { slug, qty } of priced) {
        await conn.query('UPDATE burgers SET stock = stock - ? WHERE slug = ?', [qty, slug]);
      }
      const { subtotal, discount, total, offerId: applied } = menu.quoteOrder(priced, offerId);
      await conn.query(
        'INSERT INTO customers (id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)',
        [customer.id, customer.name]
      );
      const [result] = await conn.query(
        'INSERT INTO orders (ref, customer_id, offer_id, subtotal, discount, total) VALUES (?, ?, ?, ?, ?, ?)',
        [ref, customer.id, applied, subtotal, discount, total]
      );
      await conn.query(
        'INSERT INTO order_items (order_id, slug, name, price, qty) VALUES ?',
        [priced.map((i) => [result.insertId, i.slug, i.name, i.price, i.qty])]
      );
      return { ref, customerId: customer.id, offerId: applied, items: priced, subtotal, discount, total, createdAt: new Date().toISOString() };
    });
  } catch (error) {
    // Dos envíos simultáneos de la misma orden: gana el primero.
    if (error.code === 'ER_DUP_ENTRY') {
      const existing = await findExisting(pool);
      if (existing) return existing;
    }
    throw error;
  }
}

function toOrder(row, lines) {
  return {
    ref: row.ref, customerId: row.customer_id, offerId: row.offer_id,
    items: lines.map(({ slug, name, price, qty }) => ({ slug, name, price: Number(price), qty })),
    subtotal: Number(row.subtotal), discount: Number(row.discount), total: Number(row.total),
    createdAt: new Date(row.created_at).toISOString()
  };
}

// --- Métricas del panel ---
const segmentOf = (units) => (units >= 8 ? 'frecuente' : units >= 4 ? 'habitual' : 'ocasional');
const cents = (n) => Math.round(n * 100);

async function getStats() {
  retryIfNeeded();
  let customers;
  let orders;
  if (isConnectedToMySQL) {
    const [[customerRows], [orderRows], [itemRows]] = await Promise.all([
      pool.query('SELECT id, name FROM customers'),
      pool.query('SELECT * FROM orders'),
      pool.query('SELECT order_id, slug, name, price, qty FROM order_items')
    ]);
    const lines = new Map();
    itemRows.forEach((i) => lines.set(i.order_id, [...(lines.get(i.order_id) || []), i]));
    customers = customerRows;
    orders = orderRows.map((o) => toOrder(o, lines.get(o.id) || []));
  } else {
    customers = [...memory.customers.values()];
    orders = memory.orders;
  }

  const sold = {};
  const byCustomer = new Map(customers.map((c) => [c.id, {
    id: c.id, name: c.name, demo: Boolean(c.demo), orders: 0, units: 0, spent: 0, lastOrder: null, burgers: {}
  }]));
  for (const order of orders) {
    const c = byCustomer.get(order.customerId);
    for (const i of order.items) {
      sold[i.slug] = (sold[i.slug] || 0) + i.qty;
      if (c) {
        c.units += i.qty;
        c.burgers[i.name] = (c.burgers[i.name] || 0) + i.qty;
      }
    }
    if (c) {
      c.orders += 1;
      c.spent += cents(order.total);
      if (!c.lastOrder || order.createdAt > c.lastOrder) c.lastOrder = order.createdAt;
    }
  }

  const revenue = orders.reduce((n, o) => n + cents(o.total), 0);
  return {
    totals: {
      revenue: revenue / 100,
      orders: orders.length,
      units: Object.values(sold).reduce((a, b) => a + b, 0),
      customers: byCustomer.size,
      averageTicket: orders.length ? Math.round(revenue / orders.length) / 100 : 0
    },
    customers: [...byCustomer.values()].map(({ burgers, ...c }) => ({
      ...c,
      spent: c.spent / 100,
      segment: segmentOf(c.units),
      favorite: Object.entries(burgers).sort((a, b) => b[1] - a[1])[0]?.[0] || null
    })).sort((a, b) => b.spent - a.spent),
    sold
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
  ApiError,
  initDB,
  getProducts,
  addProduct,
  deleteProduct,
  resetProducts,
  createOrder,
  getStats,
  getDbStatus,
  checkDb
};
