import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, PREFERENCES, findDish, photoOf } from '../../shared/dishes.mjs';
import { prefIcon } from '../../shared/plate.mjs';

const REFRESH_MS = 10000;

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
  const [data, setData] = useState({ health: null, stats: null });
  const [updatedAt, setUpdatedAt] = useState(null);
  const [failed, setFailed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    const [health, stats] = await Promise.allSettled([getJson('/api/health'), getJson('/api/stats')]);
    if (!mounted.current) return;
    if (stats.reason?.status === 401) {
      leave('Tu sesión terminó. Vuelve a entrar.');
      return;
    }
    // Ante un fallo se conserva el último dato bueno y se avisa.
    setData((prev) => ({
      health: health.status === 'fulfilled' ? health.value : null,
      stats: stats.status === 'fulfilled' ? stats.value.data : prev.stats
    }));
    const ok = stats.status === 'fulfilled';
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

  const { health, stats } = data;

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
          <h1>Quiénes usan Molly</h1>
          <p className="muted">{updatedAt ? `Actualizado a las ${updatedAt.toLocaleTimeString('es')}` : 'Cargando…'}</p>
        </div>
        {failed && <p className="alert" role="alert">No pudimos leer los datos del servidor. {updatedAt ? 'Ves la última lectura correcta.' : 'Comprueba que esté en marcha.'} Reintentamos cada 10 segundos.</p>}

        {stats && (
          <>
            <Totals totals={stats.totals} demo={stats.demoUsers} />
            <div className="charts">
              <Preferences rows={stats.byPreference} total={stats.totals.users} />
              <Ages rows={stats.byAge} total={stats.totals.users} />
            </div>
          </>
        )}
        <div className="cols">
          {stats && <Dishes rows={stats.byDish} total={stats.totals.picks} />}
          <Database health={health} checked={Boolean(updatedAt) || failed} />
        </div>
      </main>
    </>
  );
}

function Totals({ totals, demo }) {
  const items = [
    ['Personas con datos', totals.users],
    ['Entraron hoy', totals.visitsToday],
    ['Edad promedio', totals.averageAge === null ? 'Sin datos' : `${totals.averageAge} años`],
    ['Platos elegidos', totals.picks]
  ];
  return (
    <div>
      <dl className="totals">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {demo > 0 && <p className="muted">Incluye {demo} personas de ejemplo, para que veas los gráficos con datos. No aparecen al conectar MySQL.</p>}
    </div>
  );
}

const share = (count, total) => (total ? Math.round((count / total) * 100) : 0);
const people = (n) => `${n} ${n === 1 ? 'persona' : 'personas'}`;

// Un solo color: la longitud compara cantidades y el texto dice de qué se trata.
function Preferences({ rows, total }) {
  const top = Math.max(1, ...rows.map((r) => r.count));
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  return (
    <section>
      <h2>Tipo de comida preferido</h2>
      {total === 0 ? <p className="empty">Aparecerá cuando alguien ingrese sus datos.</p> : (
        <ul className="bars">
          {sorted.map(({ id, count }) => (
            <li key={id} tabIndex={0} data-tip={`${people(count)}, ${share(count, total)}% del total`}>
              <span className="name"><i dangerouslySetInnerHTML={{ __html: prefIcon(id) }} />{PREFERENCES[id].label}</span>
              <span className="track"><b style={{ width: `${(count / top) * 100}%` }} /></span>
              <span className="value">{count} <small>{share(count, total)}%</small></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Ages({ rows, total }) {
  const top = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section>
      <h2>Edades de quienes ingresan</h2>
      {total === 0 ? <p className="empty">Aparecerá cuando alguien ingrese sus datos.</p> : (
        <ul className="columns">
          {rows.map(({ label, count }) => (
            <li key={label} tabIndex={0} data-tip={`${people(count)}, ${share(count, total)}% del total`}>
              <span className="value">{count}</span>
              <span className="col"><b style={{ height: `${(count / top) * 100}%` }} /></span>
              <span className="label">{label}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Dishes({ rows, total }) {
  const [filter, setFilter] = useState('todos');
  const top = Math.max(1, ...rows.map((r) => r.count));
  const shown = rows.filter(({ slug }) => filter === 'todos' || findDish(slug).preference === filter);
  return (
    <section>
      <h2>Comidas más elegidas</h2>
      <div className="filters" role="group" aria-label="Filtrar platos por tipo de comida">
        {[['todos', 'Todas'], ...Object.entries(PREFERENCES).map(([id, p]) => [id, p.label])].map(([id, label]) => (
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      {total === 0 ? <p className="empty">Aún nadie elige un plato. Aparecerán aquí cuando lo hagan en la web o en la app.</p> : (
        <ol className="bars dishes">
          {shown.map(({ slug, count }) => {
            const dish = findDish(slug);
            return (
              <li key={slug} tabIndex={0} data-tip={`Elegido ${count} ${count === 1 ? 'vez' : 'veces'}, ${share(count, total)}% del total`}>
                <span className="name"><img src={photoOf(slug, { mini: true })} alt="" width="44" height="44" loading="lazy" /><span>{dish.name}<small>{PREFERENCES[dish.preference].label}</small></span></span>
                <span className="track"><b style={{ width: `${(count / top) * 100}%` }} /></span>
                <span className="value">{count}</span>
              </li>
            );
          })}
        </ol>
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
    state = { tone: 'ok', icon: '✓', title: 'MySQL conectado', text: 'Los perfiles, los días de ingreso y los platos elegidos se guardan en la base.' };
  } else if (db?.configured) {
    state = { tone: 'bad', icon: '✕', title: 'MySQL sin conexión', text: 'Nadie puede guardar sus datos ni elegir platos hasta recuperar la conexión.' };
  } else if (db) {
    state = { tone: 'warn', icon: '!', title: 'En memoria', text: 'Los perfiles se pierden al reiniciar el servidor. Define DB_HOST o DATABASE_URL para guardarlas.' };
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
