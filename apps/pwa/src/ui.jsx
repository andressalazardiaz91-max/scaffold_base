import React, { useEffect, useRef } from 'react';
import { LEVELS, macrosOf, photoOf } from '../../shared/menu.mjs';

// Decorativa: el nombre siempre va escrito al lado.
export const Photo = ({ slug, mini = true }) => <img className="photo" src={photoOf(slug, { mini })} alt="" />;

export function Macros({ layers }) {
  const { protein, fat } = macrosOf(layers);
  return (
    <dl className="macros">
      <div className="protein" style={{ '--v': protein }}><dt>Proteínas</dt><dd>{protein} g</dd></div>
      <div className="fat" style={{ '--v': fat }}><dt>Grasas</dt><dd>{fat} g</dd></div>
    </dl>
  );
}

export function Level({ level }) {
  const { label, rank } = LEVELS[level] || LEVELS.clasica;
  return <span className={`level ${level}`} title={`Nivel de especialidad ${rank} de 3`}><i aria-hidden="true"><b /></i>{label}</span>;
}

export function Stepper({ qty, max, name, onChange }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Quitar una ${name}`} onClick={() => onChange(qty - 1)}>−</button>
      <output aria-label={`Cantidad de ${name}`}>{qty}</output>
      <button type="button" aria-label={`Agregar una ${name}`} disabled={qty >= max} onClick={() => onChange(qty + 1)}>+</button>
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet">
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="close" aria-label="Cerrar" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const ICONS = {
  menu: <path d="M4 10.5C4 6.9 7.6 4.5 12 4.5s8 2.4 8 6zM3.5 14h17M4.5 17.5h15c0 1.4-1 2.5-2.5 2.5H7c-1.5 0-2.5-1.1-2.5-2.5z" />,
  ofertas: <path d="M12.5 3.5H20a.5.5 0 0 1 .5.5v7.5l-8.8 8.8a1.5 1.5 0 0 1-2.1 0l-5.9-5.9a1.5 1.5 0 0 1 0-2.1zM16.2 7.8h.01" />,
  ordenes: <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8.5h6M9 12.5h6" />,
  perfil: <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.8 3.6-6 7.5-6s6.9 2.2 7.5 6" />
};
export const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);
