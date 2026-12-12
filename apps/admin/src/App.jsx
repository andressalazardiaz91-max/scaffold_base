import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, LEVELS, formatPrice, macrosOf, photoOf } from '../../shared/menu.mjs';

const REFRESH_MS = 10000;
const LOW_STOCK = 10;

// Los rangos los calcula el servidor (segmentOf en server/src/db.js).
const SEGMENTS = [
  ['frecuente', 'Frecuentes', '8 hamburguesas o más'],
  ['habitual', 'Habituales', 'De 4 a 7 hamburguesas'],
  ['ocasional', 'Ocasionales', 'Hasta 3 hamburguesas']
];

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return res.json();
}

export default function App() {
  const [access, setAccess] = useState('comprobando'); // comprobando | fuera | dentro
  const [notice, setNotice] = useState('');

  useEffect(() => {
    getJson('/api/admin/session')
      .then((s) => setAccess(s.authenticated ? 'dentro' : 'fuera'))
      .catch(() => { setNotice('El servidor no responde. Comprueba que esté en marcha.'); setAccess('fuera'); });
  }, []);

  const leave = useCallback((message) => {
    setNotice(message);
    setAccess('fuera');
  }, []);

  if (access === 'comprobando') return <p className="wrap loading" role="status">Comprobando acceso…</p>;
  if (access === 'fuera') return <Login notice={notice} onEnter={() => setAccess('dentro')} />;
  return <Dashboard leave={leave} />;
}

function Login({ notice, onEnter }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('Escribe la contraseña.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (res.ok) {
        onEnter();
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'No se pudo iniciar sesión.');
    } catch {
      setError('El servidor no responde. Inténtalo de nuevo.');
    }
    setBusy(false);
  };

  return (
    <main className="login">
      <form onSubmit={submit} noValidate>
        <strong className="brand"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="34" height="34" />{BRAND}</strong>
        <h1>Administración</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        <input type="text" name="username" value="admin" autoComplete="username" readOnly hidden />
        <label htmlFor="password">Contraseña</label>
        <input id="password" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <a href="/">Ir a la web</a>
      </form>
    </main>
  );
}

function Dashboard({ leave }) {
  const [data, setData] = useState({ health: null, burgers: null, stats: null });
  const [updatedAt, setUpdatedAt] = useState(null);
  const [failed, setFailed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    const [health, burgers, stats] = await Promise.allSettled([
      getJson('/api/health'), getJson('/api/products'), getJson('/api/stats')
    ]);
    if (!mounted.current) return;
    if (stats.reason?.status === 401) {
      leave('Tu sesión terminó. Vuelve a entrar.');
      return;
    }
    // Ante un fallo se conserva el último dato bueno y se avisa.
    setData((prev) => ({
      health: health.status === 'fulfilled' ? health.value : null,
      burgers: burgers.status === 'fulfilled' ? burgers.value.data : prev.burgers,
      stats: stats.status === 'fulfilled' ? stats.value.data : prev.stats
    }));
    const ok = burgers.status === 'fulfilled' && stats.status === 'fulfilled';
    setFailed(!ok);
    if (ok) setUpdatedAt(new Date());
  }, [leave]);

  useEffect(() => {
    mounted.current = true;
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, [refresh]);

  const logout = async () => {
    setLeaving(true);
    const ok = await fetch('/api/admin/logout', { method: 'POST' }).then((r) => r.ok, () => false);
    if (ok) {
      leave('');
      return;
    }
    // Sin respuesta, la sesión sigue abierta: no se finge lo contrario.
    setLeaving(false);
    setFailed(true);
  };

  const { health, burgers, stats } = data;

  return (
    <>
      <header className="bar">
        <div className="wrap">
          <strong className="brand"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="34" height="34" />{BRAND}</strong>
          <nav aria-label="Otras apps"><a href="/">Ver la web</a><a href="/app/">Ver la app</a><button type="button" disabled={leaving} onClick={logout}>Salir</button></nav>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <h1>Resumen del local</h1>
          <p className="muted">{updatedAt ? `Actualizado a las ${updatedAt.toLocaleTimeString('es')}` : 'Cargando…'}</p>
        </div>
        {failed && <p className="alert" role="alert">No pudimos leer los datos del servidor. {updatedAt ? 'Ves la última lectura correcta.' : 'Comprueba que esté en marcha.'} Reintentamos cada 10 segundos.</p>}

        {stats && <Totals totals={stats.totals} />}
        <div className="cols">
          {stats && <Customers customers={stats.customers} />}
          <Database health={health} checked={Boolean(updatedAt) || failed} />
        </div>
        {burgers && <Burgers burgers={burgers} sold={stats?.sold || {}} />}
      </main>
    </>
  );
}

function Totals({ totals }) {
  const items = [
    ['Ingresos simulados', formatPrice(totals.revenue)],
    ['Órdenes', totals.orders],
    ['Hamburguesas vendidas', totals.units],
    ['Clientes', totals.customers],
    ['Ticket promedio', formatPrice(totals.averageTicket)]
  ];
  return <dl className="totals">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function Customers({ customers }) {
  const [segment, setSegment] = useState(null);
  const shown = customers.filter((c) => !segment || c.segment === segment);
  const top = Math.max(1, ...customers.map((c) => c.spent));
  const demo = customers.filter((c) => c.demo).length;

  return (
    <section>
      <h2>Clientes según consumo</h2>
      {demo > 0 && <p className="muted">Incluye {demo} clientes de ejemplo. No aparecen al conectar MySQL.</p>}
      <div className="segments" role="group" aria-label="Filtrar clientes por consumo">
        {SEGMENTS.map(([id, label, range]) => {
          const group = customers.filter((c) => c.segment === id);
          return (
            <button type="button" key={id} aria-pressed={segment === id} onClick={() => setSegment(segment === id ? null : id)}>
              <strong>{group.length}</strong>
              <span>{label}</span>
              <small>{range}</small>
              <small>{formatPrice(group.reduce((n, c) => n + c.spent, 0))} en total</small>
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className="empty">{customers.length ? 'Ningún cliente en este grupo.' : 'Aún no hay clientes. Aparecerán con la primera orden de la app.'}</p>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr><th>Cliente</th><th className="num">Órdenes</th><th className="num">Burgers</th><th>Gasto</th><th>Favorita</th></tr></thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.name}</th>
                  <td className="num">{c.orders}</td>
                  <td className="num">{c.units}</td>
                  <td><div className="spend"><i style={{ width: `${(c.spent / top) * 100}px` }} />{formatPrice(c.spent)}</div></td>
                  <td>{c.favorite || 'Sin datos'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Database({ health, checked }) {
  const db = health?.database;
  let state = { tone: 'warn', icon: '…', title: 'Comprobando', text: '' };
  if (!health && checked) {
    state = { tone: 'bad', icon: '✕', title: 'Servidor sin respuesta', text: 'No pudimos consultar el estado.' };
  } else if (db?.connected) {
    state = { tone: 'ok', icon: '✓', title: 'MySQL conectado', text: 'La carta, las órdenes y los clientes se guardan en la base.' };
  } else if (db?.configured) {
    state = { tone: 'bad', icon: '✕', title: 'MySQL sin conexión', text: 'La app guarda las órdenes en el celular y las envía al volver la conexión.' };
  } else if (db) {
    state = { tone: 'warn', icon: '!', title: 'En memoria', text: 'Las órdenes se pierden al reiniciar el servidor. Define DB_HOST o DATABASE_URL para guardarlas.' };
  }
  const minutes = health ? Math.floor(health.uptime / 60) : 0;
  return (
    <section className="db">
      <h2>Base de datos</h2>
      <p className={`state ${state.tone}`} role="status"><b aria-hidden="true">{state.icon}</b>{state.title}</p>
      <p>{state.text}</p>
      {db && (
        <dl>
          {db.host && <div><dt>Servidor</dt><dd>{db.host}</dd></div>}
          {db.database && <div><dt>Base</dt><dd>{db.database}</dd></div>}
          {db.latencyMs != null && <div><dt>Respuesta</dt><dd>{db.latencyMs} ms</dd></div>}
          <div><dt>Servidor activo</dt><dd>{minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`}</dd></div>
          {db.error && <div><dt>Último error</dt><dd>{db.error}</dd></div>}
        </dl>
      )}
    </section>
  );
}

function stockState(stock) {
  if (stock <= 0) return ['bad', '✕', 'Agotada'];
  if (stock <= LOW_STOCK) return ['warn', '!', 'Quedan pocas'];
  return ['ok', '✓', 'Disponible'];
}

function Burgers({ burgers, sold }) {
  const [all, setAll] = useState(false);
  const available = burgers.filter((b) => b.stock > 0);
  const shown = all ? burgers : available;
  return (
    <section>
      <div className="title">
        <h2>Hamburguesas disponibles <span className="muted">{available.length} de {burgers.length}</span></h2>
        <label className="check"><input id="show-all" type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />Mostrar también las agotadas</label>
      </div>
      {shown.length === 0 ? <p className="empty">No hay hamburguesas disponibles.</p> : (
        <div className="scroll">
          <table className="burgers">
            <thead><tr><th>Hamburguesa</th><th>Nivel</th><th className="num">Precio</th><th className="num">Proteínas</th><th className="num">Grasas</th><th className="num">Vendidas</th><th className="num">Stock</th><th>Estado</th></tr></thead>
            <tbody>
              {shown.map((b) => {
                const [tone, icon, label] = stockState(b.stock);
                const { protein, fat } = macrosOf(b.layers);
                return (
                  <tr key={b.id}>
                    <th scope="row"><div className="name"><img src={photoOf(b.slug, { mini: true })} alt="" width="52" height="52" loading="lazy" />{b.name}</div></th>
                    <td><span className={`level ${b.level}`}><i aria-hidden="true"><b /></i>{LEVELS[b.level]?.label || b.level}</span></td>
                    <td className="num">{formatPrice(b.price)}</td>
                    <td className="num">{protein} g</td>
                    <td className="num">{fat} g</td>
                    <td className="num">{sold[b.slug] || 0}</td>
                    <td className="num">{b.stock}</td>
                    <td><span className={`state ${tone}`}><b aria-hidden="true">{icon}</b>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
