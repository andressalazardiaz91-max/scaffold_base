export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`molly:${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(`molly:${key}`);
    else localStorage.setItem(`molly:${key}`, JSON.stringify(value));
  } catch { /* almacenamiento lleno o bloqueado: la app sigue funcionando */ }
}
