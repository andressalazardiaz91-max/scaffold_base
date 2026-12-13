import React, { useState } from 'react';
import { WEEKDAYS, dayLabel, deleteMe, monthLabel, monthWeeks, saveMe, shiftMonth, streakOf } from '../../shared/account.mjs';
import { BRAND, PREFERENCES, findDish } from '../../shared/dishes.mjs';
import { ACTIVITIES, GOALS, SEXES, SOURCES, eatenOn, planOf, portionLabel, recommend } from '../../shared/plan.mjs';
import { Facts, Plate, Pref, PrefIcon, Ring, Sheet } from './ui';
import { load, save } from './store';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const formData = (e) => Object.fromEntries(new FormData(e.currentTarget));

const Choice = ({ label, name, options, value }) => (
  <label>{label}
    <select name={name} defaultValue={value ?? ''}>
      <option value="" disabled>Elige</option>
      {Object.entries(options).map(([id, o]) => <option key={id} value={id}>{o.label || o}</option>)}
    </select>
  </label>
);

// Formulario de datos, para empezar y para editar.
function ProfileForm({ user, notice = '', submit, onSaved, onLost, onCancel, children }) {
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault();
    const data = formData(e);
    setBusy(true);
    setError('');
    try {
      onSaved(await saveMe(data, !user));
    } catch (err) {
      if (err.status === 401) onLost?.();
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <form className="form" onSubmit={send} noValidate>
      {children}
      <label>Nombre<input name="name" autoComplete="given-name" maxLength="60" defaultValue={user?.name} /></label>
      <div className="two">
        <label>Año de nacimiento<input name="birthYear" inputMode="numeric" maxLength="4" placeholder="1995" defaultValue={user?.birthYear} /></label>
        <Choice label="Sexo" name="sex" options={SEXES} value={user?.sex} />
        <label>Peso en kg<input name="weight" inputMode="decimal" maxLength="5" placeholder="68" defaultValue={user?.weight} /></label>
        <label>Talla en cm<input name="height" inputMode="numeric" maxLength="3" placeholder="165" defaultValue={user?.height} /></label>
      </div>
      <Choice label="Cuánto te mueves" name="activity" options={ACTIVITIES} value={user?.activity} />
      <Choice label="Objetivo" name="goal" options={GOALS} value={user?.goal} />
      <Choice label="Tipo de comida" name="preference" options={PREFERENCES} value={user?.preference} />
      <label className="check"><input type="checkbox" name="care" defaultChecked={user?.care} /><span>Estoy embarazada, doy de lactar o tengo una condición médica</span></label>
      {error && <p className="alert" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Un momento…' : submit}</button>
      {onCancel && <button type="button" className="link" onClick={onCancel}>Cancelar</button>}
    </form>
  );
}

// --- Inicio ---
export function Start({ notice, onEnter }) {
  return (
    <main className="access">
      <div className="hello"><Ring dish={findDish('ceviche')} /><strong>{BRAND}</strong></div>
      <ProfileForm submit="Ver mis platos" notice={notice} onSaved={onEnter}>
        <h1>Cuéntanos de ti</h1>
        <p className="muted">Con estos datos calculamos tus calorías, tu porción y los platos que te convienen. No necesitas contraseña.</p>
      </ProfileForm>
    </main>
  );
}

// --- Perfil ---
export function Profile({ account, onChange, onLeave }) {
  const { user, visits, picks, today } = account;
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const plan = planOf(user, today);

  const erase = async () => {
    setBusy(true);
    try { await deleteMe(); onLeave(); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <>
      <header className="top">
        <h1>Hola, {user.name.split(' ')[0]}</h1>
        <Pref id={user.preference} />
      </header>
      <section>
        <h2>Tu meta diaria</h2>
        {plan.day && (
          <dl className="stats">
            <div><dt>Calorías</dt><dd>{plan.day.kcal} kcal</dd></div>
            <div><dt>Proteína</dt><dd>{plan.day.protein} g</dd></div>
            <div><dt>Plato principal</dt><dd>{plan.meal.kcal} kcal</dd></div>
          </dl>
        )}
        {plan.notes.map((n) => <p key={n} className="note">{n}</p>)}
      </section>
      <Week picks={picks} today={today} />
      {!user.care && (
        <section>
          <h2>Suplementos para ti</h2>
          {plan.supplements.length === 0 && <p className="muted">Con tus datos no hay uno que debas priorizar. Cada plato sugiere uno opcional.</p>}
          <ul className="sups">
            {plan.supplements.map((s) => <li key={s.name}><strong>{s.name}</strong><span>{s.why}</span><a href={SOURCES[s.source].url} target="_blank" rel="noreferrer">Ver la fuente</a></li>)}
          </ul>
          {plan.supplements.length > 0 && <p className="muted">Consulta antes con un profesional de salud.</p>}
        </section>
      )}
      <section>
        <h2>Tus datos</h2>
        {editing ? (
          <ProfileForm user={user} submit="Guardar" onLost={onLeave} onSaved={(a) => { onChange(a); setEditing(false); }} onCancel={() => setEditing(false)} />
        ) : (
          <>
            <dl className="data">
              <div><dt>Edad</dt><dd>{plan.age} años este año</dd></div>
              <div><dt>Sexo</dt><dd>{SEXES[user.sex]}</dd></div>
              <div><dt>Peso y talla</dt><dd>{user.weight} kg, {user.height} cm</dd></div>
              <div><dt>Actividad</dt><dd>{ACTIVITIES[user.activity].label}</dd></div>
              <div><dt>Objetivo</dt><dd>{GOALS[user.goal].label}</dd></div>
              <div><dt>Tipo de comida</dt><dd>{PREFERENCES[user.preference].label}</dd></div>
              <div><dt>Días que entraste</dt><dd>{visits.length}, racha de {streakOf(visits, today)}</dd></div>
            </dl>
            <button type="button" className="btn line wide" onClick={() => setEditing(true)}>Editar mis datos</button>
          </>
        )}
      </section>
      <section>
        {error && <p className="alert" role="alert">{error}</p>}
        {asking ? (
          <div className="erase">
            <p>Se borran tus datos, tu calendario y tus platos elegidos. No se puede deshacer.</p>
            <button type="button" className="btn" disabled={busy} onClick={erase}>{busy ? 'Borrando…' : 'Borrar todo'}</button>
            <button type="button" className="link" onClick={() => setAsking(false)}>Conservar mis datos</button>
          </div>
        ) : (
          <div className="foot"><a className="link" href="/">Ir a la web</a><button type="button" className="link" onClick={() => setAsking(true)}>Borrar mis datos</button></div>
        )}
      </section>
    </>
  );
}

// Calorías de los platos elegidos en los últimos 7 días.
function Week({ picks, today }) {
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(`${today}T00:00:00Z`) - (6 - i) * 86400000).toISOString().slice(0, 10));
  const rows = days.map((day) => ({ day, kcal: eatenOn(picks, day).reduce((n, e) => n + e.n.kcal, 0) }));
  const top = Math.max(1, ...rows.map((x) => x.kcal));
  return (
    <section>
      <h2>Tus últimos 7 días</h2>
      <p className="muted">Calorías de los platos que elegiste.</p>
      <ul className="week">
        {rows.map(({ day, kcal }) => (
          <li key={day} aria-label={`${dayLabel(day)}: ${kcal} kcal`}>
            <span className="num">{kcal || ''}</span>
            <span className="col"><b style={{ height: `${(kcal / top) * 100}%` }} /></span>
            <span>{day === today ? 'Hoy' : WEEKDAYS[(new Date(day).getUTCDay() + 6) % 7][0]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// --- Comida ---
const Meter = ({ label, value, goal, unit }) => (
  <div className="meter">
    <span>{label}</span><span><b>{value}</b> de {goal} {unit}</span>
    <div role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax={goal} aria-valuenow={Math.min(value, goal)} aria-valuetext={`${value} de ${goal} ${unit}`}><i style={{ width: `${Math.min(100, (value / goal) * 100)}%` }} /></div>
  </div>
);

export function Food({ account, onPick }) {
  const { picks, today } = account;
  const [filter, setFilter] = useState('todos');
  const [open, setOpen] = useState(null);
  const { plan, dishes } = recommend(account);
  const eaten = eatenOn(picks, today);
  const isChosen = (dish) => eaten.some((e) => e.dish === dish);
  const left = dishes.filter((d) => !isChosen(d.dish));
  const best = left.slice(0, 3);
  const others = left.slice(3);
  const types = Object.keys(PREFERENCES).filter((id) => others.some((d) => d.dish.preference === id));
  const active = types.includes(filter) ? filter : 'todos';
  const total = (key) => eaten.reduce((n, e) => n + e.n[key], 0);

  return (
    <>
      <header className="top">
        <h1>Tu comida de hoy</h1>
        {eaten.length === 0 && <p>Aún no eliges nada. Empieza por un plato recomendado.</p>}
        {plan.day
          ? <><Meter label="Calorías" value={total('kcal')} goal={plan.day.kcal} unit="kcal" /><Meter label="Proteína" value={total('protein')} goal={plan.day.protein} unit="g" /></>
          : eaten.length > 0 && <p>{plural(eaten.length, 'plato', 'platos')}, {total('kcal')} kcal en total.</p>}
      </header>
      {eaten.map((item) => <Chosen key={item.dish.slug} item={item} day={today} onOpen={() => setOpen(item)} onRemove={() => onPick(item.dish.slug, false)} />)}

      {best.length > 0 && (
        <section>
          <h2>Recomendados para ti</h2>
          <ul className="list">{best.map((item) => <Row key={item.dish.slug} item={item} onOpen={() => setOpen(item)} why />)}</ul>
        </section>
      )}
      {others.length > 0 && (
        <section>
          <h2>Otros que puedes comer</h2>
          {types.length > 1 && (
            <div className="chips" role="group" aria-label="Filtrar por tipo de comida">
              {[['todos', 'Todos'], ...types.map((id) => [id, PREFERENCES[id].label])].map(([id, label]) => (
                <button type="button" key={id} aria-pressed={active === id} onClick={() => setFilter(id)}>{id !== 'todos' && <PrefIcon id={id} />}{label}</button>
              ))}
            </div>
          )}
          <ul className="list">{others.filter((d) => active === 'todos' || d.dish.preference === active).map((item) => <Row key={item.dish.slug} item={item} onOpen={() => setOpen(item)} />)}</ul>
        </section>
      )}
      {open && <Detail item={open} chosen={isChosen(open.dish)} onClose={() => setOpen(null)} onPick={onPick} />}
    </>
  );
}

const Row = ({ item: { dish, n, why: reason, vegan }, onOpen, why }) => (
  <li>
    <button type="button" onClick={onOpen}>
      <Ring dish={dish} n={n} />
      <span><strong>{dish.name}</strong><span>{n.kcal} kcal en {n.portion} g, {dish.minutes} min</span>{why && <small>{reason}</small>}<Pref id={vegan ? 'vegano' : dish.preference} /></span>
    </button>
  </li>
);

function Chosen({ item: { dish, n, portion }, day, onOpen, onRemove }) {
  // Los pasos marcados se guardan solo en este celular y solo para hoy.
  const key = `steps:${dish.slug}`;
  const [done, setDone] = useState(() => { const s = load(key, null); return s?.day === day ? s.done : []; });
  const toggle = (i) => {
    const next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i];
    setDone(next);
    save(key, { day, done: next });
  };
  return (
    <article className="chosen">
      <button type="button" className="head" onClick={onOpen} aria-label={`Ver detalles de ${dish.name}`}>
        <Ring dish={dish} n={n} />
        <span><strong>{dish.name}</strong><span>{n.kcal} kcal, {n.portion} g</span><span>{portionLabel(portion)}</span></span>
      </button>
      <h3>Preparación <small>{done.length} de {dish.steps.length} pasos</small></h3>
      <ol>
        {dish.steps.map((s, i) => <li key={s}><label><input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} /><span>{s}</span></label></li>)}
      </ol>
      <button type="button" className="link" onClick={onRemove}>Quitar de hoy</button>
    </article>
  );
}

function Detail({ item: { dish, n, portion, vegan, care }, chosen, onClose, onPick }) {
  const [busy, setBusy] = useState(false);
  const choose = async () => { setBusy(true); await onPick(dish.slug, !chosen); onClose(); };
  return (
    <Sheet title={dish.name} onClose={onClose}>
      <Pref id={vegan ? 'vegano' : dish.preference} />
      <p>{dish.description}</p>
      {vegan && <p className="note">{dish.vegan}</p>}
      <Facts dish={dish} n={n} />
      <Plate n={n} />
      <h3>Cuánto servirte</h3>
      <ul className="serve">
        {n.parts.map((p) => <li key={p.id}><i style={{ '--c': p.color }} /><span><b>{p.label}</b>{p.foods.map((f) => `${f.name}, ${f.grams} g`).join('. ')}</span><b>{p.percent}%</b></li>)}
      </ul>
      <dl className="facts"><div><dt>Proteína</dt><dd>{n.protein} g</dd></div><div><dt>Carbohidratos</dt><dd>{n.carbs} g</dd></div><div><dt>Grasa</dt><dd>{n.fat} g</dd></div></dl>
      {!care && <div className="tip"><h3>Suplemento sugerido: {dish.supplement[0]}</h3><p>{dish.supplement[1]}</p><small>Es opcional. Consúltalo antes con un profesional de salud.</small></div>}
      <h3>Ingredientes</h3>
      {portion !== 1 && <p>Esta lista es para 1 porción. La tuya es {portionLabel(portion)}: multiplica las cantidades por {portion}.</p>}
      <ul className="dots">{dish.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>
      {dish.vegan && !vegan && <p><strong>Versión vegana:</strong> {dish.vegan}</p>}
      <h3>Preparación</h3>
      <ol className="steps">{dish.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <div className="act"><button type="button" className="btn" disabled={busy} onClick={choose}>{busy ? 'Guardando…' : chosen ? 'Quitar de hoy' : 'Elegir para hoy'}</button></div>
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
  const dishes = eatenOn(picks, day);
  const inMonth = visits.filter((v) => v.startsWith(month)).length;

  return (
    <>
      <header className="top">
        <h1>Tu calendario</h1>
        <p>Racha actual: {plural(streakOf(visits, today), 'día', 'días')}. {plural(inMonth, 'día', 'días')} que entraste este mes.</p>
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
                        aria-label={`${dayLabel(d)}${d === today ? ', hoy' : ''}${on.has(d) ? ', entraste' : ''}`}>{Number(d.slice(8))}</button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="key"><li><i className="on" />Entraste</li><li><i className="now" />Hoy</li></ul>
      </section>
      <section className="of-day" aria-live="polite">
        <h2>{dayLabel(day)}</h2>
        <p className="muted">{on.has(day) ? 'Entraste este día.' : 'No entraste este día.'}{dishes.length === 0 && ' Sin platos elegidos.'}</p>
        <ul className="list">
          {dishes.map(({ dish, n }) => <li key={dish.slug}><div><Ring dish={dish} n={n} /><span><strong>{dish.name}</strong><span>{n.kcal} kcal, {n.portion} g</span></span></div></li>)}
        </ul>
      </section>
    </>
  );
}
