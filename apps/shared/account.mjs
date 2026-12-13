// Cliente de la API de cuentas y utilidades del calendario (web y app).
export async function api(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw Object.assign(new Error('Sin conexión. Revisa tu internet e inténtalo de nuevo.'), { offline: true });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'El servicio no está disponible. Inténtalo en unos minutos.'), { status: res.status });
  return data.data ?? null;
}

export const getMe = () => api('/me');
export const register = (form) => api('/auth/register', 'POST', form);
export const login = (form) => api('/auth/login', 'POST', form);
export const logout = () => api('/auth/logout', 'POST');
export const updateMe = (form) => api('/me', 'PATCH', form);
export const setPick = (slug, chosen) => api(`/me/picks/${slug}`, chosen ? 'PUT' : 'DELETE');

// --- Calendario: los días son texto AAAA-MM-DD, sin zonas horarias de por medio ---
export const WEEKDAYS = [['Lu', 'lunes'], ['Ma', 'martes'], ['Mi', 'miércoles'], ['Ju', 'jueves'], ['Vi', 'viernes'], ['Sá', 'sábado'], ['Do', 'domingo']];

export const limaToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const utc = (day) => new Date(`${day}T00:00:00Z`);
const iso = (date) => date.toISOString().slice(0, 10);

export const monthLabel = (month) => utc(`${month}-01`).toLocaleDateString('es', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dayLabel = (day) => utc(day).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export function shiftMonth(month, by) {
  const date = utc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return iso(date).slice(0, 7);
}

// Semanas de lunes a domingo; null donde el día es de otro mes.
export function monthWeeks(month) {
  const date = utc(`${month}-01`);
  const cells = Array((date.getUTCDay() + 6) % 7).fill(null);
  while (iso(date).startsWith(month)) {
    cells.push(iso(date));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

// Días seguidos con sesión, contando hasta hoy.
export function streakOf(visits, today) {
  const days = new Set(visits);
  const date = utc(today);
  let streak = 0;
  while (days.has(iso(date))) {
    streak += 1;
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return streak;
}
