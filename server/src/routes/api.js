const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAdmin, requireAdmin, login, logout } = require('../auth');
const dns = require('dns').promises;
const os = require('os');
const net = require('net');

// Errores de negocio con su código HTTP; el resto es 500.
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (!error.status) console.error(`❌ [API] ${req.method} ${req.originalUrl}:`, error.message);
    res.status(error.status || 500).json({ success: false, error: error.status ? error.message : 'Error interno del servidor.' });
  }
};

// Sesión de administrador
router.get('/admin/session', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ success: true, authenticated: isAdmin(req) });
});
router.post('/admin/login', login);
router.post('/admin/logout', logout);

// Health Check Endpoint (For Dokploy Health Checks). Es público: los datos del servidor MySQL solo los ve el admin.
router.get('/health', handle(async (req, res) => {
  const database = await db.checkDb();
  const { mode, configured, connected } = database;
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    platform: 'Hamburger Rapid',
    database: isAdmin(req) ? database : { mode, configured, connected }
  });
}));

// Carta
router.get('/products', handle(async (req, res) => {
  const products = await db.getProducts();
  res.json({ success: true, count: products.length, data: products });
}));

router.post('/products', requireAdmin, handle(async (req, res) => {
  const { name, level, price, stock, description, layers } = req.body || {};
  const value = Number(price);
  if (typeof name !== 'string' || !name.trim() || !Number.isFinite(value) || value <= 0) {
    throw new db.ApiError(400, 'Nombre y precio mayor a 0 son requeridos.');
  }
  const product = await db.addProduct({ name: name.trim(), level, price: value, stock, description, layers });
  res.status(201).json({ success: true, message: 'Hamburguesa creada', data: product });
}));

router.delete('/products/:id', requireAdmin, handle(async (req, res) => {
  await db.deleteProduct(req.params.id);
  res.json({ success: true, message: `Hamburguesa ${req.params.id} eliminada.` });
}));

// Restablece la carta y el stock
router.post('/reset', requireAdmin, handle(async (req, res) => {
  await db.resetProducts();
  res.json({ success: true, message: 'Carta restablecida.' });
}));

// Orden simulada desde la PWA: no hay cobro. Los precios los pone el servidor.
router.post('/orders', handle(async (req, res) => {
  const { ref, customer, items, offerId } = req.body || {};
  const isId = (v) => typeof v === 'string' && /^[\w-]{8,64}$/.test(v);
  const name = typeof customer?.name === 'string' ? customer.name.trim() : '';
  const validItems = Array.isArray(items) && items.length > 0 && items.length <= 50
    && items.every((i) => i && typeof i.slug === 'string' && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 20)
    && new Set(items.map((i) => i.slug)).size === items.length;
  if (!isId(ref) || !isId(customer?.id) || !name || name.length > 60 || !validItems) {
    throw new db.ApiError(400, 'La orden está incompleta.');
  }
  const order = await db.createOrder({ ref, customer: { id: customer.id, name }, items, offerId });
  res.status(201).json({ success: true, data: order });
}));

// Métricas del panel administrativo
router.get('/stats', requireAdmin, handle(async (req, res) => {
  res.json({ success: true, data: await db.getStats() });
}));

// Helper for socket testing
function checkTcpPort(host, port = 3306, timeout = 300) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeout);
    socket.once('connect', () => {
      socket.destroy();
      resolve({ host, port, open: true });
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve({ host, port, open: false, reason: 'timeout' });
    });
    socket.once('error', (err) => {
      resolve({ host, port, open: false, reason: err.code || err.message });
    });
    socket.connect(port, host);
  });
}

// Diagnostic network endpoint
router.get('/debug-network', requireAdmin, async (req, res) => {
  const hostsToTest = [
    process.env.DB_HOST,
    '172.18.0.1',
    '172.17.0.1',
    '127.0.0.1'
  ].filter(Boolean);

  const dnsResults = {};
  for (const host of hostsToTest) {
    try {
      const lookup = await dns.lookup(host);
      dnsResults[host] = { ok: true, ip: lookup.address };
    } catch (err) {
      dnsResults[host] = { ok: false, error: err.message };
    }
  }

  const candidateTargets = ['172.18.0.1', '172.17.0.1'];
  for (let i = 2; i <= 30; i++) {
    candidateTargets.push(`172.18.0.${i}`);
  }

  const portScans = await Promise.all(candidateTargets.map(ip => checkTcpPort(ip, 3306, 250)));
  const open3306 = portScans.filter(p => p.open);

  res.json({
    hostname: os.hostname(),
    interfaces: os.networkInterfaces(),
    environment: {
      DB_HOST: process.env.DB_HOST,
      DB_PORT: process.env.DB_PORT,
      DB_USER: process.env.DB_USER,
      DB_NAME: process.env.DB_NAME,
      HAS_PASSWORD: !!process.env.DB_PASSWORD,
      HAS_DATABASE_URL: !!process.env.DATABASE_URL
    },
    dns_tests: dnsResults,
    open_mysql_ports_found: open3306,
    db_status: db.getDbStatus()
  });
});

module.exports = router;
