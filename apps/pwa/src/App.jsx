import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BURGERS, formatPrice, ingredientList, quoteOrder } from '../../shared/menu.mjs';
import { MAX_QTY, fetchMenu, load, newId, readDeepLink, save, sendOrder } from './store';
import { Cart, Menu, Offers, Orders, Profile } from './screens';
import { Icon, Level, Macros, Photo, Sheet } from './ui';

const TABS = [['menu', 'Menú'], ['ofertas', 'Ofertas'], ['ordenes', 'Órdenes'], ['perfil', 'Perfil']];

const link = readDeepLink();

export default function App() {
  const [tab, setTab] = useState(link.tab);
  const [menu, setMenu] = useState(BURGERS);
  const [cart, setCart] = useState(() => load('cart', {}));
  const [offerId, setOfferId] = useState(() => load('offer', null));
  const [orders, setOrders] = useState(() => load('orders', []));
  const [profile, setProfile] = useState(() => load('profile', null) || { id: newId(), name: '' });
  const [detail, setDetail] = useState(null);
  const [cartOpen, setCartOpen] = useState(link.cartOpen);
  const [online, setOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => save('cart', cart), [cart]);
  useEffect(() => save('offer', offerId), [offerId]);
  useEffect(() => save('orders', orders), [orders]);
  useEffect(() => save('profile', profile), [profile]);

  // Si no hay servidor se sigue usando la carta incluida en la app.
  const refreshMenu = useCallback(() => fetchMenu().then(setMenu).catch(() => {}), []);
  useEffect(() => { refreshMenu(); }, [refreshMenu]);

  // Reenvía las órdenes hechas sin conexión.
  const ordersRef = useRef(orders);
  ordersRef.current = orders;
  const syncing = useRef(false);
  const hasPending = orders.some((o) => o.status === 'pendiente');
  useEffect(() => {
    if (!hasPending) return undefined;
    const sync = async () => {
      if (syncing.current) return;
      syncing.current = true;
      for (const pending of ordersRef.current.filter((o) => o.status === 'pendiente')) {
        const result = await sendOrder(pending);
        if (result.offline) break;
        const patch = result.order
          ? { ...result.order, status: 'aceptada', acceptedAt: Date.now() }
          : { status: 'rechazada', error: result.rejected };
        setOrders((list) => list.map((o) => (o.ref === pending.ref ? { ...o, ...patch } : o)));
      }
      syncing.current = false;
    };
    sync();
    const timer = setInterval(sync, 15000);
    window.addEventListener('online', sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', sync);
    };
  }, [hasPending]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const onInstall = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('beforeinstallprompt', onInstall);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('beforeinstallprompt', onInstall);
    };
  }, []);

  const lines = useMemo(
    () => menu.filter((b) => cart[b.slug] > 0).map((b) => ({ ...b, qty: cart[b.slug] })),
    [menu, cart]
  );
  const quote = quoteOrder(lines, offerId);

  const setQty = (burger, qty) => setCart((c) => {
    const next = { ...c };
    const safe = Math.max(0, Math.min(qty, burger.stock, MAX_QTY));
    if (safe) next[burger.slug] = safe;
    else delete next[burger.slug];
    return next;
  });

  const go = (id) => {
    setTab(id);
    window.scrollTo(0, 0);
  };

  // Devuelve un mensaje si la orden no se aceptó.
  const confirm = async (name) => {
    const customer = { id: profile.id, name };
    setProfile(customer);
    const draft = {
      ref: newId(),
      customer,
      offerId: quote.offerId,
      items: lines.map(({ slug, name: burger, price, qty }) => ({ slug, name: burger, price, qty })),
      subtotal: quote.subtotal,
      discount: quote.discount,
      total: quote.total,
      createdAt: new Date().toISOString()
    };
    const result = await sendOrder(draft);
    if (result.rejected) {
      refreshMenu();
      return result.rejected;
    }
    const order = result.order
      ? { ...draft, ...result.order, status: 'aceptada', acceptedAt: Date.now() }
      : { ...draft, status: 'pendiente' };
    setOrders((list) => [order, ...list]);
    setCart({});
    setOfferId(null);
    setCartOpen(false);
    go('ordenes');
    refreshMenu();
    return null;
  };

  const repeat = (order) => {
    const next = {};
    order.items.forEach(({ slug, qty }) => {
      const burger = menu.find((b) => b.slug === slug);
      if (burger?.stock > 0) next[slug] = Math.min(qty, burger.stock, MAX_QTY);
    });
    setCart(next);
    setCartOpen(true);
  };

  const shown = menu.find((b) => b.slug === detail);
  const inCart = shown ? cart[shown.slug] || 0 : 0;

  return (
    <>
      {!online && <p className="offline" role="status">Sin conexión. Puedes ordenar y lo enviaremos al volver.</p>}
      <main>
        {tab === 'menu' && <Menu menu={menu} cart={cart} setQty={setQty} onDetail={setDetail} name={profile.name} />}
        {tab === 'ofertas' && <Offers offerId={offerId} setOfferId={setOfferId} quote={quote} goMenu={() => go('menu')} />}
        {tab === 'ordenes' && <Orders orders={orders} repeat={repeat} goMenu={() => go('menu')} />}
        {tab === 'perfil' && (
          <Profile profile={profile} setProfile={setProfile} orders={orders}
            installPrompt={installPrompt} clearInstall={() => setInstallPrompt(null)} />
        )}
      </main>

      <div className="dock">
        {quote.units > 0 && (
          <button type="button" className="cartbar" onClick={() => setCartOpen(true)}>
            <span>Ver mi orden<small>{quote.units} hamburguesa{quote.units === 1 ? '' : 's'}</small></span>
            <strong>{formatPrice(quote.total)}</strong>
          </button>
        )}
        <nav aria-label="Secciones">
          {TABS.map(([id, label]) => (
            <button type="button" key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon name={id} />{label}
            </button>
          ))}
        </nav>
      </div>

      {shown && (
        <Sheet title={shown.name} onClose={() => setDetail(null)}>
          <Photo slug={shown.slug} mini={false} />
          <div className="between"><Level level={shown.level} /><span className="price big">{formatPrice(shown.price)}</span></div>
          <p>{shown.description}</p>
          <Macros layers={shown.layers} />
          <p className="muted">Valores estimados. Cada bloque son 10 g.</p>
          <p className="muted">
            Lleva {ingredientList(shown.layers).map((i) => i.label.toLowerCase() + (i.count > 1 ? ` ×${i.count}` : '')).join(', ')}.
          </p>
          <button type="button" className="btn wide" disabled={inCart >= Math.min(shown.stock, MAX_QTY)}
            onClick={() => { setQty(shown, inCart + 1); setDetail(null); }}>
            {shown.stock > 0 ? 'Agregar a mi orden' : 'Agotada'}
          </button>
        </Sheet>
      )}
      {cartOpen && (
        <Cart lines={lines} quote={quote} offerId={offerId} setOfferId={setOfferId} setQty={setQty}
          name={profile.name} confirm={confirm} onClose={() => setCartOpen(false)} />
      )}
    </>
  );
}
