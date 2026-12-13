// Recomendaciones según los datos de la persona. Las usan la web, la app y la API.
import { DISHES, findDish, nutritionOf } from './dishes.mjs';

export const SEXES = { mujer: 'Mujer', hombre: 'Hombre' };

// Factor de actividad: dentro de los rangos de FAO/OMS/ONU (2001), tabla 5.3.
export const ACTIVITIES = {
  baja: { label: 'Casi siempre sentado', factor: 1.4 },
  ligera: { label: 'Camino o entreno algún día', factor: 1.55 },
  media: { label: 'Entreno 3 a 5 días por semana', factor: 1.75 },
  alta: { label: 'Entreno fuerte o trabajo físico diario', factor: 2 }
};

// Ajuste moderado de calorías: criterio propio de Molly, no viene de una norma.
export const GOALS = {
  bajar: { label: 'Bajar de peso', factor: 0.85 },
  mantener: { label: 'Mantener mi peso', factor: 1 },
  subir: { label: 'Ganar músculo', factor: 1.1 }
};

export const MIN_AGE = 18;
// Parte del día que cubre el plato principal: criterio propio de Molly.
const MEAL_SHARE = 0.35;
const PORTIONS = [0.75, 1, 1.25, 1.5];

export const SOURCES = {
  energia: { text: 'Gasto en reposo: ecuación de Mifflin-St Jeor (1990)', url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/' },
  actividad: { text: 'Nivel de actividad: FAO/OMS/ONU, Human energy requirements (2001)', url: 'https://www.fao.org/4/y5686e/y5686e07.htm' },
  proteina: { text: 'Proteína si entrenas: International Society of Sports Nutrition (2017)', url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/' },
  proteinaBase: { text: 'Proteína mínima de 0.8 g por kg (RDA), citada por la misma sociedad (2007)', url: 'https://link.springer.com/article/10.1186/1550-2783-4-8' },
  b12: { text: 'Vitamina B12: Institutos Nacionales de Salud de EE. UU.', url: 'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/' },
  folico: { text: 'Ácido fólico: Centros para el Control y la Prevención de Enfermedades', url: 'https://www.cdc.gov/folic-acid/about/intake-and-sources.html' }
};

const EATS = {
  carnivoro: ['carnivoro', 'marino', 'vegetariano', 'vegano'],
  marino: ['marino', 'vegetariano', 'vegano'],
  vegetariano: ['vegetariano', 'vegano'],
  vegano: ['vegano']
};

const round = (n, step) => Math.round(n / step) * step;

// Meta diaria y del plato principal. Con `care` (embarazo, lactancia o condición médica) no se calculan metas.
export function planOf(user, today) {
  const age = Number(today.slice(0, 4)) - user.birthYear;
  const supplements = supplementsFor(user, age);
  if (user.care) return { age, day: null, meal: null, notes: ['No calculamos metas en el embarazo, la lactancia o con una condición médica: esas las define tu médico o nutricionista.'], supplements };

  const bmi = user.weight / (user.height / 100) ** 2;
  const notes = [];
  let goal = user.goal;
  if (goal === 'bajar' && bmi < 18.5) {
    goal = 'mantener';
    notes.push('Tu peso ya está por debajo de lo recomendado para tu talla, así que calculamos para mantenerlo. Conversa con un nutricionista antes de bajar más.');
  }
  if (age > 78) notes.push('La fórmula se validó en personas de 19 a 78 años. A tu edad, toma estas metas solo como referencia.');

  const rest = 10 * user.weight + 6.25 * user.height - 5 * age + (user.sex === 'hombre' ? 5 : -161);
  // Nunca se recomienda menos que el gasto en reposo.
  const kcal = round(Math.max(rest, rest * ACTIVITIES[user.activity].factor * GOALS[goal].factor), 50);
  const trains = user.activity === 'media' || user.activity === 'alta' || goal === 'subir';
  const protein = Math.round(user.weight * (trains ? 1.4 : 0.8));
  return {
    age, trains, notes, supplements,
    day: { kcal, protein },
    meal: { kcal: round(kcal * MEAL_SHARE, 10), protein: Math.round(protein * MEAL_SHARE) }
  };
}

function supplementsFor(user, age) {
  if (user.care) return [];
  const list = [];
  if (user.preference === 'vegano') list.push({ name: 'Vitamina B12', why: 'Los alimentos de origen vegetal no la aportan de forma natural.', source: 'b12' });
  else if (age > 50) list.push({ name: 'Vitamina B12', why: 'Después de los 50 cuesta más absorberla de la comida. Puede venir de un suplemento o de alimentos fortificados.', source: 'b12' });
  else if (user.preference === 'vegetariano') list.push({ name: 'Vitamina B12', why: 'Si comes poco huevo y lácteos, puedes quedarte corto.', source: 'b12' });
  if (user.sex === 'mujer' && age <= 50) list.push({ name: 'Ácido fólico, 400 mcg al día', why: 'Solo si podrías quedar embarazada, aunque no lo estés buscando.', source: 'folico' });
  if (user.goal === 'subir') list.push({ name: 'Proteína en polvo', why: 'Solo si con la comida no llegas a tu meta diaria de proteína.', source: 'proteina' });
  return list;
}

// Un plato ajustado a la persona: porción, aporte y parte de la meta del día que cubre.
export function forPerson(dish, user, plan) {
  const vegan = user.preference === 'vegano' && Boolean(dish.swap);
  const gap = (portion) => Math.abs(nutritionOf(dish, { portion, vegan }).kcal - plan.meal.kcal);
  const portion = plan.meal ? PORTIONS.reduce((best, p) => (gap(p) < gap(best) ? p : best)) : 1;
  const n = nutritionOf(dish, { portion, vegan });
  return { dish, vegan, portion, n, care: Boolean(user.care), share: plan.day ? Math.round((n.kcal / plan.day.kcal) * 100) : null };
}

// El pescado crudo del ceviche no se recomienda con `care`.
export const canEat = (dish, user) => !(user.care && dish.raw) && (EATS[user.preference].includes(dish.preference) || (user.preference === 'vegano' && Boolean(dish.swap)));

// Platos que la persona puede comer, del que mejor le calza al que menos.
export function recommend({ user, picks, today }) {
  const plan = planOf(user, today);
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - 3 * 86400000).toISOString().slice(0, 10);
  const recent = new Set(picks.filter((p) => p.day >= from && p.day < today).map((p) => p.slug));
  const dishes = DISHES.filter((d) => canEat(d, user)).map((dish) => {
    const item = forPerson(dish, user, plan);
    let score = dish.preference === user.preference ? 20 : 0;
    if (plan.meal) {
      score += 50 * (1 - Math.min(1, Math.abs(item.n.kcal - plan.meal.kcal) / plan.meal.kcal));
      score += 30 * Math.min(1, item.n.protein / plan.meal.protein);
    }
    // Variedad: lo que comió en los últimos 3 días baja en la lista.
    if (recent.has(dish.slug)) score -= 30;
    return { ...item, score, why: reason(item, plan, user) };
  }).sort((a, b) => b.score - a.score);
  return { plan, dishes };
}

function reason({ dish, n, vegan, share }, plan, user) {
  if (vegan) return dish.vegan;
  if (!plan.meal) return 'Va con tu tipo de comida.';
  if (plan.trains && n.protein >= plan.meal.protein) return `Aporta ${n.protein} g de proteína. Para entrenar necesitas unos ${plan.meal.protein} g en esta comida.`;
  if (n.protein >= plan.meal.protein) return `Cubre el ${share}% de tus calorías del día y la proteína de esta comida.`;
  return `Cubre el ${share}% de tus calorías del día. Suma proteína en otra comida.`;
}

export const portionLabel = (p) => ({ 0.75: '3/4 de porción', 1: '1 porción', 1.25: '1 porción y 1/4', 1.5: '1 porción y 1/2' })[p];

// Lo elegido en un día, con la porción que se le recomendó.
export function eatenOn(picks, day) {
  return picks.filter((p) => p.day === day).map((p) => {
    const dish = findDish(p.slug);
    const opts = { portion: Number(p.portion) || 1, vegan: Boolean(p.vegan) };
    return dish && { dish, ...opts, n: nutritionOf(dish, opts) };
  }).filter(Boolean);
}
