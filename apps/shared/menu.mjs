// Fuente única del catálogo: la usan la landing, la PWA, el admin y el servidor.

export const BRAND = 'Hamburger Rapid';

// Cambia aquí la moneda para todas las apps.
export const CURRENCY = { symbol: '$', decimals: 2 };

// Nivel de especialidad, de menor a mayor elaboración.
export const LEVELS = {
  clasica: { label: 'Clásica', rank: 1 },
  especial: { label: 'Especial', rank: 2 },
  suprema: { label: 'Suprema', rank: 3 }
};

// Cada ingrediente con sus gramos estimados de [proteína, grasa] por porción.
// Son valores de referencia: cámbialos por los de tus proveedores antes de publicarlos como definitivos.
export const INGREDIENTS = {
  bunTop: { label: 'Pan brioche', macros: [3, 2.5] },
  bunBottom: { label: 'Pan brioche', macros: [3, 2.5] },
  beef: { label: 'Carne de 120 g', macros: [23, 16] },
  beefXl: { label: 'Carne de 150 g', macros: [29, 20] },
  chicken: { label: 'Pollo crispy', macros: [24, 17] },
  veggie: { label: 'Medallón de quinua', macros: [9, 6] },
  cheddar: { label: 'Queso cheddar', macros: [5, 7] },
  white: { label: 'Queso blanco', macros: [5, 6] },
  bacon: { label: 'Tocino', macros: [6, 7] },
  avocado: { label: 'Crema de palta', macros: [0.8, 6] },
  greens: { label: 'Hojas verdes', macros: [0.3, 0] },
  lettuce: { label: 'Lechuga', macros: [0.2, 0] },
  tomato: { label: 'Tomate', macros: [0.3, 0.1] },
  onion: { label: 'Cebolla morada', macros: [0.2, 0] },
  caramel: { label: 'Cebolla caramelizada', macros: [0.3, 1.5] },
  jam: { label: 'Cebolla BBQ', macros: [0.4, 0.5] },
  pickle: { label: 'Pepinillos', macros: [0.1, 0] },
  sauce: { label: 'Salsa de la casa', macros: [0.2, 7] }
};

// `layers` va de arriba hacia abajo: define los ingredientes y sus proteínas y grasas.
// La foto de cada hamburguesa está en apps/ecommerce/public/burgers/<slug>.webp y <slug>-mini.webp.
export const BURGERS = [
  {
    id: 1, slug: 'rey-de-las-burgers', name: 'Rey de las Burgers', level: 'suprema', price: 16.9, stock: 40,
    description: 'Dos carnes de 150 g con cheddar y queso blanco en cada una, lechuga, tomate y pepinillos.',
    layers: ['bunTop', 'lettuce', 'pickle', 'tomato', 'cheddar', 'white', 'beefXl', 'cheddar', 'white', 'beefXl', 'bunBottom']
  },
  {
    id: 2, slug: 'burger-real-clasica', name: 'Burger Real Clásica', level: 'clasica', price: 9.9, stock: 60,
    description: 'Carne, cheddar fundido, lechuga, tomate y salsa de la casa. La receta de siempre.',
    layers: ['bunTop', 'sauce', 'tomato', 'lettuce', 'cheddar', 'beef', 'bunBottom']
  },
  {
    id: 3, slug: 'burger-real-doble', name: 'Burger Real Doble', level: 'especial', price: 12.9, stock: 50,
    description: 'La Real Clásica con el doble de carne y el doble de cheddar.',
    layers: ['bunTop', 'cheddar', 'beef', 'cheddar', 'beef', 'lettuce', 'tomato', 'sauce', 'bunBottom']
  },
  {
    id: 4, slug: 'burger-doble-especial', name: 'Burger Doble Especial', level: 'especial', price: 13.9, stock: 45,
    description: 'Dos carnes, doble cheddar y mucha cebolla caramelizada, con tomate, pepinillos y salsa de la casa.',
    layers: ['bunTop', 'caramel', 'cheddar', 'beef', 'caramel', 'cheddar', 'beef', 'tomato', 'pickle', 'sauce', 'bunBottom']
  },
  {
    id: 5, slug: 'clasica-sencilla', name: 'Clásica Sencilla', level: 'clasica', price: 7.5, stock: 70,
    description: 'Pan, carne, cheddar y hojas verdes. Cuatro cosas bien hechas.',
    layers: ['bunTop', 'cheddar', 'beef', 'greens', 'bunBottom']
  },
  {
    id: 6, slug: 'clasica-con-queso', name: 'Clásica con Queso', level: 'clasica', price: 8.9, stock: 65,
    description: 'Doble cheddar fundido sobre la carne y salsa de la casa que se desborda.',
    layers: ['bunTop', 'sauce', 'cheddar', 'cheddar', 'beef', 'bunBottom']
  },
  {
    id: 7, slug: 'verde-rapida', name: 'Verde Rápida', level: 'clasica', price: 10.5, stock: 30,
    description: 'Medallón de quinua y vegetales, crema de palta, tomate y hojas verdes. Sin carne.',
    layers: ['bunTop', 'avocado', 'greens', 'tomato', 'veggie', 'bunBottom']
  },
  {
    id: 8, slug: 'crispy-rapida', name: 'Crispy Rápida', level: 'especial', price: 11.5, stock: 40,
    description: 'Pollo empanizado y crujiente con cheddar, cebolla morada y salsa de la casa.',
    layers: ['bunTop', 'sauce', 'onion', 'cheddar', 'chicken', 'bunBottom']
  },
  {
    id: 9, slug: 'ahumada-bbq', name: 'Ahumada BBQ', level: 'especial', price: 12.5, stock: 40,
    description: 'Tocino crocante y cebolla cocinada en salsa BBQ sobre cheddar fundido, con pepinillos.',
    layers: ['bunTop', 'bacon', 'jam', 'cheddar', 'beef', 'pickle', 'sauce', 'bunBottom']
  },
  {
    id: 10, slug: 'triple-rapid', name: 'Triple Rapid', level: 'suprema', price: 17.9, stock: 25,
    description: 'Tres carnes, tres quesos, tomate y hojas verdes. Nuestra burger con más proteína.',
    layers: ['bunTop', 'cheddar', 'beef', 'cheddar', 'beef', 'cheddar', 'beef', 'tomato', 'greens', 'sauce', 'bunBottom']
  }
];

// Gramos totales de proteína y grasa, redondeados.
export function macrosOf(layers) {
  const sum = (i) => Math.round(layers.reduce((n, l) => n + (INGREDIENTS[l]?.macros[i] || 0), 0));
  return { protein: sum(0), fat: sum(1) };
}

// Ingredientes sin repetir: [{ label, count }]. El pan cuenta una vez.
export function ingredientList(layers) {
  const counts = new Map();
  layers.filter((l) => INGREDIENTS[l] && l !== 'bunBottom').forEach((l) => counts.set(l, (counts.get(l) || 0) + 1));
  return [...counts].map(([type, count]) => ({ label: INGREDIENTS[type].label, count }));
}

// Las hamburguesas creadas por la API no tienen foto propia: usan el logo.
export function photoOf(slug, { mini = false } = {}) {
  return BURGERS.some((b) => b.slug === slug) ? `/burgers/${slug}${mini ? '-mini' : ''}.webp` : '/favicon.svg';
}

// Se aplica una sola oferta por orden.
export const OFFERS = [
  {
    id: 'duo', title: 'Dúo Rapid', value: '15%', type: 'percent', amount: 15, minUnits: 2,
    description: '15% de descuento al llevar dos hamburguesas o más.', art: 'burger-real-clasica'
  },
  {
    id: 'corona', title: 'Corona del Rey', value: `${CURRENCY.symbol}3`, type: 'fixed', amount: 3, burger: 'rey-de-las-burgers',
    description: `${CURRENCY.symbol}3 menos en tu orden si incluye una Rey de las Burgers.`, art: 'rey-de-las-burgers'
  },
  {
    id: 'mesa', title: 'Mesa completa', value: '20%', type: 'percent', amount: 20, minSubtotal: 50,
    description: `20% de descuento en órdenes desde ${CURRENCY.symbol}50.`, art: 'triple-rapid'
  }
];

export const formatPrice = (n) => `${CURRENCY.symbol}${Number(n).toLocaleString('en-US', {
  minimumFractionDigits: CURRENCY.decimals, maximumFractionDigits: CURRENCY.decimals
})}`;

// items: [{ slug, price, qty }]. La app y el servidor calculan el total con esta misma función.
export function quoteOrder(items, offerId) {
  const units = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((c, i) => c + Math.round(i.price * 100) * i.qty, 0);
  const offer = OFFERS.find((o) => o.id === offerId) || null;

  let missing = null;
  if (offer?.minUnits && units < offer.minUnits) {
    const n = offer.minUnits - units;
    missing = `Agrega ${n} hamburguesa${n > 1 ? 's' : ''} más para usar esta oferta.`;
  } else if (offer?.burger && !items.some((i) => i.slug === offer.burger)) {
    missing = `Agrega una ${BURGERS.find((b) => b.slug === offer.burger).name} para usar esta oferta.`;
  } else if (offer?.minSubtotal && subtotal < offer.minSubtotal * 100) {
    missing = `Te faltan ${formatPrice(offer.minSubtotal - subtotal / 100)} para usar esta oferta.`;
  }

  let discount = 0;
  if (offer && !missing) {
    discount = offer.type === 'percent' ? Math.round((subtotal * offer.amount) / 100) : offer.amount * 100;
    discount = Math.min(discount, subtotal);
  }
  return {
    units,
    subtotal: subtotal / 100,
    discount: discount / 100,
    total: (subtotal - discount) / 100,
    offerId: discount > 0 ? offer.id : null,
    missing
  };
}
