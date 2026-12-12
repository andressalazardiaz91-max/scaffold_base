import { BURGERS, OFFERS } from '../../shared/menu.mjs';

export const MAX_QTY = 20;

export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`hr:${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(`hr:${key}`, JSON.stringify(value));
  } catch { /* almacenamiento lleno o bloqueado: la sesión sigue funcionando */ }
}

// crypto.randomUUID no existe fuera de HTTPS/localhost (p. ej. al probar por IP en la red local).
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Enlaces desde la landing: /app/?agregar=<slug> y /app/?oferta=<id>
export function readDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const add = params.get('agregar');
  const offer = params.get('oferta');
  if (add || offer) window.history.replaceState(null, '', window.location.pathname);

  const link = { tab: 'menu', cartOpen: false };
  if (BURGERS.some((b) => b.slug === add)) {
    const cart = load('cart', {});
    save('cart', { ...cart, [add]: Math.min((cart[add] || 0) + 1, MAX_QTY) });
    link.cartOpen = true;
  }
  if (OFFERS.some((o) => o.id === offer)) {
    save('offer', offer);
    link.tab = 'ofertas';
  }
  return link;
}

export async function fetchMenu() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).data;
}

// Devuelve { order } si se aceptó, { rejected } si no procede, o { offline } si hay que reintentar.
export async function sendOrder({ ref, customer, items, offerId }) {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, customer, offerId, items: items.map(({ slug, qty }) => ({ slug, qty })) })
    });
    if (res.status >= 500) return { offline: true };
    const body = await res.json();
    return res.ok ? { order: body.data } : { rejected: body.error || 'No se pudo aceptar la orden.' };
  } catch {
    return { offline: true };
  }
}
