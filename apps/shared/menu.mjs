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

export const INGREDIENTS = {
  bunTop: 'Pan brioche',
  bunBottom: 'Base tostada',
  beef: 'Carne a la plancha',
  chicken: 'Pollo crispy',
  veggie: 'Medallón de lentejas',
  cheese: 'Queso cheddar',
  lettuce: 'Lechuga',
  tomato: 'Tomate',
  onion: 'Cebolla morada',
  caramel: 'Cebolla caramelizada',
  rings: 'Aros de cebolla',
  pickle: 'Pepinillos',
  bacon: 'Tocino',
  egg: 'Huevo frito',
  sauce: 'Salsa de la casa',
  bbq: 'Salsa BBQ'
};

// `layers` va de arriba hacia abajo y define tanto la ilustración como los ingredientes.
export const BURGERS = [
  {
    id: 1, slug: 'rey-de-las-burgers', name: 'Rey de las Burgers', level: 'suprema', price: 16.9, stock: 40,
    description: 'Doble carne, doble cheddar, tocino y cebolla caramelizada. Para cuando hay hambre de verdad.',
    layers: ['bunTop', 'sauce', 'lettuce', 'tomato', 'bacon', 'cheese', 'beef', 'caramel', 'cheese', 'beef', 'bunBottom']
  },
  {
    id: 2, slug: 'burger-real-clasica', name: 'Burger Real Clásica', level: 'clasica', price: 9.9, stock: 60,
    description: 'Carne, cheddar, lechuga, tomate y salsa de la casa. La receta de siempre, sin distracciones.',
    layers: ['bunTop', 'sauce', 'lettuce', 'tomato', 'cheese', 'beef', 'bunBottom']
  },
  {
    id: 3, slug: 'burger-real-doble', name: 'Burger Real Doble', level: 'especial', price: 12.9, stock: 50,
    description: 'La Real Clásica con el doble de carne y el doble de queso, más pepinillos para equilibrar.',
    layers: ['bunTop', 'sauce', 'lettuce', 'pickle', 'cheese', 'beef', 'cheese', 'beef', 'bunBottom']
  },
  {
    id: 4, slug: 'burger-doble-especial', name: 'Burger Doble Especial', level: 'especial', price: 13.9, stock: 45,
    description: 'Dos carnes, huevo frito de yema suave, cheddar y cebolla morada. Se come con las dos manos.',
    layers: ['bunTop', 'egg', 'onion', 'cheese', 'beef', 'sauce', 'beef', 'lettuce', 'bunBottom']
  },
  {
    id: 5, slug: 'clasica-sencilla', name: 'Clásica Sencilla', level: 'clasica', price: 7.5, stock: 70,
    description: 'Pan, carne, lechuga y salsa. Cuatro cosas bien hechas.',
    layers: ['bunTop', 'sauce', 'lettuce', 'beef', 'bunBottom']
  },
  {
    id: 6, slug: 'clasica-con-queso', name: 'Clásica con Queso', level: 'clasica', price: 8.9, stock: 65,
    description: 'Cheddar fundido sobre la carne, pepinillos y cebolla morada fresca.',
    layers: ['bunTop', 'pickle', 'onion', 'cheese', 'beef', 'sauce', 'bunBottom']
  },
  {
    id: 7, slug: 'verde-rapida', name: 'Verde Rápida', level: 'clasica', price: 10.5, stock: 30,
    description: 'Medallón de lentejas dorado a la plancha, tomate, lechuga y cebolla morada. Sin carne.',
    layers: ['bunTop', 'lettuce', 'tomato', 'onion', 'veggie', 'sauce', 'bunBottom']
  },
  {
    id: 8, slug: 'crispy-rapida', name: 'Crispy Rápida', level: 'especial', price: 11.5, stock: 40,
    description: 'Pollo empanizado y crujiente con lechuga, pepinillos y salsa de la casa.',
    layers: ['bunTop', 'sauce', 'lettuce', 'pickle', 'chicken', 'bunBottom']
  },
  {
    id: 9, slug: 'ahumada-bbq', name: 'Ahumada BBQ', level: 'especial', price: 12.5, stock: 40,
    description: 'Aros de cebolla, tocino y cheddar bañados en salsa BBQ.',
    layers: ['bunTop', 'bbq', 'rings', 'bacon', 'cheese', 'beef', 'bunBottom']
  },
  {
    id: 10, slug: 'triple-rapid', name: 'Triple Rapid', level: 'suprema', price: 17.9, stock: 25,
    description: 'Tres carnes, tres quesos y pepinillos. Nuestra burger más alta.',
    layers: ['bunTop', 'sauce', 'pickle', 'cheese', 'beef', 'cheese', 'beef', 'cheese', 'beef', 'lettuce', 'bunBottom']
  }
];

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
