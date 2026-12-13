const { ApiError } = require('./db');

// Cuenta intentos por IP en memoria y bloquea al llegar a `max` durante `windowMs`.
function createLimiter({ max, windowMs }) {
  const attempts = new Map(); // ip -> { count, until }
  return {
    check(ip) {
      const now = Date.now();
      for (const [key, a] of attempts) if (a.until <= now) attempts.delete(key);
      const found = attempts.get(ip);
      if (found && found.count >= max) {
        throw new ApiError(429, `Demasiados intentos. Prueba de nuevo en ${Math.ceil((found.until - now) / 60000)} min.`);
      }
    },
    fail(ip) {
      attempts.set(ip, { count: (attempts.get(ip)?.count || 0) + 1, until: Date.now() + windowMs });
    },
    clear: (ip) => attempts.delete(ip)
  };
}

module.exports = { createLimiter };
