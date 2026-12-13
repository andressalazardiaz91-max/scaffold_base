const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAdmin, requireAdmin, login, logout } = require('../auth');
const accounts = require('../accounts');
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
    platform: 'Cooking with Molly',
    database: isAdmin(req) ? database : { mode, configured, connected }
  });
}));

// Cuentas, calendario y platos elegidos. Nada de esto se guarda en cachés.
router.use(['/auth', '/me'], (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.post('/auth/register', handle(accounts.register));
router.post('/auth/login', handle(accounts.login));
router.post('/auth/logout', handle(accounts.logout));
router.get('/me', handle(accounts.me));
router.patch('/me', handle(accounts.updateMe));
router.put('/me/picks/:slug', handle(accounts.pick(true)));
router.delete('/me/picks/:slug', handle(accounts.pick(false)));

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
