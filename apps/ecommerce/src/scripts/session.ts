// Estado de la cuenta compartido por los componentes de la página.
import { getMe } from '../../../shared/account.mjs';

export type Account = { user: { name: string; preference: string }; today: string; visits: string[]; picks: { day: string; slug: string }[] } | null;

let account: Account = null;
let ready = false;
const listeners = new Set<(a: Account) => void>();

export function setAccount(next: Account) {
  account = next;
  ready = true;
  listeners.forEach((fn) => fn(account));
}
export const currentAccount = () => account;

export function onAccount(fn: (a: Account) => void) {
  listeners.add(fn);
  if (ready) fn(account);
}

// Abre el diálogo de acceso; `then` se ejecuta solo si la persona entra.
let pending: (() => void) | null = null;
export function askLogin(mode: 'login' | 'register' = 'login', then: (() => void) | null = null) {
  pending = then;
  document.dispatchEvent(new CustomEvent('cuenta:abrir', { detail: mode }));
}
export function entered(next: Account) {
  setAccount(next);
  const then = pending;
  pending = null;
  then?.();
}
export const cancelLogin = () => { pending = null; };

getMe().then(setAccount).catch(() => setAccount(null));
