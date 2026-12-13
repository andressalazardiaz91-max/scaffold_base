import React, { useCallback, useEffect, useState } from 'react';
import { getMe, setPick } from '../../shared/account.mjs';
import { BRAND } from '../../shared/dishes.mjs';
import { Access, Calendar, Food, Profile } from './screens';
import { Icon } from './ui';
import { load, save } from './store';

const TABS = [['perfil', 'Perfil'], ['comida', 'Comida'], ['calendario', 'Calendario']];

export default function App() {
  // La última copia guardada permite ver la comida y el calendario sin conexión.
  const [account, setAccount] = useState(() => load('account', null));
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState('comida');
  const [online, setOnline] = useState(navigator.onLine);
  const [problem, setProblem] = useState('');

  useEffect(() => save('account', account), [account]);

  const refresh = useCallback(async () => {
    try {
      setAccount(await getMe());
      setProblem('');
    } catch (error) {
      setProblem(error.message);
    }
    setChecked(true);
  }, []);

  useEffect(() => {
    refresh();
    const up = () => { setOnline(true); refresh(); };
    const down = () => setOnline(false);
    // Al volver a la app se marca el día, aunque siguiera abierta desde ayer.
    const visible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    document.addEventListener('visibilitychange', visible);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [refresh]);

  const pick = async (slug, chosen) => {
    try {
      setAccount(await setPick(slug, chosen));
      setProblem('');
    } catch (error) {
      if (error.status === 401) setAccount(null);
      setProblem(error.message);
    }
  };

  const go = (id) => { setTab(id); window.scrollTo(0, 0); };

  if (!account && !checked) return <p className="loading" role="status">Abriendo {BRAND}…</p>;
  if (!account) return <Access notice={problem} onEnter={(a) => { setProblem(''); setAccount(a); go('comida'); }} />;

  return (
    <>
      <main>
        {!online && <p className="note" role="status">Sin conexión. Ves lo último que guardamos en este celular.</p>}
        {online && problem && <p className="alert" role="alert">{problem}</p>}
        {tab === 'perfil' && <Profile account={account} onChange={setAccount} onLeave={() => setAccount(null)} />}
        {tab === 'comida' && <Food account={account} onPick={pick} />}
        {tab === 'calendario' && <Calendar account={account} />}
      </main>
      <nav className="tabs" aria-label="Secciones">
        {TABS.map(([id, label]) => (
          <button type="button" key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}><Icon name={id} />{label}</button>
        ))}
      </nav>
    </>
  );
}
