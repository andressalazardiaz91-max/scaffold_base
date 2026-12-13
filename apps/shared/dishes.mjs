// Fuente única de la web, la app, el panel y la API.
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

// Por cada 100 g ya listos para servir: [grupo, nombre, kcal, proteína, carbohidratos, grasa].
// Son valores ESTIMADOS a partir de promedios de alimentos. Un nutricionista debe validarlos antes de publicar.
export const FOODS = {
  res: ['proteina', 'Lomo de res', 200, 29, 0, 9],
  corazon: ['proteina', 'Corazón de res', 165, 28, 0.5, 5],
  pollo: ['proteina', 'Pechuga de pollo', 165, 31, 0, 3.6],
  pescadoCrudo: ['proteina', 'Pescado blanco', 90, 19, 0, 1.2],
  pescado: ['proteina', 'Pescado blanco', 120, 24, 0, 2.5],
  camaron: ['proteina', 'Camarones', 99, 23, 0.5, 0.5],
  huevo: ['proteina', 'Huevo', 155, 12.6, 1.1, 10.6],
  queso: ['proteina', 'Queso fresco', 260, 18, 3, 20],
  habas: ['proteina', 'Habas', 110, 7.6, 19.6, 0.4],
  frejoles: ['proteina', 'Frejoles negros', 130, 8.7, 23.7, 0.5],
  arroz: ['carbohidrato', 'Arroz', 130, 2.7, 28, 0.3],
  papa: ['carbohidrato', 'Papa sancochada', 87, 1.9, 20, 0.1],
  papaHorno: ['carbohidrato', 'Papa dorada al horno', 130, 2.5, 23, 3.5],
  choclo: ['carbohidrato', 'Choclo', 96, 3.4, 21, 1.5],
  camote: ['carbohidrato', 'Camote', 76, 1.4, 18, 0.1],
  yuca: ['carbohidrato', 'Yuca', 150, 1.2, 36, 0.3],
  quinua: ['carbohidrato', 'Quinua', 120, 4.4, 21, 1.9],
  ensalada: ['verduras', 'Ensalada fresca', 20, 1.2, 3.5, 0.2],
  salteadas: ['verduras', 'Verduras salteadas', 55, 2.2, 7, 2.2],
  sudadas: ['verduras', 'Tomate y cebolla sudados', 35, 1.2, 7, 0.4],
  cebolla: ['verduras', 'Cebolla roja con limón', 35, 1, 8, 0.1],
  zapallo: ['verduras', 'Zapallo y arvejas', 45, 2.4, 8.5, 0.2],
  cremaAji: ['grasa', 'Crema de ají amarillo', 130, 4.5, 11, 7.5],
  huancaina: ['grasa', 'Salsa huancaína', 190, 7, 9, 14],
  salsaAji: ['grasa', 'Salsa de ají', 110, 1, 5, 9.5],
  caldo: ['grasa', 'Caldo con leche', 45, 2.5, 4, 2],
  palta: ['grasa', 'Palta', 160, 2, 8.5, 14.7],
  aceituna: ['grasa', 'Aceitunas', 130, 1, 4, 13],
  aceite: ['grasa', 'Aceite vegetal', 884, 0, 0, 100]
};

// Todo es para una persona. `plate` son los gramos servidos; calorías y distribución se calculan con ellos.
export const DISHES = [
  {
    slug: 'lomo-saltado', name: 'Lomo saltado', region: 'Lima', preference: 'carnivoro', minutes: 30,
    description: 'Res, cebolla y tomate al wok con un toque de sillao. Aquí la papa va al horno y el arroz en porción chica.',
    plate: [['salteadas', 160], ['res', 120], ['arroz', 80], ['papaHorno', 70], ['aceite', 5]],
    supplement: ['Omega-3', 'Este plato casi no lo aporta. Tiene más sentido si comes poco pescado azul en la semana.'],
    ingredients: ['150 g de lomo de res en tiras', '1 cebolla roja en gajos', '1 tomate en gajos', '1 ají amarillo en tiras', '1 papa mediana en bastones', '1 cucharada de sillao bajo en sal', '1 cucharada de vinagre tinto', 'Culantro picado', '80 g de arroz cocido'],
    steps: ['Hornea la papa a 200 °C con unas gotas de aceite, 25 minutos.', 'Sella la carne en una sartén muy caliente, 2 minutos, y retírala.', 'Saltea la cebolla y el ají 1 minuto. Agrega el tomate 30 segundos más.', 'Devuelve la carne, suma sillao y vinagre, y mezcla a fuego alto 1 minuto.', 'Termina con culantro. Sirve con la papa y el arroz al lado.']
  },
  {
    slug: 'ceviche', name: 'Ceviche', region: 'Costa', preference: 'marino', minutes: 25,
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
    ingredients: ['2 papas amarillas medianas', '1 huevo grande y 1 clara', '40 g de queso fresco', '1 ají amarillo sin venas', '3 cucharadas de leche evaporada', '1 galleta de soda', '2 aceitunas', 'Lechuga, pepino y tomate'],
    steps: ['Sancocha las papas con cáscara 20 minutos. Pélalas tibias.', 'Cocina el huevo y la clara 10 minutos.', 'Licúa queso, ají, leche y galleta hasta lograr una crema.', 'Arma la ensalada en la mitad del plato.', 'Pon las papas en rodajas, báñalas con 4 cucharadas de crema y termina con huevo y aceitunas.']
  },
  {
    slug: 'aji-de-gallina', name: 'Ají de gallina', region: 'Lima', preference: 'carnivoro', minutes: 60,
    description: 'Pollo deshilachado en crema de ají amarillo y pecanas. Más ensalada y menos arroz que la versión de siempre.',
    plate: [['ensalada', 180], ['pollo', 110], ['huevo', 25], ['papa', 70], ['arroz', 50], ['cremaAji', 90]],
    supplement: ['Fibra (psyllium)', 'Útil si comes pocas verduras o menestras en el día. Tómala siempre con un vaso grande de agua.'],
    ingredients: ['150 g de pechuga de pollo', '2 ajíes amarillos sin venas', '1/4 de cebolla picada', '1 tajada de pan integral', '1/4 de taza de leche evaporada', '3 pecanas', '1 papa amarilla chica', '1/2 huevo duro', '50 g de arroz cocido', 'Ensalada de hojas verdes'],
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
    plate: [['salteadas', 200], ['frejoles', 130], ['quinua', 110], ['palta', 30]],
    supplement: ['Vitamina C', 'Ayuda a absorber el hierro de los frejoles. También sirve acompañar el plato con limón o naranja.'],
    ingredients: ['40 g de quinua cruda', '130 g de frejoles negros cocidos', '1 tomate en cubos', '1/2 pimiento rojo en cubos', '1/2 zucchini en cubos', '1/4 de cebolla picada', '1 diente de ajo', '1/5 de palta', '1 cucharadita de aceite'],
    steps: ['Lava la quinua y cocínala 15 minutos en el doble de agua.', 'Dora la cebolla y el ajo en el aceite, 5 minutos.', 'Agrega pimiento, zucchini y tomate. Cocina 6 minutos.', 'Suma los frejoles y la quinua, y mezcla 3 minutos.', 'Sirve con la palta y unas gotas de limón.']
  },
  {
    slug: 'solterito', name: 'Solterito', region: 'Arequipa', preference: 'vegetariano', minutes: 25,
    description: 'Ensalada arequipeña de habas, choclo, queso fresco y tomate. Fresca y lista sin horno.',
    plate: [['ensalada', 190], ['habas', 90], ['queso', 45], ['choclo', 70], ['aceituna', 15], ['aceite', 5]],
    supplement: ['Omega-3 de algas', 'La versión sin pescado del omega-3. Considéralo si no comes pescado ni semillas de chía o linaza.'],
    vegan: 'Cambia el queso por tofu firme en cubos.',
    ingredients: ['90 g de habas cocidas y peladas', '70 g de choclo desgranado', '45 g de queso fresco en cubos', '1 tomate en cubos', '1/2 cebolla roja picada', '1/2 rocoto sin venas', '3 aceitunas', 'Perejil y vinagre', '1 cucharadita de aceite de oliva'],
    steps: ['Cocina las habas 5 minutos, enfríalas y pélalas.', 'Cocina el choclo 12 minutos y desgránalo.', 'Pica tomate, cebolla y rocoto en cubos parejos.', 'Mezcla todo con vinagre, aceite y perejil.', 'Agrega el queso y las aceitunas al final.']
  },
  {
    slug: 'anticuchos', name: 'Anticuchos', region: 'Lima', preference: 'carnivoro', minutes: 45,
    description: 'Brochetas de corazón de res con ají panca, a la parrilla. Una de las carnes con más hierro.',
    plate: [['ensalada', 180], ['corazon', 130], ['papa', 70], ['choclo', 50], ['salsaAji', 20]],
    supplement: ['Omega-3', 'La res aporta muy poco. Tiene más sentido si comes poco pescado azul en la semana.'],
    ingredients: ['160 g de corazón de res limpio', '1 cucharada de ají panca', '1 diente de ajo molido', '1 cucharada de vinagre tinto', 'Comino y orégano', '1 papa chica sancochada', '50 g de choclo', 'Ensalada de hojas verdes y pepino'],
    steps: ['Corta el corazón en láminas de 1 cm.', 'Mezcla ají panca, ajo, vinagre, comino y orégano. Macera la carne 20 minutos en frío.', 'Arma las brochetas con tres láminas cada una.', 'Ásalas a fuego alto, 3 minutos por lado.', 'Dora la papa en la misma parrilla y sirve con choclo, salsa y ensalada.']
  },
  {
    slug: 'arroz-chaufa', name: 'Chaufa de verduras', region: 'Lima', preference: 'vegetariano', minutes: 25,
    description: 'Arroz al wok con huevo, cebolla china y verduras. Lleva más verduras que arroz.',
    plate: [['salteadas', 200], ['huevo', 90], ['arroz', 110], ['aceite', 5]],
    supplement: ['Vitamina B12', 'El huevo aporta algo, pero puede quedarse corto si casi no comes otros productos animales.'],
    vegan: 'Cambia el huevo por tofu firme desmenuzado.',
    ingredients: ['110 g de arroz cocido y frío', '2 huevos chicos', '1 taza de holantao y brócoli', '1/2 pimiento rojo en cubos', '3 tallos de cebolla china', '1 cucharadita de kion rallado', '1 cucharada de sillao bajo en sal', '1 cucharadita de aceite'],
    steps: ['Haz una tortilla con los huevos y córtala en tiras.', 'Saltea el kion, el pimiento y las verduras a fuego alto, 4 minutos.', 'Agrega el arroz frío y sepáralo con la espátula.', 'Suma el sillao y mezcla 2 minutos.', 'Termina con la tortilla y la cebolla china.']
  },
  {
    slug: 'chupe-de-camarones', name: 'Chupe de camarones', region: 'Arequipa', preference: 'marino', minutes: 50,
    description: 'Sopa espesa de camarones con zapallo, arvejas, papa y un poco de queso. Cena completa en un solo plato.',
    plate: [['zapallo', 190], ['camaron', 130], ['queso', 20], ['papa', 80], ['arroz', 30], ['caldo', 90]],
    supplement: ['Fibra (psyllium)', 'Útil si ese día comes pocas frutas y menestras. Tómala siempre con un vaso grande de agua.'],
    ingredients: ['180 g de camarones enteros', '1 taza de zapallo en cubos', '1/4 de taza de arvejas', '1 papa chica', '1 cucharada de ají panca', '1/4 de cebolla y 1 diente de ajo', '3 cucharadas de leche evaporada', '20 g de queso fresco', '1 cucharada de arroz crudo', 'Huacatay'],
    steps: ['Pela los camarones y hierve las cabezas 15 minutos para el caldo. Cuélalo.', 'Dora la cebolla, el ajo y el ají panca 8 minutos.', 'Agrega el caldo, el arroz, la papa, el zapallo y las arvejas. Cocina 18 minutos.', 'Suma los camarones y cocina 4 minutos.', 'Apaga el fuego y agrega la leche, el queso y el huacatay.']
  },
  {
    slug: 'causa-de-palta', name: 'Causa de palta', region: 'Lima', preference: 'vegetariano', minutes: 50,
    description: 'Papa amarilla con limón y ají, cubierta con palta y huevo. Se sirve fría.',
    plate: [['ensalada', 190], ['huevo', 80], ['papa', 130], ['palta', 50], ['aceite', 4]],
    supplement: ['Hierro', 'Solo si un análisis de sangre muestra que te falta. No lo tomes por tu cuenta.'],
    vegan: 'Cambia el huevo por garbanzos cocidos.',
    ingredients: ['2 papas amarillas medianas', '1 cucharada de pasta de ají amarillo', 'Jugo de 1 limón', '1 cucharadita de aceite', '1/3 de palta', '1 huevo grande y 1 clara', '2 aceitunas verdes', 'Ensalada de tomate y lechuga'],
    steps: ['Sancocha las papas 20 minutos y prénsalas calientes.', 'Amasa con ají, limón, aceite y sal. Deja enfriar.', 'Cocina el huevo y la clara 10 minutos.', 'Extiende la masa en un molde y enfría 10 minutos.', 'Cubre con la palta, el huevo y las aceitunas. Sirve con la ensalada.']
  }
];

export const findDish = (slug) => DISHES.find((d) => d.slug === slug);
export const photoOf = (slug, { mini = false } = {}) => `/platos/${slug}${mini ? '-mini' : ''}.webp`;

// Calorías, macros, porción total y distribución del plato.
export function nutritionOf(dish) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  const grams = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, 0]));
  for (const [food, g] of dish.plate) {
    const [group, , kcal, protein, carbs, fat] = FOODS[food];
    grams[group] += g;
    total.kcal += (kcal * g) / 100;
    total.protein += (protein * g) / 100;
    total.carbs += (carbs * g) / 100;
    total.fat += (fat * g) / 100;
  }
  const portion = Object.values(grams).reduce((a, b) => a + b, 0);
  return {
    kcal: Math.round(total.kcal / 5) * 5,
    protein: Math.round(total.protein), carbs: Math.round(total.carbs), fat: Math.round(total.fat),
    portion,
    parts: wholePercents(Object.entries(grams).filter(([, g]) => g > 0).map(([id, g]) => ({
      id, ...GROUPS[id], grams: g,
      foods: dish.plate.filter(([f]) => FOODS[f][0] === id).map(([f, n]) => ({ name: FOODS[f][1], grams: n }))
    })), portion)
  };
}

// Porcentajes enteros que siempre suman 100.
function wholePercents(parts, portion) {
  const out = parts.map((p) => ({ ...p, percent: Math.floor((p.grams / portion) * 100), rest: ((p.grams / portion) * 100) % 1 }));
  const missing = 100 - out.reduce((n, p) => n + p.percent, 0);
  [...out].sort((a, b) => b.rest - a.rest).slice(0, missing).forEach((p) => { p.percent += 1; });
  return out.map(({ rest, ...p }) => p);
}
