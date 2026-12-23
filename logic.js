import { AISLES, ALLERGENS, DAYS, INGREDIENTS, NUTRIENTS, RAW_MEALS, SLOTS } from './data.js';

export const REPEAT_DAYS = 7; // BSACI/BDA parent leaflet: "at least once per week"
export const MAX_OILY_FISH = 2; // a week; the NHS limit for girls

// ---------- Safety rules ----------

const NUT = '(?:pea|wal|hazel|chest|brazil |pine |macadamia )?nuts?|almonds?|cashews?|pistachios?|pecans?|macadamias?';

// "no added salt", "sugar-free" and similar say the food leaves it out.
// Only these exact shapes are ignored; anything ambiguous stays blocked.
const NEGATED = [
  new RegExp(`\\b(?:no|without|zero)\\s+(?:added\\s+)?(?:salt|sugar|honey|nuts?)(?:\\s+or\\s+(?:salt|sugar|honey|nuts?))?\\b`, 'gi'),
  /\b(?:salt|sugar|honey|nut|peanut)[- ]free\b/gi,
];
const SAFE_NUT_FORMS = [
  new RegExp(`\\b(?:${NUT})\\s+(?:butter|flour|powder|paste)\\b`, 'gi'),
  new RegExp(`\\b(?:ground|powdered)\\s+(?:${NUT})\\b`, 'gi'),
  /\bchestnut mushrooms?\b/gi,
];

const RULES = [
  { why: 'Honey isn’t safe before 12 months because of the risk of infant botulism.', test: /\b(?:honey(?!\s?dew)|(?:maha|shahad)\b)/i },
  { why: 'Babies shouldn’t have added salt or salty foods.', test: /\b(?:salt(?:y|ed)?|stock (?:cube|pot|powder)s?|stockpots?|bouillon|gravy|soya? sauce|fish sauce|miso|marmite|ketchup|bacon|ham|sausages?|crisps|pickles?|achar|papad|sukuti)\b/i },
  { why: 'Babies shouldn’t have added sugar or sweeteners.', test: /\b(?:sugar(?:s|y|ed)?(?!\s?snap)|syrup|treacle|molasses|agave|sweeteners?|jaggery|gur|sakk?har|chini|mishri|chaku|jam|chocolate|caramel|condensed milk)\b/i },
  { why: 'Nuts must be finely ground or a smooth butter, because whole and chopped nuts can cause choking.', test: new RegExp(`\\b(?:${NUT})\\b`, 'i') },
  { why: 'Nut butter must be smooth, because crunchy ones contain pieces of nut.', test: new RegExp(`\\b(?:crunchy|chunky)\\s+(?:${NUT})\\s+butter\\b`, 'i'), raw: true },
  { why: 'The NHS advises against this food for babies.', test: /\b(?:shark|swordfish|marlin|brie|camembert|roquefort|unpasteurised|popcorn|marshmallows?|rice (?:milk|drinks?))\b/i },
];

/** Reasons a piece of food text breaks the hard rules. Empty means it passes. */
export function unsafeReasons(text) {
  let rest = text;
  for (const pattern of [...NEGATED, ...SAFE_NUT_FORMS]) rest = rest.replace(pattern, ' ');
  return RULES.filter((rule) => rule.test.test(rule.raw ? text : rest)).map((rule) => rule.why);
}

export const mealText = (meal) => [meal.name, meal.method, ...meal.uses.map((id) => INGREDIENTS[id].name)].join('. ');

export const foodAllergens = (id) => [].concat(INGREDIENTS[id].allergen ?? []);
const contains = (foods, allergen) => foods.some((id) => foodAllergens(id).includes(allergen));
/** Every tracked allergen in a list of foods, in the order of `ALLERGENS`. */
export const allergensIn = (foods) => ALLERGENS.map((a) => a.id).filter((a) => contains(foods, a));

/** Why to offer extra sips of water: 'fibre' and/or 'dry'. Empty for soft, wet meals. */
function extraWater(meal) {
  const items = meal.uses.map((id) => INGREDIENTS[id]);
  const bakedFinger = meal.texture === 'finger' && items.some((item) => item.aisle === 'Meat and fish');
  return ['fibre', 'dry'].filter((why) => items.some((item) => item.water === why) || (why === 'dry' && bakedFinger));
}

/** [{ nutrient, from: [ingredient ids] }] for nutrients with a published source. May be empty. */
function benefits(meal) {
  const gives = (id) => [...(INGREDIENTS[id].iron ? ['iron'] : []), ...(INGREDIENTS[id].gives ?? [])];
  return Object.keys(NUTRIENTS)
    .map((nutrient) => ({ nutrient, from: meal.uses.filter((id) => gives(id).includes(nutrient)) }))
    .filter(({ from }) => from.length);
}

/** The only meal list the app uses: anything that breaks a rule never gets in. */
export const MEALS = RAW_MEALS.filter((meal) => unsafeReasons(mealText(meal)).length === 0).map((meal) => ({
  ...meal,
  iron: meal.uses.some((id) => INGREDIENTS[id].iron),
  oily: meal.uses.some((id) => INGREDIENTS[id].oily),
  water: extraWater(meal),
  benefits: benefits(meal),
  goodFor: [...new Set(benefits(meal).map((b) => NUTRIENTS[b.nutrient].goodFor).filter(Boolean))],
  allergens: allergensIn(meal.uses),
}));

const MEALS_BY_ID = new Map(MEALS.map((meal) => [meal.id, meal]));
export const mealById = (id) => MEALS_BY_ID.get(id) ?? null;

// ---------- Dates (local calendar days, stored as YYYY-MM-DD) ----------

export function localDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayNumber(day) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}

const dayFrom = (number) => new Date(number * 86400000).toISOString().slice(0, 10);

export function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return dayFrom(dayNumber(value)) === value;
}

export const daysSince = (day, today) => Math.max(0, dayNumber(today) - dayNumber(day));

/** A weekday's date in this Monday-to-Sunday week, or null if it hasn't come yet. */
export function weekDate(dayId, today) {
  const number = dayNumber(today);
  const back = ((number + 3) % 7) - DAYS.findIndex((d) => d.id === dayId); // day 0 was a Thursday
  return back < 0 ? null : dayFrom(number - back);
}

// ---------- State ----------

export function emptyPlan() {
  return Object.fromEntries(DAYS.map((d) => [d.id, Object.fromEntries(SLOTS.map((s) => [s.id, null]))]));
}

export function newState(random = Math.random) {
  const allergens = Object.fromEntries(ALLERGENS.map((a) => [a.id, { status: 'new', lastGiven: null }]));
  return { version: 1, plan: fillPlan(emptyPlan(), allergens, localDay(), random), fridge: [], allergens, stash: [], log: [], triedBefore: [], gapsFilled: true };
}

const knownFoods = (ids) => [...new Set(ids)].filter((id) => typeof id === 'string' && Object.hasOwn(INGREDIENTS, id));
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Why a batch can't be saved, or null if it's fine. */
export function batchProblem({ name, count, date }) {
  if (typeof name !== 'string' || !name.trim()) return 'Give the batch a name.';
  if (name.length > 60) return 'Keep the name to 60 characters or fewer.';
  const [unsafe] = unsafeReasons(name);
  if (unsafe) return unsafe;
  if (!Number.isInteger(count) || count < 0 || count > 999) return 'Enter a number of cubes from 0 to 999.';
  if (!isDay(date)) return 'Enter the date you made it.';
  return null;
}

/**
 * Check saved or restored data and return a clean copy. Throws with a readable
 * message if it isn't planner data or a batch breaks the rules. Meals and
 * ingredients this version doesn't know are dropped, so old backups still load.
 * Slots that lose their meal get a new one. Slots the user emptied stay empty,
 * except once for data from before `gapsFilled`, when the two looked the same.
 * Data from before the meal log has no `log` or `triedBefore`, so both start empty.
 */
export function parseState(raw, random = Math.random) {
  const bad = () => new Error('This file isn’t a planner backup, or it’s damaged.');
  if (!isObject(raw) || raw.version !== 1 || !isObject(raw.plan) || !isObject(raw.allergens)) throw bad();
  if (!Array.isArray(raw.fridge) || !Array.isArray(raw.stash)) throw bad();

  const plan = emptyPlan();
  const refill = new Set();
  for (const day of DAYS) {
    for (const slot of SLOTS) {
      const saved = raw.plan[day.id]?.[slot.id];
      const meal = mealById(saved);
      if (meal?.slots.includes(slot.id)) plan[day.id][slot.id] = meal.id;
      else if (saved || !raw.gapsFilled) refill.add(`${day.id}-${slot.id}`);
    }
  }

  const allergens = {};
  for (const { id, addedLater } of ALLERGENS) {
    // Only a known newer allergen may be missing. Defaulting any other would quietly lose an "avoid".
    const entry = raw.allergens[id] ?? (addedLater ? { status: 'new', lastGiven: null } : null);
    if (!isObject(entry) || !['new', 'cleared', 'avoid'].includes(entry.status)) throw bad();
    if (entry.lastGiven !== null && !isDay(entry.lastGiven)) throw bad();
    allergens[id] = { status: entry.status, lastGiven: entry.lastGiven };
  }

  const stash = raw.stash.map((batch, i) => {
    if (!isObject(batch)) throw bad();
    const problem = batchProblem(batch);
    if (problem) throw new Error(`Freezer batch “${String(batch.name).slice(0, 60)}”: ${problem}`);
    return { id: i + 1, name: batch.name.trim(), count: batch.count, date: batch.date };
  });

  const { log: rawLog = [], triedBefore = [] } = raw;
  if (!Array.isArray(rawLog) || !Array.isArray(triedBefore)) throw bad();
  let log = [];
  for (const entry of rawLog) {
    if (!isObject(entry) || !isDay(entry.date) || !Array.isArray(entry.foods)) throw bad();
    if (!SLOTS.some((s) => s.id === entry.slot) || !WENT.includes(entry.went)) throw bad();
    const foods = knownFoods(entry.foods);
    if (foods.length) log = logMeal(log, { ...entry, foods });
  }

  return {
    version: 1,
    plan: fillPlan(plan, allergensNow({ allergens, log }), localDay(), random, refill),
    fridge: knownFoods(raw.fridge),
    allergens, stash, log,
    triedBefore: knownFoods(triedBefore),
    gapsFilled: true,
  };
}

// ---------- Meal log ----------

export const WENT = ['loved', 'some', 'no'];

/** One entry per date and slot, replacing any earlier one. A null `went` just removes it. */
export function logMeal(log, { date, slot, foods, went }) {
  const others = log.filter((entry) => entry.date !== date || entry.slot !== slot);
  return went ? [...others, { date, slot, foods: [...foods], went }] : others;
}

const slotOrder = (id) => SLOTS.findIndex((slot) => slot.id === id);

/**
 * Map of food id to { offered, loved, some, no, last, lastWent, eaten }, for foods
 * that have been offered or tried before. A refusal counts as offered, not eaten.
 */
export function foodHistory({ log, triedBefore }) {
  const history = new Map(triedBefore.map((id) => [id, { offered: 0, loved: 0, some: 0, no: 0, last: null, lastWent: null, eaten: true }]));
  // Earlier days can be logged late, so put meals in the order they were eaten.
  const inOrder = [...log].sort((a, b) => a.date.localeCompare(b.date) || slotOrder(a.slot) - slotOrder(b.slot));
  for (const { date, foods, went } of inOrder) {
    for (const id of foods) {
      const food = history.get(id) ?? { offered: 0, loved: 0, some: 0, no: 0, eaten: false };
      history.set(id, { ...food, offered: food.offered + 1, [went]: food[went] + 1, last: date, lastWent: went, eaten: food.eaten || went !== 'no' });
    }
  }
  return history;
}

/**
 * The last 7 days, today included: `firsts` are foods eaten for the first time,
 * `favourites` the foods in the most loved meals. Rolling rather than Monday to
 * Sunday, so it isn't empty every Monday. Foods to avoid are left out of both.
 */
export function recentTastes({ log, triedBefore, allergens }, today) {
  const isRecent = (entry) => daysSince(entry.date, today) < 7;
  const before = foodHistory({ log: log.filter((entry) => !isRecent(entry)), triedBefore });
  const recent = [...foodHistory({ log: log.filter(isRecent), triedBefore: [] })]
    .filter(([id]) => foodAllergens(id).every((a) => allergens[a].status !== 'avoid'));
  return {
    from: dayFrom(dayNumber(today) - 6),
    to: today,
    firsts: recent.filter(([id, food]) => food.eaten && !before.get(id)?.eaten).map(([id]) => id),
    favourites: recent.filter(([, food]) => food.loved).sort((a, b) => b[1].loved - a[1].loved).slice(0, 3).map(([id]) => id),
  };
}

/** Dates of logged meals where the allergen was eaten, oldest first. */
export const datesEaten = (log, allergen) =>
  log.filter((entry) => entry.went !== 'no' && contains(entry.foods, allergen)).map((entry) => entry.date).sort();

/**
 * Allergens with `lastGiven` moved on to the last logged meal, if that's later.
 * Worked out each time rather than saved, so undoing a log entry undoes this too.
 * Never changes a status: only a parent can say there was no reaction.
 */
export function allergensNow({ allergens, log }) {
  return Object.fromEntries(Object.entries(allergens).map(([id, entry]) => {
    const logged = datesEaten(log, id).at(-1);
    return [id, logged && logged > (entry.lastGiven ?? '') ? { ...entry, lastGiven: logged } : entry];
  }));
}

// ---------- Allergens ----------

/** kind: 'new' | 'avoid' | 'due' | 'ok'. A cleared allergen with no date counts as due. */
export function allergenStatus(entry, today) {
  if (entry.status !== 'cleared') return { kind: entry.status };
  if (!entry.lastGiven) return { kind: 'due', days: null };
  const days = daysSince(entry.lastGiven, today);
  return { kind: days >= REPEAT_DAYS ? 'due' : 'ok', days };
}

export const allergensWith = (meal, allergens, status) => meal.allergens.filter((id) => allergens[id].status === status);

export function plannedMeals(plan) {
  return DAYS.flatMap((day) => SLOTS.map((slot) => ({ day, slot, meal: mealById(plan[day.id][slot.id]) }))).filter((p) => p.meal);
}

// ---------- Filling the week ----------

/**
 * Fill empty slots only. Uses meals whose allergens are all cleared, keeps an
 * iron-rich meal in each day, caps oily fish, and works in every cleared
 * allergen (due ones first) so each comes round weekly. Published recipes get a
 * small preference. `only` limits it to a Set of "day-slot" keys.
 */
export function fillPlan(plan, allergens, today, random = Math.random, only = null) {
  const next = structuredClone(plan);
  const canFill = (day, slot) => !next[day.id][slot.id] && (!only || only.has(`${day.id}-${slot.id}`));
  const allowed = MEALS.filter((meal) => meal.allergens.every((a) => allergens[a].status === 'cleared'));
  const isDue = (a) => allergenStatus(allergens[a], today).kind === 'due';

  for (const day of DAYS) {
    for (const slot of SLOTS) {
      if (!canFill(day, slot)) continue;
      const planned = plannedMeals(next);
      const todays = planned.filter((p) => p.day.id === day.id).map((p) => p.meal);
      const covered = new Set(planned.flatMap((p) => p.meal.allergens));
      const oily = planned.filter((p) => p.meal.oily).length;
      const lastEmptySlot = SLOTS.filter((s) => canFill(day, s)).length === 1;
      const needsIron = !todays.some((meal) => meal.iron);

      let options = allowed.filter((meal) => meal.slots.includes(slot.id) && !(meal.oily && oily >= MAX_OILY_FISH));
      if (needsIron && lastEmptySlot) options = options.filter((meal) => meal.iron);

      const score = (meal) => {
        const uses = planned.filter((p) => p.meal.id === meal.id).length;
        const repeatedToday = todays.some((m) => m.id === meal.id) ? 1 : 0;
        const sharedToday = todays.flatMap((m) => m.uses).filter((id) => meal.uses.includes(id)).length;
        const newlyCovered = meal.allergens.filter((a) => !covered.has(a)).reduce((sum, a) => sum + (isDue(a) ? 40 : 25), 0);
        return newlyCovered - uses * 20 - repeatedToday * 100 - sharedToday * 4 + (needsIron && meal.iron ? 8 : 0) + (meal.source ? 5 : 0) + random() * 6;
      };
      const best = options.map((meal) => [score(meal), meal]).sort((a, b) => b[0] - a[0])[0];
      if (best) next[day.id][slot.id] = best[1].id;
    }
  }
  return next;
}

// ---------- Fridge ----------

/** Meals you can make, or nearly make, from ticked ingredients. */
export function suggestMeals(fridge, allergens, maxMissing = 2) {
  const have = new Set(fridge);
  return MEALS.filter((meal) => allergensWith(meal, allergens, 'avoid').length === 0)
    .map((meal) => ({
      meal,
      missing: meal.uses.filter((id) => !have.has(id)),
      fresh: allergensWith(meal, allergens, 'new'),
    }))
    .filter(({ meal, missing }) => missing.length < meal.uses.length && missing.length <= maxMissing)
    .sort((a, b) => a.missing.length - b.missing.length || a.fresh.length - b.fresh.length || Number(b.meal.iron) - Number(a.meal.iron));
}

// ---------- Shopping ----------

/** [{ aisle, items: [{ id, name, meals }] }] for the week, minus what's in the fridge. */
export function shoppingList(plan, fridge) {
  const counts = new Map();
  for (const { meal } of plannedMeals(plan)) {
    for (const id of meal.uses) if (!fridge.includes(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return AISLES.map((aisle) => ({
    aisle,
    items: [...counts]
      .filter(([id]) => INGREDIENTS[id].aisle === aisle)
      .map(([id, meals]) => ({ id, name: INGREDIENTS[id].name, meals }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((group) => group.items.length);
}

export const mealCount = (n) => `${n} ${n === 1 ? 'meal' : 'meals'}`;

export function shoppingMarkdown(groups) {
  const sections = groups.map(({ aisle, items }) => `## ${aisle}\n\n${items.map((i) => `- [ ] ${i.name} (${mealCount(i.meals)})`).join('\n')}`);
  return `# Baby’s shopping list\n\n${sections.join('\n\n')}\n`;
}
