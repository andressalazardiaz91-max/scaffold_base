import React, { useEffect, useState } from 'react';
import { BURGERS, LEVELS, OFFERS, formatPrice } from '../../shared/menu.mjs';
import { MAX_QTY } from './store';
import { Level, Macros, Photo, Sheet, Stepper } from './ui';

// Avance simulado de la orden: [estado, segundos desde que se aceptó]
const STEPS = [['Recibida', 0], ['En la plancha', 20], ['Lista', 60]];

export function Menu({ menu, cart, setQty, onDetail, name }) {
  const [level, setLevel] = useState('todas');
  const shown = menu.filter((b) => level === 'todas' || b.level === level);
  return (
    <>
      <header className="top">
        <h1>{name ? `${name.split(' ')[0]}, ¿qué se te antoja?` : '¿Qué se te antoja hoy?'}</h1>
        <div className="sunset"><img src="/burgers/portada.webp" alt="" width="679" height="907" /></div>
      </header>
      <div className="checker" aria-hidden="true" />
      <div className="chips" role="group" aria-label="Filtrar por nivel">
        {[['todas', { label: 'Todas' }], ...Object.entries(LEVELS)].map(([id, l]) => (
          <button type="button" key={id} aria-pressed={level === id} onClick={() => setLevel(id)}>{l.label}</button>
        ))}
      </div>
      <ul className="list">
        {shown.map((b) => {
          const qty = cart[b.slug] || 0;
          let action = <button type="button" className="add" onClick={() => setQty(b, 1)} aria-label={`Agregar ${b.name}`}>Agregar</button>;
          if (b.stock <= 0) action = <span className="muted">Agotada</span>;
          else if (qty > 0) action = <Stepper qty={qty} max={Math.min(b.stock, MAX_QTY)} name={b.name} onChange={(n) => setQty(b, n)} />;
          return (
            <li key={b.slug} className={b.stock > 0 ? '' : 'out'}>
              <button type="button" className="open" onClick={() => onDetail(b.slug)} aria-label={`Ver detalles de ${b.name}`}><Photo slug={b.slug} /></button>
              <div>
                <h2>{b.name}</h2>
                <Level level={b.level} />
                <p className="muted clamp">{b.description}</p>
                <Macros layers={b.layers} />
                <div className="between"><span className="price">{formatPrice(b.price)}</span>{action}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Offers({ offerId, setOfferId, quote, goMenu }) {
  return (
    <section className="pad">
      <h1>Ofertas</h1>
      <p className="muted">Elige una. Se descuenta al cumplir la condición.</p>
      <ul className="offers">
        {OFFERS.map((o) => {
          const active = o.id === offerId;
          return (
            <li key={o.id} className={active ? 'active' : ''}>
              <span className="value">−{o.value}</span>
              <div><h2>{o.title}</h2><p>{o.description}</p></div>
              <Photo slug={o.art} />
              {active && <p className="state" role="status">{quote.missing || `Aplicada: ahorras ${formatPrice(quote.discount)}.`}</p>}
              <button type="button" className={active ? 'btn line' : 'btn'} onClick={() => setOfferId(active ? null : o.id)}>
                {active ? 'Quitar' : 'Usar oferta'}
              </button>
            </li>
          );
        })}
      </ul>
      {offerId && quote.missing && <button type="button" className="btn wide" onClick={goMenu}>Ir al menú</button>}
    </section>
  );
}

export function Cart({ lines, quote, offerId, setOfferId, setQty, name, confirm, onClose }) {
  const [customer, setCustomer] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!customer.trim()) {
      setError('Escribe tu nombre para la orden.');
      return;
    }
    setBusy(true);
    setError('');
    const problem = await confirm(customer.trim());
    if (problem) {
      setError(problem);
      setBusy(false);
    }
  };

  if (lines.length === 0) {
    return (
      <Sheet title="Mi orden" onClose={onClose}>
        <p className="muted">Tu orden está vacía.</p>
        <button type="button" className="btn wide" onClick={onClose}>Elegir del menú</button>
      </Sheet>
    );
  }
  return (
    <Sheet title="Mi orden" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <ul className="cart">
          {lines.map((l) => (
            <li key={l.slug}>
              <Photo slug={l.slug} />
              <div><strong>{l.name}</strong><span className="muted">{formatPrice(l.price * l.qty)}</span></div>
              <Stepper qty={l.qty} max={Math.min(l.stock, MAX_QTY)} name={l.name} onChange={(n) => setQty(l, n)} />
            </li>
          ))}
        </ul>
        <label htmlFor="offer">Oferta</label>
        <select id="offer" value={offerId || ''} onChange={(e) => setOfferId(e.target.value || null)}>
          <option value="">Sin oferta</option>
          {OFFERS.map((o) => <option key={o.id} value={o.id}>{o.title} (−{o.value})</option>)}
        </select>
        {quote.missing && <p className="hint">{quote.missing}</p>}
        <label htmlFor="customer">Nombre para la orden</label>
        <input id="customer" value={customer} maxLength={60} autoComplete="given-name" onChange={(e) => setCustomer(e.target.value)} />
        <dl className="totals">
          <div><dt>Subtotal</dt><dd>{formatPrice(quote.subtotal)}</dd></div>
          {quote.discount > 0 && <div><dt>Descuento</dt><dd>−{formatPrice(quote.discount)}</dd></div>}
          <div className="total"><dt>Total</dt><dd>{formatPrice(quote.total)}</dd></div>
        </dl>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn wide" disabled={busy}>{busy ? 'Enviando…' : 'Confirmar orden'}</button>
        <p className="muted small">Compra simulada: no se cobra nada.</p>
      </form>
    </Sheet>
  );
}

export function Orders({ orders, repeat, goMenu }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(timer);
  }, []);

  if (orders.length === 0) {
    return (
      <section className="pad">
        <h1>Órdenes</h1>
        <div className="empty">
          <div className="sunset"><img src="/burgers/portada.webp" alt="" width="679" height="907" /></div>
          <p>Aquí verás tus órdenes y cómo avanzan.</p>
          <button type="button" className="btn" onClick={goMenu}>Elegir del menú</button>
        </div>
      </section>
    );
  }
  return (
    <section className="pad">
      <h1>Órdenes</h1>
      <ul className="orders">
        {orders.map((o) => {
          const elapsed = (now - o.acceptedAt) / 1000;
          const step = STEPS.filter(([, from]) => elapsed >= from).length || 1;
          return (
            <li key={o.ref}>
              <div className="between">
                <h2>Orden {o.ref.slice(0, 5).toUpperCase()}</h2>
                <time className="muted" dateTime={o.createdAt}>
                  {new Date(o.createdAt).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </time>
              </div>
              {o.status === 'aceptada' && (
                <ol className="steps" aria-label={`Estado: ${STEPS[step - 1][0]}`}>
                  {STEPS.map(([label], i) => <li key={label} className={i < step ? 'done' : ''}>{label}</li>)}
                </ol>
              )}
              {o.status === 'pendiente' && <p className="hint" role="status">Por enviar. La mandaremos en cuanto haya conexión.</p>}
              {o.status === 'rechazada' && <p className="error">No se aceptó: {o.error}</p>}
              <ul className="lines">
                {o.items.map((i) => <li key={i.slug}><span>{i.qty} × {i.name}</span><span>{formatPrice(i.price * i.qty)}</span></li>)}
              </ul>
              {o.discount > 0 && <div className="between muted"><span>Descuento</span><span>−{formatPrice(o.discount)}</span></div>}
              <div className="between">
                <strong className="price">{formatPrice(o.total)}</strong>
                <button type="button" className="add" onClick={() => repeat(o)}>Pedir de nuevo</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Profile({ profile, setProfile, orders, installPrompt, clearInstall }) {
  const done = orders.filter((o) => o.status === 'aceptada');
  const counts = {};
  done.forEach((o) => o.items.forEach((i) => { counts[i.slug] = (counts[i.slug] || 0) + i.qty; }));
  const units = Object.values(counts).reduce((a, b) => a + b, 0);
  const topSlug = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const favorite = BURGERS.find((b) => b.slug === topSlug);

  const install = async () => {
    installPrompt.prompt();
    await installPrompt.userChoice;
    clearInstall();
  };

  return (
    <section className="pad">
      <h1>Perfil</h1>
      <label htmlFor="name">Tu nombre</label>
      <input id="name" value={profile.name} maxLength={60} autoComplete="given-name" placeholder="Para llamarte cuando esté lista"
        onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
      <dl className="stats">
        <div><dt>Órdenes</dt><dd>{done.length}</dd></div>
        <div><dt>Hamburguesas</dt><dd>{units}</dd></div>
        <div><dt>Total</dt><dd>{formatPrice(done.reduce((n, o) => n + o.total, 0))}</dd></div>
      </dl>
      {favorite && (
        <div className="favorite">
          <Photo slug={favorite.slug} />
          <div><span>Tu favorita</span><h2>{favorite.name}</h2></div>
        </div>
      )}
      {installPrompt
        ? <button type="button" className="btn wide" onClick={install}>Instalar la app</button>
        : <p className="muted">Para instalar la app, usa «Agregar a pantalla de inicio» en el menú de tu navegador.</p>}
      <p className="muted">Tu nombre y tus órdenes se guardan en este dispositivo y se envían al local al confirmar.</p>
      <a href="/">Ir a la web</a>
    </section>
  );
}
