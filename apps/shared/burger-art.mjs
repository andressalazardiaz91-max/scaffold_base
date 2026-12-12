import { INGREDIENTS } from './menu.mjs';

// Dibuja cada hamburguesa a partir de sus ingredientes reales. Devuelve un SVG como texto.
// Al ser vectorial y local, también funciona sin conexión en la PWA.

const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const dots = (pts, r, fill) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const seeds = [[96, 34, -28], [130, 20, -12], [166, 30, 6], [202, 20, 16], [234, 38, 30], [112, 54, -18], [150, 48, 0], [190, 50, 10], [76, 56, -34]]
  .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="3.6" transform="rotate(${a} ${x} ${y})" fill="#fff2cf"/>`).join('');

const drip = (fill) => path('M36 0H284Q290 0 290 4T284 8H252Q250 20 243 20T234 8H150Q148 15 142 15T134 8H92Q90 24 82 24T72 8H36Q30 8 30 4T36 0Z', fill);

const DRAW = {
  bunTop: [76, () => path('M32 68C28 24 92 0 160 0S292 24 288 68Q288 76 278 76H42Q32 76 32 68Z', '#e69f3f')
    + path('M214 8C262 18 291 40 288 68Q288 76 278 76H190C236 66 246 34 214 8Z', '#d3872c')
    + path('M54 50C62 26 98 13 128 11C98 22 76 34 68 54Q60 60 54 50Z', '#f6c778') + seeds],
  bunBottom: [38, () => path('M32 4Q32 0 38 0H282Q288 0 288 4V12Q288 38 256 38H64Q32 38 32 12Z', '#e69f3f')
    + rect(32, 0, 256, 8, 4, '#f8d796') + path('M288 10V12Q288 38 256 38H180Q258 36 262 10Z', '#d3872c')],
  beef: [26, () => rect(26, 0, 268, 26, 12, '#6d3421') + rect(38, 3, 230, 6, 3, '#8d4d33')
    + dots([[62, 17], [104, 19], [148, 16], [196, 19], [240, 16], [272, 15]], 3, '#4c2013')],
  veggie: [26, () => rect(28, 0, 264, 26, 12, '#8a6a2f') + rect(40, 3, 226, 6, 3, '#a98743')
    + dots([[58, 16], [120, 18], [182, 15], [238, 18]], 4, '#6f8f35') + dots([[88, 18], [152, 14], [212, 18], [268, 14]], 3.4, '#c4542e')],
  chicken: [32, () => path('M30 16Q24 2 44 4Q58 -4 76 3Q96 -4 116 3Q138 -3 160 3Q184 -4 204 3Q226 -3 246 4Q268 -3 280 6Q300 10 290 22Q284 34 262 30Q240 36 218 30Q192 36 168 30Q142 36 118 30Q92 36 70 30Q40 36 30 16Z', '#d98a2b')
    + dots([[60, 12], [98, 20], [140, 11], [178, 21], [222, 12], [262, 18]], 5, '#efb054') + dots([[80, 23], [120, 13], [160, 20], [202, 13], [244, 23]], 3, '#b56a1a')],
  cheese: [9, () => path('M28 0H292Q296 0 294 4L288 9H258L240 27L220 9H128L108 24L90 9H32L26 4Q24 0 28 0Z', '#fcbf2c')
    + path('M258 9L240 27L220 9Z', '#eda916') + path('M128 9L108 24L90 9Z', '#eda916')],
  lettuce: [13, () => path('M22 7Q24 -2 40 1H280Q296 -2 298 7Q294 18 280 11Q268 22 252 12Q238 22 222 12Q208 23 192 12Q176 22 160 12Q146 23 130 12Q114 22 98 12Q84 22 68 12Q52 22 40 11Q26 18 22 7Z', '#82b844')
    + path('M40 1H280Q288 1 290 4Q160 9 30 4Q32 1 40 1Z', '#a3d062')],
  tomato: [13, () => rect(36, 0, 120, 13, 6, '#dd3a2a') + rect(164, 0, 120, 13, 6, '#dd3a2a')
    + rect(44, 3, 104, 3, 1.5, '#f4796a') + rect(172, 3, 104, 3, 1.5, '#f4796a')],
  onion: [8, () => [[40, 70], [116, 84], [206, 72]].map(([x, w]) => rect(x, 0, w, 8, 4, '#a64d83') + rect(x + 4, 2, w - 8, 3.5, 1.7, '#f6dcea')).join('')],
  caramel: [9, () => path('M34 5Q44 -3 60 2T96 2T132 2T168 2T204 2T240 2T286 4Q290 10 280 9Q262 14 244 8T208 9T172 8T136 9T100 8T62 9Q32 14 34 5Z', '#a9602a')
    + path('M50 4Q80 0 110 4T170 4T230 4Q200 8 170 6T110 6T50 4Z', '#cf8a4a')],
  rings: [20, () => [38, 102, 166, 230].map((x) => rect(x, 0, 54, 20, 10, '#d98a2b') + rect(x + 6, 3, 34, 4, 2, '#f1bb68') + rect(x + 14, 10, 26, 5, 2.5, '#9c5714')).join('')],
  pickle: [9, () => [46, 104, 162, 220].map((x) => rect(x, 0, 52, 9, 4.5, '#6f8f2d') + rect(x + 5, 2, 42, 4, 2, '#b4c860')).join('')],
  bacon: [13, () => path('M20 6Q40 -5 62 3T106 3T150 3T194 3T238 3T300 4V12Q280 18 258 11T214 12T170 11T126 12T82 11T38 12Q22 16 20 6Z', '#b23a2a')
    + path('M26 7Q44 1 64 7T108 7T152 7T196 7T240 7T296 7Q268 12 240 10T196 10T152 10T108 10T64 10T26 7Z', '#f4bda0')],
  egg: [13, () => path('M28 6Q32 -2 60 1Q160 -5 262 1Q294 -1 294 7Q290 18 268 12Q252 22 234 12Q160 16 96 12Q82 20 66 12Q36 18 28 6Z', '#fffdf6')
    + path('M118 3Q124 -12 160 -12T202 3Q160 9 118 3Z', '#fdb515') + path('M134 -3Q142 -9 158 -9Q146 -6 140 -1Z', '#ffdc7c')],
  sauce: [8, () => drip('#f28d52')],
  bbq: [8, () => drip('#7c2415')]
};

/**
 * gap: separación entre capas (vista desarmada). labels: escribe el nombre de cada ingrediente.
 */
export function burgerArt(layers, { gap = 0, labels = false } = {}) {
  const known = layers.filter((l) => DRAW[l]);
  let y = 14;
  const placed = known.map((type) => {
    const [h, draw] = DRAW[type];
    const item = { type, y, h, draw };
    y += h + gap;
    return item;
  });
  const height = y - gap + 14;
  const width = labels ? 580 : 320;
  const shadow = `<ellipse cx="160" cy="${height - 10}" rx="132" ry="8" fill="#2b1512" opacity=".14"/>`;
  // De abajo hacia arriba, para que el queso y las salsas caigan sobre la capa inferior.
  const body = [...placed].reverse().map((p) => `<g transform="translate(0 ${p.y})">${p.draw()}</g>`).join('');
  const text = labels ? placed.map((p) => {
    const cy = p.y + p.h / 2;
    return `<path d="M302 ${cy}H338" stroke="#2b1512" stroke-width="1.5" opacity=".45"/><text x="348" y="${cy + 7}" font-size="21" font-weight="600" fill="#2b1512">${INGREDIENTS[p.type]}</text>`;
  }).join('') : '';
  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${shadow}${body}${text}</svg>`;
}

// Ingredientes sin repetir, sin contar el pan: [{ label, count }]
export function ingredientList(layers) {
  const counts = new Map();
  layers.filter((l) => INGREDIENTS[l] && !l.startsWith('bun')).forEach((l) => counts.set(l, (counts.get(l) || 0) + 1));
  return [...counts].map(([type, count]) => ({ label: INGREDIENTS[type], count }));
}
