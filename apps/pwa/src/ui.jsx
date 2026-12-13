import React, { useEffect, useRef } from 'react';
import { PREFERENCES, nutritionOf, photoOf } from '../../shared/dishes.mjs';
import { plateSvg, prefIcon, ringSvg } from '../../shared/plate.mjs';

const Svg = ({ as: Tag = 'span', html, ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;

export const Pref = ({ id }) => <span className="pref"><Svg html={prefIcon(id)} />{PREFERENCES[id].label}</span>;
export const PrefIcon = ({ id }) => <Svg className="pref-icon" html={prefIcon(id)} />;

export const Ring = ({ dish, mini = true }) => (
  <span className="ring"><img src={photoOf(dish.slug, { mini })} alt="" /><Svg html={ringSvg(nutritionOf(dish).parts)} /></span>
);

export const Plate = ({ dish }) => <Svg as="div" className="plate" html={plateSvg(nutritionOf(dish).parts)} />;

export function Facts({ dish }) {
  const n = nutritionOf(dish);
  return (
    <dl className="facts">
      <div><dt>Calorías</dt><dd>{n.kcal} kcal</dd></div>
      <div><dt>Porción</dt><dd>{n.portion} g</dd></div>
      <div><dt>Preparación</dt><dd>{dish.minutes} min</dd></div>
    </dl>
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
          <button type="button" className="close" aria-label="Cerrar" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const ICONS = {
  perfil: <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.500c.6-3.8 3.6-6 7.5-6s6.9 2.2 7.5 6" />,
  comida: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4" /></>,
  calendario: <path d="M4 6.500h16v13.500H4zM4 10.500h16M8 3.500v4M16 3.500v4M9 15l2 2 4-3.5" />
};
export const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);
