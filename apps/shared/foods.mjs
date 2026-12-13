// Valores por 100 g de porción comestible, copiados de dos tablas oficiales.
export const TABLES = {
  INS: {
    name: 'Tablas peruanas de composición de alimentos, 11.ª edición (2025)', owner: 'Instituto Nacional de Salud del Perú',
    url: 'https://repositorio.ins.gob.pe/bitstreams/6cc030c5-daf4-4f19-9357-6910343796d9/download'
  },
  USDA: {
    name: 'FoodData Central, SR Legacy (2018)', owner: 'Departamento de Agricultura de los Estados Unidos',
    url: 'https://fdc.nal.usda.gov/'
  }
};

// [nombre, kcal, proteína, carbohidratos totales, grasa, tabla, código en la tabla]
export const BASE = {
  aceite: ['Aceite vegetal', 884, 0, 0, 100, 'INS', 'D 4'],
  aceitunaNegra: ['Aceituna de botija', 298, 0.8, 7.3, 32.1, 'INS', 'C 2'],
  aceitunaVerde: ['Aceituna verde', 186, 1.4, 4.5, 21.7, 'INS', 'C 143'],
  aji: ['Ají amarillo fresco', 39, 0.9, 8.8, 0.7, 'INS', 'B 3'],
  arroz: ['Arroz cocido', 115, 2.4, 25.2, 0.1, 'INS', 'A 2'],
  arveja: ['Arveja fresca', 85, 7.1, 18.8, 0.6, 'INS', 'T 2'],
  brocoli: ['Brócoli', 32, 3.9, 4, 1.3, 'INS', 'B 21'],
  camaron: ['Camarones cocidos', 99, 24, 0.2, 0.28, 'USDA', '175180'],
  camote: ['Camote sancochado', 76, 1.37, 17.7, 0.14, 'USDA', '168484'],
  cebolla: ['Cebolla de cabeza', 40, 1.4, 11.3, 0.2, 'INS', 'B 29'],
  cebollaChina: ['Cebolla de cola', 26, 0.9, 7.8, 0.1, 'INS', 'B 30'],
  choclo: ['Maíz dulce cocido', 97, 3.34, 21.7, 1.41, 'USDA', '168539'],
  corazon: ['Corazón de res cocido', 165, 28.5, 0.15, 4.73, 'USDA', '169448'],
  frejol: ['Frejol negro sancochado', 104, 9.8, 22.8, 1.7, 'INS', 'T 69'],
  galleta: ['Galleta de soda', 433, 10.1, 68, 14.7, 'INS', 'A 24'],
  garbanzo: ['Garbanzo cocido', 127, 6.9, 27.8, 2.5, 'INS', 'T 43'],
  haba: ['Habas cocidas', 110, 7.6, 19.6, 0.4, 'USDA', '173753'],
  holantao: ['Arveja holantao', 35, 3.1, 7.8, 0.1, 'INS', 'T 59'],
  huevo: ['Huevo de gallina sancochado', 148, 12.8, 0.8, 9.9, 'INS', 'J 3'],
  leche: ['Leche evaporada entera', 133, 6.3, 10.9, 7.7, 'INS', 'G 7'],
  lechuga: ['Lechuga larga', 12, 1.5, 3.9, 0.2, 'INS', 'B 54'],
  lenguado: ['Lenguado', 91, 18.8, 0, 1.2, 'INS', 'E 51'],
  palta: ['Palta', 130, 1.7, 5.6, 12.5, 'INS', 'C 55'],
  pan: ['Pan integral', 339, 9.1, 55.5, 9, 'INS', 'A 129'],
  papaAmarilla: ['Papa amarilla sin cáscara', 101, 2, 23.3, 0.4, 'INS', 'U 18'],
  papaBlanca: ['Papa blanca', 87, 2.1, 22.3, 0.1, 'INS', 'U 19'],
  papaHorno: ['Papa al horno', 93, 1.96, 21.6, 0.1, 'USDA', '170033'],
  pecana: ['Pecana', 670, 9.1, 11.7, 73.8, 'INS', 'D 37'],
  pepinillo: ['Pepinillo sin cáscara', 9, 0.5, 2.6, 0.1, 'INS', 'B 67'],
  pescado: ['Lenguado cocido', 86, 15.2, 0, 2.37, 'USDA', '174197'],
  pimiento: ['Pimiento rojo', 27, 1.2, 4.6, 1.3, 'INS', 'B 69'],
  pollo: ['Pechuga de pollo sancochada', 150, 30.4, 0, 2.2, 'INS', 'F 82'],
  queso: ['Queso fresco de vaca', 265, 17.2, 3.6, 20.2, 'INS', 'G 14'],
  quinua: ['Quinua cocida', 89, 2.8, 16.3, 1.3, 'INS', 'A 53'],
  res: ['Lomo de res a la parrilla', 200, 29, 0, 8.39, 'USDA', '171811'],
  tofu: ['Tofu', 128, 11, 2.5, 9.7, 'INS', 'T 88'],
  tomate: ['Tomate', 15, 0.8, 4.3, 0.2, 'INS', 'B 79'],
  yuca: ['Yuca sancochada', 136, 0.5, 36.4, 0.2, 'INS', 'U 37'],
  zapallo: ['Zapallo macre', 47, 2.2, 12.7, 0.1, 'INS', 'B 89'],
  zapallito: ['Zapallo italiano', 14, 0.9, 2.9, 0.2, 'INS', 'B 87']
};

// Lo que se sirve: [parte del plato, nombre, mezcla en % de alimentos de BASE]. Lo que falta para 100 es agua.
const RECIPES = {
  res: ['proteina', 'Lomo de res', { res: 100 }],
  corazon: ['proteina', 'Corazón de res', { corazon: 100 }],
  pollo: ['proteina', 'Pechuga de pollo', { pollo: 100 }],
  pescadoCrudo: ['proteina', 'Pescado blanco', { lenguado: 100 }],
  pescado: ['proteina', 'Pescado blanco', { pescado: 100 }],
  camaron: ['proteina', 'Camarones', { camaron: 100 }],
  huevo: ['proteina', 'Huevo', { huevo: 100 }],
  queso: ['proteina', 'Queso fresco', { queso: 100 }],
  habas: ['proteina', 'Habas', { haba: 100 }],
  frejoles: ['proteina', 'Frejoles negros', { frejol: 100 }],
  tofu: ['proteina', 'Tofu', { tofu: 100 }],
  garbanzos: ['proteina', 'Garbanzos', { garbanzo: 100 }],
  arroz: ['carbohidrato', 'Arroz', { arroz: 100 }],
  papa: ['carbohidrato', 'Papa amarilla', { papaAmarilla: 100 }],
  papaBlanca: ['carbohidrato', 'Papa sancochada', { papaBlanca: 100 }],
  papaHorno: ['carbohidrato', 'Papa al horno', { papaHorno: 100 }],
  choclo: ['carbohidrato', 'Choclo', { choclo: 100 }],
  camote: ['carbohidrato', 'Camote', { camote: 100 }],
  yuca: ['carbohidrato', 'Yuca', { yuca: 100 }],
  quinua: ['carbohidrato', 'Quinua', { quinua: 100 }],
  ensalada: ['verduras', 'Ensalada fresca', { tomate: 40, lechuga: 30, pepinillo: 30 }],
  salteadoLomo: ['verduras', 'Cebolla, tomate y ají', { cebolla: 50, tomate: 40, aji: 10 }],
  salteadoChaufa: ['verduras', 'Verduras salteadas', { brocoli: 45, holantao: 25, pimiento: 20, cebollaChina: 10 }],
  salteadoQuinua: ['verduras', 'Verduras salteadas', { tomate: 40, zapallito: 30, pimiento: 20, cebolla: 10 }],
  sudadas: ['verduras', 'Tomate y cebolla sudados', { tomate: 60, cebolla: 35, aji: 5 }],
  cebolla: ['verduras', 'Cebolla roja con limón', { cebolla: 100 }],
  zapallo: ['verduras', 'Zapallo y arvejas', { zapallo: 80, arveja: 20 }],
  cremaAji: ['grasa', 'Crema de ají amarillo', { leche: 35, aji: 25, cebolla: 17, pan: 15, pecana: 5 }],
  huancaina: ['grasa', 'Salsa huancaína', { queso: 43, leche: 31, aji: 21, galleta: 5 }],
  salsaAji: ['grasa', 'Salsa de ají', { aji: 90, aceite: 10 }],
  caldo: ['grasa', 'Caldo con leche', { leche: 35, cebolla: 10 }],
  palta: ['grasa', 'Palta', { palta: 100 }],
  aceituna: ['grasa', 'Aceitunas', { aceitunaNegra: 100 }],
  aceitunaVerde: ['grasa', 'Aceitunas verdes', { aceitunaVerde: 100 }],
  aceite: ['grasa', 'Aceite vegetal', { aceite: 100 }]
};

// Por cada 100 g servidos: { group, name, mix, kcal, protein, carbs, fat }
export const FOODS = Object.fromEntries(Object.entries(RECIPES).map(([id, [group, name, mix]]) => {
  const sum = (column) => Object.entries(mix).reduce((n, [food, percent]) => n + (BASE[food][column] * percent) / 100, 0);
  return [id, { group, name, mix, kcal: sum(1), protein: sum(2), carbs: sum(3), fat: sum(4) }];
}));
