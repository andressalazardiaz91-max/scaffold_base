// Gráficos de distribución del plato, como texto SVG para usarlos igual en Astro y en React.
const at = (r, turn) => `${(100 + r * Math.sin(turn * 2 * Math.PI)).toFixed(2)} ${(100 - r * Math.cos(turn * 2 * Math.PI)).toFixed(2)}`;

function slices(parts) {
  let start = 0;
  return parts.map((p) => {
    const slice = { ...p, start, end: start + p.percent / 100 };
    start = slice.end;
    return slice;
  });
}

const describe = (parts) => `Distribución del plato: ${parts.map((p) => `${p.percent}% ${p.label.toLowerCase()}`).join(', ')}`;

// Anillo que rodea la foto del plato.
export function ringSvg(parts) {
  const arcs = slices(parts).map(({ start, end, color }) => {
    const gap = Math.min(0.004, (end - start) / 3);
    return `<path d="M${at(95, start + gap)}A95 95 0 ${end - start > 0.5 ? 1 : 0} 1 ${at(95, end - gap)}" stroke="${color}"/>`;
  });
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${describe(parts)}" fill="none" stroke-width="9">${arcs.join('')}</svg>`;
}

// Plato completo, con el porcentaje escrito en cada parte.
export function plateSvg(parts) {
  const wedges = slices(parts).map(({ start, end, color, percent, id }) => {
    const [x, y] = at(46, (start + end) / 2).split(' ');
    const label = percent >= 8
      ? `<text x="${x}" y="${y}" fill="${id === 'carbohidrato' ? '#33123a' : '#fff'}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700">${percent}%</text>`
      : '';
    return `<path d="M100 100L${at(74, start)}A74 74 0 ${end - start > 0.5 ? 1 : 0} 1 ${at(74, end)}Z" fill="${color}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${label}`;
  });
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${describe(parts)}"><circle cx="100" cy="100" r="98" fill="#fff" stroke="#d3dbcd" stroke-width="2"/><circle cx="100" cy="100" r="80" fill="#f3f6f1" stroke="#e2e8dd"/>${wedges.join('')}</svg>`;
}

const ICONS = {
  carnivoro: '<path d="M14 4c4 0 7 2.6 7 6.5S17.5 18 12.5 18c-1.7 0-2.5 1.5-4.5 1.5-3 0-5-2-5-4.5 0-2.2 1.8-3 2.8-5C7 7 9.5 4 14 4z"/><circle cx="14.5" cy="10" r="2.3"/>',
  marino: '<path d="M3 12c3-4.5 6.5-6 10-6 3.7 0 6.5 2.5 8 6-1.5 3.5-4.3 6-8 6-3.5 0-7-1.5-10-6zM3 7v10M16.5 10.5h.01"/>',
  vegetariano: '<path d="M12 3c3.5 0 6.5 5.5 6.5 10.2a6.5 6.5 0 0 1-13 0C5.5 8.5 8.5 3 12 3z"/><circle cx="12" cy="13.5" r="2.6"/>',
  vegano: '<path d="M5 19C4 10 9 4 20 4c.5 11-5 16.5-13 14M5 20c1-5 4-8.5 9-10.5"/>'
};
export const prefIcon = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;

// Filas de "cuánto servir": parte del plato, alimentos con sus gramos y porcentaje.
export const serveRows = (parts) => parts.map((p) => `<tr><th scope="row"><i style="--c:${p.color}"></i>${p.label}</th><td>${p.foods.map((f) => `<span>${f.name}, ${f.grams} g</span>`).join('')}</td><td class="num">${p.percent}%</td></tr>`).join('');
