import React, { useState } from 'react';
import { WEEKDAYS, dayLabel, login, logout, monthLabel, monthWeeks, register, shiftMonth, streakOf, updateMe } from '../../shared/account.mjs';
import { BRAND, DISHES, PREFERENCES, findDish, nutritionOf } from '../../shared/dishes.mjs';
import { Facts, Plate, Pref, PrefIcon, Ring, Sheet } from './ui';
import { load, save } from './store';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const formData = (e) => Object.fromEntries(new FormData(e.currentTarget));

const ProfileFields = ({ user = {} }) => (
  <>
    <label>Nombre<input name="name" autoComplete="name" maxLength="60" defaultValue={user.name} /></label>
    <label>Año de nacimiento<input name="birthYear" inputMode="numeric" maxLength="4" placeholder="1995" defaultValue={user.birthYear} /></label>
    <label>Tipo de comida
      <select name="preference" defaultValue={user.preference}>
        {Object.entries(PREFERENCES).map(([id, p]) => <option key={id} value={id}>{p.label}</option>)}
      </select>
    </label>
  </>
);

// --- Acceso ---
export function Access({ notice, onEnter }) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const data = formData(e);
    setBusy(true);
    setError('');
    try {
      onEnter(await (creating ? register(data) : login(data)));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="access">
      <div className="hello"><Ring dish={findDish('ceviche')} /><strong>{BRAND}</strong></div>
      <form className="form" onSubmit={submit} noValidate>
        <h1>{creating ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        {creating && <ProfileFields />}
        <label>Correo<input name="email" type="email" autoComplete="email" /></label>
        <label>Contraseña<input name="password" type="password" maxLength="200" autoComplete={creating ? 'new-password' : 'current-password'} />{creating && <small>Al menos 8 caracteres.</small>}</label>
        <button className="btn" disabled={busy}>{busy ? 'Un momento…' : creating ? 'Crear cuenta' : 'Entrar'}</button>
        <button type="button" className="link" onClick={() => { setCreating(!creating); setError(''); }}>{creating ? 'Ya tengo cuenta' : 'Crear una cuenta'}</button>
      </form>
    </main>
  );
}

// --- Perfil ---
export function Profile({ account, onChange, onLeave }) {
  const { user, visits, picks, today } = account;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (work) => {
    setBusy(true);
    setError('');
    try { await work(); } catch (err) {
      if (err.status === 401) onLeave();
      setError(err.message);
    }
    setBusy(false);
  };
  const submit = (e) => {
    e.preventDefault();
    const data = formData(e);
    run(async () => { onChange(await updateMe(data)); setEditing(false); });
  };

  return (
    <>
      <header className="top">
        <h1>Hola, {user.name.split(' ')[0]}</h1>
        <Pref id={user.preference} />
      </header>
      <dl className="stats">
        <div><dt>Racha</dt><dd>{plural(streakOf(visits, today), 'día', 'días')}</dd></div>
        <div><dt>Con sesión</dt><dd>{plural(visits.length, 'día', 'días')}</dd></div>
        <div><dt>Elegiste</dt><dd>{plural(picks.length, 'plato', 'platos')}</dd></div>
      </dl>
      <section>
        <h2>Tus datos</h2>
        {error && <p className="alert" role="alert">{error}</p>}
        {editing ? (
          <form className="form" onSubmit={submit} noValidate>
            <ProfileFields user={user} />
            <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
            <button type="button" className="link" onClick={() => { setEditing(false); setError(''); }}>Cancelar</button>
          </form>
        ) : (
          <>
            <dl className="data">
              <div><dt>Nombre</dt><dd>{user.name}</dd></div>
              <div><dt>Correo</dt><dd>{user.email}</dd></div>
              <div><dt>Edad</dt><dd>{Number(today.slice(0, 4)) - user.birthYear} años este año</dd></div>
              <div><dt>Tipo de comida</dt><dd>{PREFERENCES[user.preference].label}</dd></div>
            </dl>
            <button type="button" className="btn line wide" onClick={() => setEditing(true)}>Editar mis datos</button>
          </>
        )}
      </section>
      <div className="foot">
        <a className="link" href="/">Ir a la web</a>
        <button type="button" className="link" disabled={busy} onClick={() => run(async () => { await logout(); onLeave(); })}>Cerrar sesión</button>
      </div>
    </>
  );
}

// --- Comida ---
export function Food({ account, onPick }) {
  const { user, picks, today } = account;
  const [filter, setFilter] = useState(user.preference);
  const [open, setOpen] = useState(null);
  const chosen = picks.filter((p) => p.day === today).map((p) => findDish(p.slug)).filter(Boolean);
  const isChosen = (dish) => chosen.includes(dish);
  const shown = DISHES.filter((d) => !isChosen(d) && (filter === 'todos' || d.preference === filter));
  const kcal = chosen.reduce((n, d) => n + nutritionOf(d).kcal, 0);

  return (
    <>
      <header className="top">
        <h1>Tu comida de hoy</h1>
        <p>{chosen.length ? `${plural(chosen.length, 'plato', 'platos')}, ${kcal} kcal en total.` : 'Aún no eliges nada. Empieza por un plato de abajo.'}</p>
      </header>
      {chosen.map((dish) => <Chosen key={dish.slug} dish={dish} day={today} onOpen={() => setOpen(dish)} onRemove={() => onPick(dish.slug, false)} />)}

      <section>
        <h2>{chosen.length ? 'Elige otro plato' : 'Elige un plato'}</h2>
        <div className="chips" role="group" aria-label="Filtrar por tipo de comida">
          {[['todos', 'Todos'], ...Object.entries(PREFERENCES).map(([id, p]) => [id, p.label])].map(([id, label]) => (
            <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{id !== 'todos' && <PrefIcon id={id} />}{label}</button>
          ))}
        </div>
        {shown.length === 0 && <p className="muted">Ya elegiste todos los platos de este tipo.</p>}
        <ul className="list">
          {shown.map((dish) => (
            <li key={dish.slug}>
              <button type="button" onClick={() => setOpen(dish)}>
                <Ring dish={dish} />
                <span><strong>{dish.name}</strong><span>{nutritionOf(dish).kcal} kcal, {dish.minutes} min</span><Pref id={dish.preference} /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {open && <Detail dish={open} chosen={isChosen(open)} onClose={() => setOpen(null)} onPick={onPick} />}
    </>
  );
}

function Chosen({ dish, day, onOpen, onRemove }) {
  // Los pasos marcados se guardan solo en este celular y solo para hoy.
  const key = `steps:${dish.slug}`;
  const [done, setDone] = useState(() => { const s = load(key, null); return s?.day === day ? s.done : []; });
  const toggle = (i) => {
    const next = done.includes(i) ? done.filter((n) => n !== i) : [...done, i];
    setDone(next);
    save(key, { day, done: next });
  };
  return (
    <article className="chosen">
      <button type="button" className="head" onClick={onOpen} aria-label={`Ver detalles de ${dish.name}`}>
        <Ring dish={dish} />
        <span><strong>{dish.name}</strong><span>{nutritionOf(dish).kcal} kcal, {nutritionOf(dish).portion} g</span></span>
      </button>
      <h3>Preparación <small>{done.length} de {dish.steps.length} pasos</small></h3>
      <ol>
        {dish.steps.map((s, i) => <li key={s}><label><input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} /><span>{s}</span></label></li>)}
      </ol>
      <button type="button" className="link" onClick={onRemove}>Quitar de hoy</button>
    </article>
  );
}

function Detail({ dish, chosen, onClose, onPick }) {
  const [busy, setBusy] = useState(false);
  const n = nutritionOf(dish);
  const save = async () => { setBusy(true); await onPick(dish.slug, !chosen); onClose(); };
  return (
    <Sheet title={dish.name} onClose={onClose}>
      <Pref id={dish.preference} />
      <p>{dish.description}</p>
      <Facts dish={dish} />
      <Plate dish={dish} />
      <ul className="serve">
        {n.parts.map((p) => <li key={p.id}><i style={{ '--c': p.color }} /><span><b>{p.label}</b>{p.foods.map((f) => `${f.name}, ${f.grams} g`).join('. ')}</span><b>{p.percent}%</b></li>)}
      </ul>
      <div className="tip"><h3>Suplemento sugerido: {dish.supplement[0]}</h3><p>{dish.supplement[1]}</p><small>Es opcional. Consúltalo antes con un profesional de salud.</small></div>
      <h3>Ingredientes</h3>
      <ul className="dots">{dish.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>
      {dish.vegan && <p><strong>Versión vegana:</strong> {dish.vegan}</p>}
      <h3>Preparación</h3>
      <ol className="steps">{dish.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <div className="act"><button type="button" className="btn" disabled={busy} onClick={save}>{busy ? 'Guardando…' : chosen ? 'Quitar de hoy' : 'Elegir para hoy'}</button></div>
    </Sheet>
  );
}

// --- Calendario ---
export function Calendar({ account }) {
  const { visits, picks, today } = account;
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState(today);
  const on = new Set(visits);
  const first = (visits[0] || today).slice(0, 7);
  const dishes = picks.filter((p) => p.day === day).map((p) => findDish(p.slug)).filter(Boolean);
  const inMonth = visits.filter((v) => v.startsWith(month)).length;

  return (
    <>
      <header className="top">
        <h1>Tu calendario</h1>
        <p>Racha actual: {plural(streakOf(visits, today), 'día', 'días')}. {plural(inMonth, 'día', 'días')} con sesión en este mes.</p>
      </header>
      <section>
        <div className="cal-head">
          <button type="button" aria-label="Mes anterior" disabled={month <= first} onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
          <h3 aria-live="polite">{monthLabel(month)}</h3>
          <button type="button" aria-label="Mes siguiente" disabled={month >= today.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
        </div>
        <table className="cal">
          <thead><tr>{WEEKDAYS.map(([short, long]) => <th key={short} scope="col" abbr={long}>{short}</th>)}</tr></thead>
          <tbody>
            {monthWeeks(month).map((week, w) => (
              <tr key={w}>
                {week.map((d, i) => (
                  <td key={d || i}>
                    {d && (
                      <button type="button" disabled={d > today} aria-pressed={d === day} onClick={() => setDay(d)}
                        className={`day${on.has(d) ? ' on' : ''}${d === today ? ' today' : ''}`}
                        aria-label={`${dayLabel(d)}${d === today ? ', hoy' : ''}${on.has(d) ? ', iniciaste sesión' : ''}`}>{Number(d.slice(8))}</button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="key"><li><i className="on" />Iniciaste sesión</li><li><i className="now" />Hoy</li></ul>
      </section>
      <section className="of-day" aria-live="polite">
        <h2>{dayLabel(day)}</h2>
        <p className="muted">{on.has(day) ? 'Iniciaste sesión este día.' : 'No iniciaste sesión este día.'}{dishes.length === 0 && ' Sin platos elegidos.'}</p>
        <ul className="list">
          {dishes.map((dish) => <li key={dish.slug}><div><Ring dish={dish} /><span><strong>{dish.name}</strong><span>{nutritionOf(dish).kcal} kcal</span></span></div></li>)}
        </ul>
      </section>
    </>
  );
}
