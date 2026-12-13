// Perfil de la persona, compartido por los componentes de la página.
import { getMe } from '../../../shared/account.mjs';

type User = { name: string; birthYear: number; sex: string; weight: number; height: number; activity: string; goal: string; preference: string; care: boolean };
export type Account = { user: User; today: string; visits: string[]; picks: { day: string; slug: string; portion: number; vegan: boolean }[] } | null;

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

// Abre el formulario de datos; `then` se ejecuta solo si la persona los guarda.
let pending: (() => void) | null = null;
export function askProfile({ preference = '', then = null }: { preference?: string; then?: (() => void) | null } = {}) {
  pending = then;
  document.dispatchEvent(new CustomEvent('datos:abrir', { detail: preference || null }));
}
export function saved(next: Account) {
  setAccount(next);
  const then = pending;
  pending = null;
  then?.();
}
export const cancelProfile = () => { pending = null; };

getMe().then(setAccount).catch(() => setAccount(null));
