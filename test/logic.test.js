import test from 'node:test';
import assert from 'node:assert/strict';
import { AISLES, ALLERGENS, DAYS, INGREDIENTS, NUTRIENTS, RAW_MEALS, RECIPE_SOURCES, SLOTS } from '../data.js';
import {
  MAX_OILY_FISH, MEALS, allergenStatus, allergensIn, allergensNow, batchProblem, datesEaten, daysSince, emptyPlan, fillPlan, foodHistory, isDay,
  localDay, logMeal, mealById, mealText, newState, parseState, plannedMeals, recentTastes, shoppingList, shoppingMarkdown, suggestMeals,
  unsafeReasons, weekDate,
} from '../logic.js';

const TODAY = '2026-12-23';
const allergens = (overrides = {}) =>
  Object.fromEntries(ALLERGENS.map(({ id }) => [id, overrides[id] ?? { status: 'new', lastGiven: null }]));
const allCleared = (lastGiven = TODAY) =>
  Object.fromEntries(ALLERGENS.map(({ id }) => [id, { status: 'cleared', lastGiven }]));

test('every built-in meal passes the safety rules and is well formed', () => {
  assert.equal(MEALS.length, RAW_MEALS.length, 'a built-in meal was filtered out by the rules');
  assert.equal(new Set(MEALS.map((m) => m.id)).size, MEALS.length);
  for (const meal of MEALS) {
    assert.deepEqual(unsafeReasons(mealText(meal)), [], meal.name);
    assert.ok(meal.uses.every((id) => INGREDIENTS[id]), meal.name);
    assert.ok(['mash', 'finger', 'both'].includes(meal.texture), meal.name);
  }
});

test('no beef, pork, lamb or turkey anywhere', () => {
  const everything = [...MEALS.map(mealText), ...Object.values(INGREDIENTS).map((i) => `${i.name} ${i.prep}`)].join(' ');
  assert.doesNotMatch(everything, /\b(beef|veal|lamb|mutton|turkey|pork|ham|bacon|gammon|sausages?|chorizo|gelatine?|lard)\b/i);
});

test('every ingredient has prep advice, an aisle, a colour and a meal', () => {
  for (const [id, item] of Object.entries(INGREDIENTS)) {
    assert.ok(item.prep.length > 10, id);
    assert.ok(AISLES.includes(item.aisle), id);
    assert.match(item.color, /^#[0-9A-F]{6}$/, id);
    assert.ok(MEALS.some((m) => m.uses.includes(id)), `${id} is in no meal`);
    for (const allergen of [].concat(item.allergen ?? [])) assert.ok(ALLERGENS.some((a) => a.id === allergen), id);
  }
});

test('each allergen has a meal containing only that allergen, so it can be tried alone', () => {
  for (const { id } of ALLERGENS) assert.ok(MEALS.some((m) => m.allergens.length === 1 && m.allergens[0] === id), id);
});

test('an allergen named in a meal is always labelled', () => {
  const words = {
    milk: /\b(milk|yoghurt|dahi|cheddar|cheese|paneer|ghee)\b/i, egg: /\b(eggs?|eggy|omelette)\b/i,
    gluten: /\b(wheat|oats|bread|toast|pasta|couscous|roti|semolina|suji)\b/i, peanut: /\bpeanut/i, treenut: /\b(almonds?|cashews?|walnuts?)\b/i,
    sesame: /\b(tahini|sesame|til)\b/i, soya: /\b(tofu|soya)\b/i, fish: /\b(fish|fishcakes|salmon|cod|sardines?)\b/i,
    shellfish: /\bprawns?\b/i, mustard: /\bmustard\b/i,
  };
  assert.deepEqual(Object.keys(words).sort(), ALLERGENS.map((a) => a.id).sort());
  for (const meal of MEALS) {
    const text = mealText(meal).replace('leaves out the usual soya and wheat', '');
    for (const [id, pattern] of Object.entries(words)) assert.equal(pattern.test(text), meal.allergens.includes(id), `${meal.name}: ${id}`);
  }
  assert.deepEqual(mealById('lito-traditional').allergens, ['gluten', 'soya']);
  assert.deepEqual(mealById('lito-chickpea').allergens, []);
});

test('fibre-rich, thick or dry meals ask for extra water; soft wet ones do not', () => {
  assert.deepEqual(mealById('lentil-dal').water, ['fibre']);
  assert.deepEqual(mealById('buffalo-fingers').water, ['dry']);
  assert.deepEqual(mealById('chickpea-tahini').water, ['fibre', 'dry']);
  assert.deepEqual(mealById('chicken-courgette').water, []);
});

test('benefits only come from ingredients with a sourced nutrient', () => {
  for (const [id, item] of Object.entries(INGREDIENTS)) for (const n of item.gives ?? []) assert.ok(NUTRIENTS[n]?.goodFor, `${id}: ${n}`);
  for (const meal of MEALS) if (meal.source) assert.ok(RECIPE_SOURCES[meal.source], meal.name);
  assert.deepEqual(mealById('jaulo-veg').goodFor, ['eyes', 'digestion']);
  assert.deepEqual(mealById('jaulo-veg').benefits.find((b) => b.nutrient === 'vitA').from, ['carrot', 'spinach']);
  assert.deepEqual(mealById('quinoa-pear-grape').goodFor, [], 'no source, so no label');
  // Corrections found in the sources: keep them from creeping back.
  assert.ok(!INGREDIENTS.spinach.gives.includes('calcium'), 'the NHS excludes spinach');
  assert.ok(!INGREDIENTS.sardines.gives.includes('calcium'), 'we remove the bones');
  assert.ok(!INGREDIENTS.tofu.iron, 'no source names tofu as an iron source');
});

test('rules block unsafe food', () => {
  for (const text of [
    'Honey porridge', 'honey-glazed carrot', 'Honeycomb', 'whole nuts', 'Whole almonds', 'chopped walnuts', 'Peanuts',
    'crunchy peanut butter', 'almond butter with whole almonds', 'Lamb with salt', 'salted butter', 'Sea salt mash',
    'stock cube soup', 'soy sauce tofu', 'brown sugar oats', 'sugary oats', 'maple syrup pancakes', 'strawberry jam',
    'no added sugar, honey', 'swordfish mash', 'Rice milk porridge', 'HONEY',
    'Lito with chaku', 'jaggery mash', 'aloo achar', 'buffalo sukuti',
  ]) assert.notDeepEqual(unsafeReasons(text), [], text);
});

test('rules allow safe food with similar words', () => {
  for (const text of [
    'unsalted butter mash', 'Butternut squash', 'honeydew melon', 'honey dew melon', 'sugar snap peas', 'coconut dal',
    'smooth peanut butter porridge', 'ground almonds', 'Lamb mash, no added salt', 'no added salt or sugar',
    'sugar-free puree', 'nutmeg squash', 'nut-free flapjack', 'chestnut mushroom mash', 'butter beans', 'hamster shapes',
    'Buffalo keema', 'Chicken jaulo', 'Burger-shaped patties',
  ]) assert.deepEqual(unsafeReasons(text), [], text);
});

test('days use the local calendar, and cross clock changes and years', () => {
  assert.equal(localDay(new Date(2026, 6, 1, 0, 30)), '2026-07-01');
  assert.equal(localDay(new Date(2026, 6, 1, 23, 59)), '2026-07-01');
  assert.equal(daysSince('2026-03-28', '2026-03-30'), 2);
  assert.equal(daysSince('2026-12-30', '2027-01-06'), 7);
  assert.ok(isDay('2028-02-29'));
  for (const bad of ['2026-02-30', '2026-13-01', '23/12/2026', '', null]) assert.ok(!isDay(bad), String(bad));
});

test('a cleared allergen is due from day 7', () => {
  const on = (lastGiven, status = 'cleared') => allergenStatus({ status, lastGiven }, TODAY).kind;
  assert.equal(on('2026-12-17'), 'ok');
  assert.equal(on('2026-12-16'), 'due');
  assert.equal(on('2026-12-15'), 'due');
  assert.equal(on(null), 'due');
  assert.equal(on('2026-01-01', 'new'), 'new');
  assert.equal(on('2026-01-01', 'avoid'), 'avoid');
});

test('filling the week: complete, iron-rich daily, only cleared allergens', () => {
  const setups = [
    allergens(),
    allergens({ peanut: { status: 'avoid', lastGiven: null }, egg: { status: 'cleared', lastGiven: TODAY } }),
    allergens({ fish: { status: 'cleared', lastGiven: '2026-12-01' } }),
    allCleared('2026-12-01'),
  ];
  for (const setup of setups) {
    for (let i = 0; i < 200; i++) {
      const plan = fillPlan(emptyPlan(), setup, TODAY);
      const planned = plannedMeals(plan);
      assert.equal(planned.length, 21);
      for (const day of DAYS) assert.ok(planned.some((p) => p.day.id === day.id && p.meal.iron), `${day.id} has no iron`);
      for (const { meal, slot } of planned) {
        assert.ok(meal.slots.includes(slot.id));
        assert.ok(meal.allergens.every((a) => setup[a].status === 'cleared'), meal.name);
      }
      assert.ok(planned.filter((p) => p.meal.oily).length <= MAX_OILY_FISH);
      const covered = new Set(planned.flatMap((p) => p.meal.allergens));
      for (const { id } of ALLERGENS) if (setup[id].status === 'cleared') assert.ok(covered.has(id), `${id} not in the week`);
    }
  }
});

test('filling the week keeps chosen meals and still finds iron for a part-filled day', () => {
  const plan = emptyPlan();
  plan.mon.lunch = 'veg-sticks';
  plan.mon.dinner = 'wedges-pea';
  const filled = fillPlan(plan, allergens(), TODAY);
  assert.equal(filled.mon.lunch, 'veg-sticks');
  assert.equal(filled.mon.dinner, 'wedges-pea');
  assert.ok(mealById(filled.mon.breakfast).iron);
  assert.equal(plan.mon.breakfast, null, 'the original plan was changed');
});

test('fridge suggestions put ready meals first and leave out avoided allergens', () => {
  const list = suggestMeals(['lentils', 'sweetPotato', 'cod'], allergens());
  assert.equal(list[0].meal.id, 'lentil-sweet-potato');
  assert.deepEqual(list.map((s) => s.missing.length), list.map((s) => s.missing.length).sort());
  assert.ok(list.some((s) => s.meal.id === 'cod-cakes' && s.fresh.includes('fish')));
  const avoiding = suggestMeals(['lentils', 'sweetPotato', 'cod'], allergens({ fish: { status: 'avoid', lastGiven: null } }));
  assert.ok(!avoiding.some((s) => s.meal.allergens.includes('fish')));
  assert.deepEqual(suggestMeals([], allergens()), []);
});

test('shopping list counts meals, drops fridge items and exports markdown', () => {
  const plan = emptyPlan();
  plan.mon.lunch = 'lentil-sweet-potato';
  plan.tue.lunch = 'lentil-sweet-potato';
  plan.tue.dinner = 'wedges-pea';
  const groups = shoppingList(plan, ['lentils']);
  assert.deepEqual(groups, [
    { aisle: 'Fruit and veg', items: [{ id: 'sweetPotato', name: 'Sweet potato', meals: 3 }] },
    { aisle: 'Frozen', items: [{ id: 'peas', name: 'Frozen peas', meals: 1 }] },
  ]);
  assert.equal(
    shoppingMarkdown(groups),
    '# Baby’s shopping list\n\n## Fruit and veg\n\n- [ ] Sweet potato (3 meals)\n\n## Frozen\n\n- [ ] Frozen peas (1 meal)\n',
  );
});

test('batches are checked', () => {
  const ok = { name: 'Carrot mash', count: 8, date: TODAY };
  assert.equal(batchProblem(ok), null);
  for (const change of [{ name: ' ' }, { name: 'x'.repeat(61) }, { name: 'Honey carrots' }, { count: -1 }, { count: 1.5 }, { count: NaN }, { date: '' }]) {
    assert.ok(batchProblem({ ...ok, ...change }), JSON.stringify(change));
  }
});

test('a backup survives a round trip', () => {
  const state = newState();
  state.fridge = ['carrot'];
  state.allergens.egg = { status: 'cleared', lastGiven: TODAY };
  state.stash = [{ id: 1, name: 'Carrot mash', count: 8, date: TODAY }];
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(state))), state);
});

test('bad backups are rejected; unknown meals and ingredients are dropped', () => {
  const good = () => JSON.parse(JSON.stringify(newState()));
  for (const bad of [null, [], {}, 'text', { ...good(), version: 2 }, { ...good(), stash: {} }, { ...good(), allergens: {} }]) {
    assert.throws(() => parseState(bad), /backup/);
  }
  const honey = good();
  honey.stash = [{ id: 1, name: 'Honey carrots', count: 1, date: TODAY }];
  assert.throws(() => parseState(honey), /botulism/);
  const badDate = good();
  badDate.allergens.egg = { status: 'cleared', lastGiven: 'yesterday' };
  assert.throws(() => parseState(badDate), /backup/);

  const old = good();
  old.plan.mon.lunch = 'gone';
  old.plan.mon.breakfast = 'lentil-dal';
  old.fridge = ['carrot', 'carrot', 'constructor', 7];
  const parsed = parseState(old);
  assert.ok(mealById(parsed.plan.mon.lunch), 'a removed meal is replaced');
  assert.ok(mealById(parsed.plan.mon.breakfast).slots.includes('breakfast'), 'a dinner was accepted as breakfast');
  assert.deepEqual(parsed.fridge, ['carrot']);
  assert.equal(Object.keys(parsed.plan).length * SLOTS.length, 21);
});

test('data saved before mustard was tracked, or with removed foods, still loads', () => {
  const old = JSON.parse(JSON.stringify(newState()));
  delete old.allergens.mustard;
  old.allergens.fish = { status: 'avoid', lastGiven: null };
  old.allergens.egg = { status: 'cleared', lastGiven: TODAY };
  old.plan.wed.dinner = 'lamb-carrot-pea';
  old.plan.thu.dinner = 'lentil-dal';
  old.fridge = ['turkey', 'carrot'];
  old.stash = [{ id: 1, name: 'Carrot mash', count: 8, date: TODAY }];
  old.plan.fri.lunch = null;
  const parsed = parseState(old);
  assert.deepEqual(parsed.allergens.mustard, { status: 'new', lastGiven: null });
  assert.equal(parsed.allergens.fish.status, 'avoid');
  assert.deepEqual(parsed.allergens.egg, old.allergens.egg);
  assert.ok(mealById(parsed.plan.wed.dinner), 'a removed meal is replaced');
  assert.ok(mealById(parsed.plan.wed.dinner).allergens.every((a) => a === 'egg'), 'the replacement uses only cleared allergens');
  assert.equal(parsed.plan.fri.lunch, null, 'a slot the user emptied stays empty');
  assert.equal(parsed.plan.thu.dinner, 'lentil-dal');
  assert.deepEqual(parsed.fridge, ['carrot']);
  assert.deepEqual(parsed.stash, old.stash);

  delete old.allergens.fish;
  assert.throws(() => parseState(old), /backup/, 'losing any other allergen must not pass as "not introduced"');
});

test('blank slots saved before gaps were filled get a meal once', () => {
  const old = JSON.parse(JSON.stringify(newState()));
  delete old.gapsFilled;
  old.plan.mon.lunch = null;
  old.plan.sun.dinner = null;
  const kept = old.plan.tue.lunch;
  const parsed = parseState(old);
  assert.equal(plannedMeals(parsed.plan).length, 21);
  assert.equal(parsed.plan.tue.lunch, kept);
  parsed.plan.mon.lunch = null;
  assert.equal(parseState(parsed).plan.mon.lunch, null, 'cleared later, so it stays empty');
});

// ---------- Meal log ----------

const entry = (date, slot, foods, went) => ({ date, slot, foods, went });

test('weekDate gives dates in this Monday-to-Sunday week, never the future', () => {
  assert.equal(weekDate('wed', '2026-12-23'), '2026-12-23');
  assert.equal(weekDate('mon', '2026-12-23'), '2026-12-21');
  assert.equal(weekDate('thu', '2026-12-23'), null);
  assert.equal(weekDate('mon', '2026-12-21'), '2026-12-21');
  assert.equal(weekDate('sun', '2026-12-21'), null);
  assert.equal(weekDate('mon', '2026-12-27'), '2026-12-21');
  assert.equal(weekDate('sun', '2026-12-27'), '2026-12-27');
  assert.equal(weekDate('mon', '2027-01-01'), '2026-12-28'); // a Friday, across New Year
});

test('logging a meal replaces the same slot, and undo removes only that slot', () => {
  const first = logMeal([], entry(TODAY, 'lunch', ['carrot'], 'no'));
  const both = logMeal(first, entry(TODAY, 'dinner', ['peas'], 'loved'));
  const changed = logMeal(both, entry(TODAY, 'lunch', ['carrot'], 'some'));
  assert.deepEqual(changed, [entry(TODAY, 'dinner', ['peas'], 'loved'), entry(TODAY, 'lunch', ['carrot'], 'some')]);
  assert.deepEqual(logMeal(changed, entry(TODAY, 'lunch', ['carrot'], null)), [entry(TODAY, 'dinner', ['peas'], 'loved')]);
  assert.equal(first.length, 1, 'the original log is not changed');
});

test('food history counts refusals as offered but not eaten, in date order', () => {
  const log = [
    entry('2026-12-22', 'dinner', ['carrot', 'peas'], 'no'),
    entry('2026-12-20', 'breakfast', ['carrot'], 'loved'), // logged late
    entry('2026-12-22', 'breakfast', ['carrot'], 'some'),
  ];
  const history = foodHistory({ log, triedBefore: ['mango', 'peas'] });
  assert.deepEqual(history.get('carrot'), { offered: 3, loved: 1, some: 1, no: 1, last: '2026-12-22', lastWent: 'no', eaten: true });
  assert.equal(foodHistory({ log, triedBefore: [] }).get('peas').eaten, false);
  assert.equal(history.get('peas').eaten, true);
  assert.equal(history.get('mango').offered, 0);
  assert.equal(history.get('mango').eaten, true);
  assert.equal(history.has('apple'), false);
});

test('eating a logged meal moves the allergen date on, and refusing it does not', () => {
  const saved = allergens({ egg: { status: 'cleared', lastGiven: '2026-12-10' } });
  assert.equal(allergenStatus(saved.egg, TODAY).kind, 'due');
  const eaten = allergensNow({ allergens: saved, log: [entry('2026-12-22', 'lunch', ['egg'], 'some')] });
  assert.deepEqual(allergenStatus(eaten.egg, TODAY), { kind: 'ok', days: 1 });
  const refused = allergensNow({ allergens: saved, log: [entry('2026-12-22', 'lunch', ['egg'], 'no')] });
  assert.equal(refused.egg.lastGiven, '2026-12-10');
  assert.equal(saved.egg.lastGiven, '2026-12-10', 'saved data is not changed, so undo works');
});

test('the log never moves a later date back or changes a status', () => {
  const saved = allergens({ egg: { status: 'cleared', lastGiven: TODAY }, milk: { status: 'avoid', lastGiven: null } });
  const log = [entry('2026-12-20', 'lunch', ['egg'], 'loved'), entry('2026-12-21', 'lunch', ['yoghurt'], 'loved'), entry('2026-12-22', 'lunch', ['cod'], 'loved')];
  const now = allergensNow({ allergens: saved, log });
  assert.equal(now.egg.lastGiven, TODAY);
  for (const { id } of ALLERGENS) assert.equal(now[id].status, saved[id].status, id);
});

test('a food with two allergens updates both', () => {
  const log = [entry('2026-12-22', 'breakfast', ['litoMix', 'mango'], 'loved'), entry('2026-12-20', 'breakfast', ['oats'], 'some')];
  const now = allergensNow({ allergens: allCleared(null), log });
  assert.equal(now.soya.lastGiven, '2026-12-22');
  assert.equal(now.gluten.lastGiven, '2026-12-22');
  assert.equal(now.egg.lastGiven, null);
  assert.deepEqual(datesEaten(log, 'gluten'), ['2026-12-20', '2026-12-22']);
});

test('data from before the meal log still loads, with nothing else changed', () => {
  const { log, triedBefore, ...old } = newState();
  old.allergens.egg = { status: 'avoid', lastGiven: null };
  old.stash = [{ id: 1, name: 'Carrot', count: 4, date: TODAY }];
  old.fridge = ['carrot'];
  const loaded = parseState(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(loaded, { ...old, log: [], triedBefore: [] });
});

test('the meal log survives a round trip; unknown foods are dropped and damage is rejected', () => {
  const state = { ...newState(), log: [entry(TODAY, 'lunch', ['carrot', 'egg'], 'loved')], triedBefore: ['mango'] };
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(state))), state);

  const removed = { ...state, log: [entry(TODAY, 'lunch', ['carrot', 'gone'], 'some'), entry(TODAY, 'dinner', ['gone'], 'some')], triedBefore: ['gone', 'mango'] };
  assert.deepEqual(parseState(removed).log, [entry(TODAY, 'lunch', ['carrot'], 'some')]);
  assert.deepEqual(parseState(removed).triedBefore, ['mango']);

  for (const damage of [
    { log: 'lots' }, { log: [null] }, { triedBefore: {} },
    { log: [entry('2026-02-30', 'lunch', ['carrot'], 'some')] },
    { log: [entry(TODAY, 'supper', ['carrot'], 'some')] },
    { log: [entry(TODAY, 'lunch', ['carrot'], 'hated')] },
    { log: [entry(TODAY, 'lunch', 'carrot', 'some')] },
  ]) assert.throws(() => parseState({ ...state, ...damage }), /backup|damaged/, JSON.stringify(damage));
});

test('allergens are found in any list of foods, not only planned meals', () => {
  assert.deepEqual(allergensIn(['banana', 'avocado']), []);
  assert.deepEqual(allergensIn(['litoMix', 'egg', 'yoghurt', 'cheddar']), ['milk', 'egg', 'gluten', 'soya']);
});

test('first tastes cover the last 7 days and only foods never eaten before', () => {
  const log = [
    entry('2026-12-16', 'lunch', ['carrot'], 'loved'), // 7 days ago, so too old
    entry('2026-12-17', 'lunch', ['peas', 'carrot'], 'some'), // 6 days ago
    entry('2026-12-16', 'dinner', ['broccoli', 'spinach'], 'no'),
    entry('2026-12-20', 'dinner', ['broccoli'], 'some'), // refused before, eaten now
    entry('2026-12-21', 'dinner', ['pear'], 'no'),
    entry(TODAY, 'breakfast', ['mango', 'banana'], 'some'),
  ];
  const { from, to, firsts, favourites } = recentTastes({ log, triedBefore: ['mango'], allergens: allergens() }, TODAY);
  assert.deepEqual([from, to], ['2026-12-17', TODAY]);
  assert.deepEqual(firsts, ['peas', 'broccoli', 'banana']);
  assert.deepEqual(favourites, [], 'nothing was loved in these 7 days');
});

test('favourites are the most loved foods, three at most, without foods to avoid', () => {
  const log = [
    entry('2026-12-20', 'lunch', ['carrot', 'egg'], 'loved'),
    entry('2026-12-21', 'lunch', ['peas', 'egg'], 'loved'),
    entry('2026-12-22', 'lunch', ['peas', 'egg', 'mango'], 'loved'),
    entry('2026-12-22', 'dinner', ['peas', 'mango', 'pear'], 'loved'),
  ];
  const saved = allergens({ egg: { status: 'avoid', lastGiven: null } });
  const { firsts, favourites } = recentTastes({ log, triedBefore: [], allergens: saved }, TODAY);
  assert.deepEqual(favourites, ['peas', 'mango', 'carrot']);
  assert.deepEqual(firsts, ['carrot', 'peas', 'mango', 'pear']);
  assert.deepEqual(recentTastes({ log: [], triedBefore: ['peas'], allergens: saved }, TODAY), { from: '2026-12-17', to: TODAY, firsts: [], favourites: [] });
});
