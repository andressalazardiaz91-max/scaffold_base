// Fuente única de la web, la app, el panel y la API.
import { FOODS } from './foods.mjs';

export const BRAND = 'Cooking with Molly';

export const PREFERENCES = {
  carnivoro: { label: 'Carnívoro', note: 'Con carnes y aves' },
  marino: { label: 'Pescetariano', note: 'Con pescados y mariscos' },
  vegetariano: { label: 'Vegetariano', note: 'Con huevo y lácteos' },
  vegano: { label: 'Vegano', note: 'Solo plantas' }
};

// Partes del plato, en el orden en que se dibujan.
export const GROUPS = {
  verduras: { label: 'Verduras', color: '#2f8f4e' },
  proteina: { label: 'Proteína', color: '#7b2d80' },
  carbohidrato: { label: 'Carbohidratos', color: '#eda100' },
  grasa: { label: 'Salsas y grasas', color: '#1f7fb8' }
};

// Porción base para una persona. `plate` son los gramos servidos; calorías y distribución se calculan con ellos y con foods.mjs.
// `swap` es el cambio que vuelve vegano un plato vegetariano.
export const DISHES = [
  {
    slug: 'lomo-saltado', name: 'Lomo saltado', region: 'Lima', preference: 'carnivoro', minutes: 30,
    description: 'Res, cebolla y tomate al wok con un toque de sillao. Aquí la papa va al horno y el arroz en porción chica.',
    plate: [['salteadoLomo', 160], ['res', 120], ['arroz', 80], ['papaHorno', 70], ['aceite', 5]],
    supplement: ['Omega-3', 'Este plato casi no lo aporta. Tiene más sentido si comes poco pescado azul en la semana.'],
    ingredients: ['150 g de lomo de res en tiras', '1 cebolla roja en gajos', '1 tomate en gajos', '1 ají amarillo en tiras', '1 papa mediana en bastones', '1 cucharada de sillao bajo en sal', '1 cucharada de vinagre tinto', 'Culantro picado', '80 g de arroz cocido'],
    steps: ['Hornea la papa a 200 °C con unas gotas de aceite, 25 minutos.', 'Sella la carne en una sartén muy caliente, 2 minutos, y retírala.', 'Saltea la cebolla y el ají 1 minuto. Agrega el tomate 30 segundos más.', 'Devuelve la carne, suma sillao y vinagre, y mezcla a fuego alto 1 minuto.', 'Termina con culantro. Sirve con la papa y el arroz al lado.']
  },
  {
    slug: 'ceviche', name: 'Ceviche', region: 'Costa', preference: 'marino', minutes: 25, raw: true,
    description: 'Pescado fresco en limón y ají limo, con cebolla, camote y choclo. Ligero y con mucha proteína.',
    plate: [['cebolla', 110], ['ensalada', 70], ['pescadoCrudo', 150], ['camote', 80], ['choclo', 50]],
    supplement: ['Calcio', 'Es un plato sin lácteos ni espinas. Considéralo si tampoco tomas leche, yogur o bebidas fortificadas.'],
    ingredients: ['150 g de corvina o lenguado muy fresco', '6 limones', '1 cebolla roja en pluma', '1 ají limo picado', 'Culantro picado', '80 g de camote sancochado', '50 g de choclo desgranado', 'Hojas de lechuga', 'Sal y hielo'],
    steps: ['Corta el pescado en cubos de 2 cm y mantenlo en frío.', 'Lava la cebolla en agua helada y escúrrela.', 'Mezcla el pescado con sal, ají limo y culantro.', 'Exprime los limones a mano, sin apretar de más, y agrega un cubo de hielo.', 'Baña el pescado con el limón, déjalo 5 minutos y sírvelo con cebolla, camote, choclo y lechuga.']
  },
  {
    slug: 'ensalada-de-quinua', name: 'Ensalada de quinua', region: 'Sierra', preference: 'vegano', minutes: 30,
    description: 'Quinua con frejoles negros, choclo, tomate y palta. Se puede llevar al trabajo y comer fría.',
    plate: [['ensalada', 190], ['frejoles', 90], ['quinua', 110], ['choclo', 20], ['palta', 40], ['aceite', 5]],
    supplement: ['Vitamina B12', 'Las plantas no la aportan. Si comes vegano todos los días, es el suplemento más importante.'],
    ingredients: ['40 g de quinua cruda', '90 g de frejoles negros cocidos', '2 cucharadas de choclo desgranado', '1 tomate en cubos', '1/2 pepino en cubos', '1 taza de espinaca', '1/4 de palta', 'Jugo de 1 limón', '1 cucharadita de aceite de oliva'],
    steps: ['Lava la quinua hasta que el agua salga clara.', 'Cocínala 15 minutos en el doble de agua y déjala enfriar.', 'Mezcla frejoles, choclo, tomate, pepino y espinaca.', 'Incorpora la quinua, el limón, el aceite y sal al gusto.', 'Corona con la palta justo antes de servir.']
  },
  {
    slug: 'papa-a-la-huancaina', name: 'Papa a la huancaína', region: 'Junín', preference: 'vegetariano', minutes: 35,
    description: 'Papa amarilla con crema de queso fresco y ají amarillo. La convertimos en plato principal con huevo y ensalada.',
    plate: [['ensalada', 180], ['huevo', 75], ['papa', 130], ['huancaina', 70], ['aceituna', 10]],
    supplement: ['Proteína en polvo', 'Solo si entrenas y no llegas a tu meta diaria: este plato tiene menos proteína que los de carne.'],
    ingredients: ['2 papas amarillas medianas', '1 huevo grande y 1 clara', '30 g de queso fresco', '1/2 ají amarillo sin venas', '1 1/2 cucharadas de leche evaporada', '1/2 galleta de soda', '2 aceitunas', 'Lechuga, pepino y tomate'],
    steps: ['Sancocha las papas con cáscara 20 minutos. Pélalas tibias.', 'Cocina el huevo y la clara 10 minutos.', 'Licúa queso, ají, leche y galleta hasta lograr una crema.', 'Arma la ensalada en la mitad del plato.', 'Pon las papas en rodajas, báñalas con 4 cucharadas de crema y termina con huevo y aceitunas.']
  },
  {
    slug: 'aji-de-gallina', name: 'Ají de gallina', region: 'Lima', preference: 'carnivoro', minutes: 60,
    description: 'Pollo deshilachado en crema de ají amarillo y pecanas. Más ensalada y menos arroz que la versión de siempre.',
    plate: [['ensalada', 180], ['pollo', 110], ['huevo', 25], ['papa', 70], ['arroz', 50], ['cremaAji', 90]],
    supplement: ['Fibra (psyllium)', 'Útil si comes pocas verduras o menestras en el día. Tómala siempre con un vaso grande de agua.'],
    ingredients: ['150 g de pechuga de pollo', '1 ají amarillo sin venas', '2 cucharadas de cebolla picada', '1/2 tajada de pan integral', '2 cucharadas de leche evaporada', '3 mitades de pecana', '1 papa amarilla chica', '1/2 huevo duro', '50 g de arroz cocido', 'Ensalada de hojas verdes'],
    steps: ['Cocina la pechuga 20 minutos, deshiláchala y guarda el caldo.', 'Remoja el pan en la leche y licúalo con los ajíes y las pecanas.', 'Dora la cebolla a fuego bajo, 8 minutos, y agrega lo licuado.', 'Suma el pollo y un chorro de caldo. Cocina 10 minutos, moviendo.', 'Sirve sobre la papa, con el huevo, el arroz y la ensalada.']
  },
  {
    slug: 'sudado-de-pescado', name: 'Sudado de pescado', region: 'Norte', preference: 'marino', minutes: 40,
    description: 'Pescado cocido al vapor de su propio jugo con tomate, cebolla y chicha de jora. Viene con yuca y arroz.',
    plate: [['sudadas', 200], ['pescado', 150], ['yuca', 70], ['arroz', 60], ['aceite', 5]],
    supplement: ['Vitamina D', 'Pocos alimentos la aportan. Se absorbe mejor con una comida que lleve algo de grasa, como esta.'],
    ingredients: ['180 g de pescado blanco', '2 tomates en gajos', '1 cebolla roja en gajos', '1 ají amarillo en tiras', '1 cucharada de ají panca', '1/4 de taza de chicha de jora', '70 g de yuca sancochada', '60 g de arroz cocido', 'Culantro'],
    steps: ['Dora el ají panca en una cucharadita de aceite, 3 minutos.', 'Cubre la olla con la mitad del tomate y la cebolla.', 'Acomoda el pescado encima, tapa con el resto de verduras y agrega la chicha.', 'Cocina con tapa a fuego medio 12 minutos, sin mover.', 'Termina con culantro y sirve con la yuca y el arroz.']
  },
  {
    slug: 'quinua-con-frejoles', name: 'Quinua con frejoles', region: 'Puno', preference: 'vegano', minutes: 35,
    description: 'Guiso de quinua con frejoles negros, tomate y pimiento. Juntos, grano y menestra completan la proteína.',
    plate: [['salteadoQuinua', 200], ['frejoles', 130], ['quinua', 110], ['palta', 30], ['aceite', 5]],
    supplement: ['Vitamina C', 'Ayuda a absorber el hierro de los frejoles. También sirve acompañar el plato con limón o naranja.'],
    ingredients: ['40 g de quinua cruda', '130 g de frejoles negros cocidos', '1 tomate en cubos', '1/2 pimiento rojo en cubos', '1/2 zucchini en cubos', '1/4 de cebolla picada', '1 diente de ajo', '1/5 de palta', '1 cucharadita de aceite'],
    steps: ['Lava la quinua y cocínala 15 minutos en el doble de agua.', 'Dora la cebolla y el ajo en el aceite, 5 minutos.', 'Agrega pimiento, zucchini y tomate. Cocina 6 minutos.', 'Suma los frejoles y la quinua, y mezcla 3 minutos.', 'Sirve con la palta y unas gotas de limón.']
  },
  {
    slug: 'solterito', name: 'Solterito', region: 'Arequipa', preference: 'vegetariano', minutes: 25,
    description: 'Ensalada arequipeña de habas, choclo, queso fresco y tomate. Fresca y lista sin horno.',
    plate: [['ensalada', 190], ['habas', 90], ['queso', 45], ['choclo', 70], ['aceituna', 15], ['aceite', 5]],
    supplement: ['Omega-3 de algas', 'La versión sin pescado del omega-3. Considéralo si no comes pescado ni semillas de chía o linaza.'],
    vegan: 'Cambia el queso por tofu firme en cubos.', swap: { queso: 'tofu' },
    ingredients: ['90 g de habas cocidas y peladas', '70 g de choclo desgranado', '45 g de queso fresco en cubos', '1 tomate en cubos', '1/2 cebolla roja picada', '1/2 rocoto sin venas', '3 aceitunas', 'Perejil y vinagre', '1 cucharadita de aceite de oliva'],
    steps: ['Cocina las habas 5 minutos, enfríalas y pélalas.', 'Cocina el choclo 12 minutos y desgránalo.', 'Pica tomate, cebolla y rocoto en cubos parejos.', 'Mezcla todo con vinagre, aceite y perejil.', 'Agrega el queso y las aceitunas al final.']
  },
  {
    slug: 'anticuchos', name: 'Anticuchos', region: 'Lima', preference: 'carnivoro', minutes: 45,
    description: 'Brochetas de corazón de res con ají panca, a la parrilla. Una de las carnes con más hierro.',
    plate: [['ensalada', 180], ['corazon', 130], ['papaBlanca', 70], ['choclo', 50], ['salsaAji', 20]],
    supplement: ['Omega-3', 'La res aporta muy poco. Tiene más sentido si comes poco pescado azul en la semana.'],
    ingredients: ['160 g de corazón de res limpio', '1 cucharada de ají panca', '1 diente de ajo molido', '1 cucharada de vinagre tinto', 'Comino y orégano', '1 papa chica sancochada', '50 g de choclo', '1/2 ají amarillo licuado con unas gotas de aceite, para la salsa', 'Ensalada de hojas verdes y pepino'],
    steps: ['Corta el corazón en láminas de 1 cm.', 'Mezcla ají panca, ajo, vinagre, comino y orégano. Macera la carne 20 minutos en frío.', 'Arma las brochetas con tres láminas cada una.', 'Ásalas a fuego alto, 3 minutos por lado.', 'Dora la papa en la misma parrilla y sirve con choclo, salsa y ensalada.']
  },
  {
    slug: 'arroz-chaufa', name: 'Chaufa de verduras', region: 'Lima', preference: 'vegetariano', minutes: 25,
    description: 'Arroz al wok con huevo, cebolla china y verduras. Lleva más verduras que arroz.',
    plate: [['salteadoChaufa', 200], ['huevo', 90], ['arroz', 110], ['aceite', 5]],
    supplement: ['Vitamina B12', 'El huevo aporta algo, pero puede quedarse corto si casi no comes otros productos animales.'],
    vegan: 'Cambia el huevo por tofu firme desmenuzado.', swap: { huevo: 'tofu' },
    ingredients: ['110 g de arroz cocido y frío', '2 huevos chicos', '1 taza de holantao y brócoli', '1/2 pimiento rojo en cubos', '3 tallos de cebolla china', '1 cucharadita de kion rallado', '1 cucharada de sillao bajo en sal', '1 cucharadita de aceite'],
    steps: ['Haz una tortilla con los huevos y córtala en tiras.', 'Saltea el kion, el pimiento y las verduras a fuego alto, 4 minutos.', 'Agrega el arroz frío y sepáralo con la espátula.', 'Suma el sillao y mezcla 2 minutos.', 'Termina con la tortilla y la cebolla china.']
  },
  {
    slug: 'chupe-de-camarones', name: 'Chupe de camarones', region: 'Arequipa', preference: 'marino', minutes: 50,
    description: 'Sopa espesa de camarones con zapallo, arvejas, papa y un poco de queso. Cena completa en un solo plato.',
    plate: [['zapallo', 190], ['camaron', 130], ['queso', 20], ['papaBlanca', 80], ['arroz', 30], ['caldo', 90]],
    supplement: ['Fibra (psyllium)', 'Útil si ese día comes pocas frutas y menestras. Tómala siempre con un vaso grande de agua.'],
    ingredients: ['180 g de camarones enteros', '1 taza de zapallo en cubos', '1/4 de taza de arvejas', '1 papa chica', '1 cucharada de ají panca', '1/4 de cebolla y 1 diente de ajo', '3 cucharadas de leche evaporada', '20 g de queso fresco', '1 cucharada de arroz crudo', 'Huacatay'],
    steps: ['Pela los camarones y hierve las cabezas 15 minutos para el caldo. Cuélalo.', 'Dora la cebolla, el ajo y el ají panca 8 minutos.', 'Agrega el caldo, el arroz, la papa, el zapallo y las arvejas. Cocina 18 minutos.', 'Suma los camarones y cocina 4 minutos.', 'Apaga el fuego y agrega la leche, el queso y el huacatay.']
  },
  {
    slug: 'causa-de-palta', name: 'Causa de palta', region: 'Lima', preference: 'vegetariano', minutes: 50,
    description: 'Papa amarilla con limón y ají, cubierta con palta y huevo. Se sirve fría.',
    plate: [['ensalada', 190], ['huevo', 80], ['papa', 130], ['palta', 50], ['aceitunaVerde', 8], ['aceite', 4]],
    supplement: ['Hierro', 'Solo si un análisis de sangre muestra que te falta. No lo tomes por tu cuenta.'],
    vegan: 'Cambia el huevo por garbanzos cocidos.', swap: { huevo: 'garbanzos' },
    ingredients: ['2 papas amarillas medianas', '1 cucharada de pasta de ají amarillo', 'Jugo de 1 limón', '1 cucharadita de aceite', '1/3 de palta', '1 huevo grande y 1 clara', '2 aceitunas verdes', 'Ensalada de tomate y lechuga'],
    steps: ['Sancocha las papas 20 minutos y prénsalas calientes.', 'Amasa con ají, limón, aceite y sal. Deja enfriar.', 'Cocina el huevo y la clara 10 minutos.', 'Extiende la masa en un molde y enfría 10 minutos.', 'Cubre con la palta, el huevo y las aceitunas. Sirve con la ensalada.']
  }
];

export const findDish = (slug) => DISHES.find((d) => d.slug === slug);
export const photoOf = (slug, { mini = false } = {}) => `/platos/${slug}${mini ? '-mini' : ''}.webp`;

// Calorías, macros, gramos y distribución. `portion` multiplica la porción base; `vegan` aplica el cambio vegano.
export function nutritionOf(dish, { portion = 1, vegan = false } = {}) {
  const plate = dish.plate.map(([id, g]) => ({ ...FOODS[(vegan && dish.swap?.[id]) || id], grams: g * portion }));
  const sum = (key) => plate.reduce((n, f) => n + (f[key] * f.grams) / 100, 0);
  const grams = plate.reduce((n, f) => n + f.grams, 0);
  const parts = Object.entries(GROUPS).map(([id, group]) => {
    const foods = plate.filter((f) => f.group === id).map((f) => ({ name: f.name, grams: Math.round(f.grams) }));
    return { id, ...group, foods, grams: plate.filter((f) => f.group === id).reduce((n, f) => n + f.grams, 0) };
  }).filter((p) => p.grams > 0);
  return {
    kcal: Math.round(sum('kcal') / 5) * 5,
    protein: Math.round(sum('protein')), carbs: Math.round(sum('carbs')), fat: Math.round(sum('fat')),
    portion: Math.round(grams / 5) * 5,
    parts: wholePercents(parts, grams)
  };
}

// Porcentajes enteros que siempre suman 100.
function wholePercents(parts, portion) {
  const out = parts.map((p) => ({ ...p, percent: Math.floor((p.grams / portion) * 100), rest: ((p.grams / portion) * 100) % 1 }));
  const missing = 100 - out.reduce((n, p) => n + p.percent, 0);
  [...out].sort((a, b) => b.rest - a.rest).slice(0, missing).forEach((p) => { p.percent += 1; });
  return out.map(({ rest, ...p }) => p);
}
