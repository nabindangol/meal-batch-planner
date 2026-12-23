import { AISLES, ALLERGENS, DAYS, INGREDIENTS, NUTRIENTS, RECIPE_SOURCES, SLOTS } from './data.js';
import {
  MAX_OILY_FISH, MEALS, REPEAT_DAYS, WENT, allergenStatus, allergensIn, allergensNow, allergensWith, batchProblem, datesEaten, daysSince,
  emptyPlan, fillPlan, foodAllergens, foodHistory, isDay, localDay, logMeal, mealById, mealCount, newState, parseState, plannedMeals,
  recentTastes, shoppingList, shoppingMarkdown, suggestMeals, weekDate,
} from './logic.js';

// Prefixed because every site under the same github.io address shares localStorage.
const STORE = 'meal-batch-planner:state';
const HINT = 'meal-batch-planner:install-hint-closed';

const $ = (id) => document.getElementById(id);
const main = $('main');
const dialog = $('dialog');
const WENT_NAMES = { loved: 'Loved it', some: 'Ate some', no: 'Not keen' };
const TEXTURE = { mash: 'Mash', finger: 'Finger food', both: 'Mash and finger food' };
const allergenName = (id) => ALLERGENS.find((a) => a.id === id).name;
const lowerFirst = (text) => text.replace(/^./, (c) => c.toLowerCase());
const list = (items) => new Intl.ListFormat('en-GB').format(items);
const listNames = (ids) => list(ids.map((id) => lowerFirst(allergenName(id))));
const shortFood = (id) => INGREDIENTS[id].name.split(/[,(]/)[0].trim();
const listFoods = (ids) => list(ids.map((id) => lowerFirst(shortFood(id))));
const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
const niceDate = (day) => new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const daysAgo = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`);
const smoothScroll = (el) => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
const weekday = (date) => DAYS[(date.getDay() + 6) % 7];
const todayId = () => weekday(new Date()).id;

// ---------- Small DOM helper. Text is always added as text, never as HTML. ----------

function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (tag === 'button') el.type = 'button';
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'color') el.style.setProperty('--c', value);
    else if (key in el && key !== 'list') el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c !== undefined && c !== null && c !== false));
  return el;
}

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 4000);
}

// ---------- State ----------

let state = load();

function load() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORE);
    if (saved) {
      const raw = JSON.parse(saved);
      const parsed = parseState(raw);
      if (JSON.stringify(raw.plan) !== JSON.stringify(parsed.plan)) setTimeout(toast, 0, 'New meals added to your empty slots. Tap any meal to swap it.');
      // Save straight away, so meals chosen for empty slots don't change on every visit.
      try { localStorage.setItem(STORE, JSON.stringify(parsed)); } catch { /* reported on the first change */ }
      return parsed;
    }
  } catch {
    // Keep whatever was there, so it can still be recovered by hand.
    try { if (saved) localStorage.setItem(`${STORE}:unreadable`, saved); } catch { /* storage is blocked */ }
    setTimeout(toast, 0, 'Your saved plan couldn’t be read, so this is a new one. Restore a backup if you have one.');
  }
  const fresh = newState();
  try { localStorage.setItem(STORE, JSON.stringify(fresh)); } catch { /* reported on the first change */ }
  return fresh;
}

function update(change, message) {
  change(state);
  let saved = true;
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    saved = false;
  }
  render();
  if (!saved) toast('This change couldn’t be saved. Check that your browser isn’t in private mode or out of space.');
  else if (message) toast(message);
}

// ---------- Shared pieces ----------

/** A cube coloured by what's in it. */
function cube(ingredientIds) {
  const parts = ingredientIds.slice(0, 4);
  return h('span', { className: `cube n${parts.length}`, 'aria-hidden': 'true' }, parts.map((id) => h('i', { color: INGREDIENTS[id].color })));
}

function allergenTags(meal) {
  const avoid = allergensWith(meal, state.allergens, 'avoid');
  const fresh = allergensWith(meal, state.allergens, 'new');
  const cleared = allergensWith(meal, state.allergens, 'cleared');
  return [
    cleared.length > 0 && h('span', { className: 'tag' }, `Contains ${listNames(cleared)}`),
    fresh.length > 0 && h('span', { className: 'tag fresh' }, `Not introduced yet: ${listNames(fresh)}`),
    avoid.length > 0 && h('span', { className: 'tag avoid' }, `Avoid: ${listNames(avoid)}`),
  ];
}

function mealTags(meal) {
  return h('span', { className: 'tags' },
    h('span', { className: 'tag' }, TEXTURE[meal.texture]),
    meal.iron && h('span', { className: 'tag iron' }, 'Iron-rich'),
    meal.goodFor.length > 0 && h('span', { className: 'tag good' }, `Good for ${list(meal.goodFor)}`),
    meal.water.length > 0 && h('span', { className: 'tag water' }, 'Extra sips of water'),
    allergenTags(meal));
}

function mealButtons(meals, onPick) {
  return h('ul', { className: 'meal-list' }, meals.map((meal) =>
    h('li', null, h('button', { className: 'meal', onclick: () => onPick(meal) },
      cube(meal.uses), h('span', { className: 'meal-text' }, h('span', { className: 'meal-name' }, meal.name), mealTags(meal))))));
}

/** Tick boxes for every food, by aisle. `onTick` gets the food's id and whether it's ticked. */
function foodTicks(ticked, key, onTick) {
  return AISLES.map((aisle) => h('fieldset', { className: 'aisle' },
    h('legend', null, aisle),
    h('div', { className: 'ticks' }, Object.entries(INGREDIENTS).filter(([, item]) => item.aisle === aisle).map(([id, item]) =>
      h('label', { className: 'tick', color: item.color },
        h('input', { type: 'checkbox', checked: ticked.includes(id), 'data-key': `${key}-${id}`, onchange: (e) => onTick(id, e.target.checked) }),
        h('span', null, item.name))))));
}

const withTick = (ids, id, on) => (on ? [...ids, id] : ids.filter((other) => other !== id));

function openDialog(title, ...body) {
  $('dialog-title').textContent = title;
  $('dialog-body').replaceChildren(...body.flat().filter(Boolean));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function setMeal(dayId, slotId, mealId, message) {
  dialog.close();
  update((s) => { s.plan[dayId][slotId] = mealId; }, message);
}

const WATER_WHY = { fibre: 'high in fibre', dry: 'thick or dry' };

/** Names the foods behind each label. Nothing is shown for a meal with no sourced benefit. */
function benefitDetails(meal) {
  if (!meal.benefits.length) return [];
  return [
    h('h3', null, 'Why it’s good for your baby'),
    h('ul', { className: 'benefits' }, meal.benefits.map(({ nutrient, from }) => {
      const { name, goodFor, does } = NUTRIENTS[nutrient];
      return h('li', null, h('strong', null, goodFor ? `Good for ${goodFor}. ` : 'Iron-rich. '), `${name} from ${listFoods(from)} ${does}.`);
    })),
    h('p', { className: 'note' }, 'Variety across the week matters more than any one meal. Sources: ',
      link('https://www.nhs.uk/conditions/vitamins-and-minerals/', 'NHS vitamins and minerals'), ', ',
      link('https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/', 'NHS fibre'), ', ',
      link('https://www.nutrition.org.uk/nutritional-information/vitamins-and-minerals/', 'British Nutrition Foundation'), ', ',
      link('https://www.gov.uk/government/publications/great-britain-nutrition-and-health-claims-nhc-register', 'approved health claims'),
      meal.uses.includes('millet') && [', ', link('https://www.frontiersin.org/articles/10.3389/fsufs.2021.684447/full', 'research review on millet')], '.'),
  ];
}

function mealDetails(meal) {
  const source = RECIPE_SOURCES[meal.source];
  return [
    mealTags(meal),
    h('p', null, meal.method),
    source && h('p', { className: 'note' }, 'Adapted from ', link(source.href, source.name), '.'),
    ...benefitDetails(meal),
    h('h3', null, 'Water with this meal'),
    h('p', null, 'Offer sips of water from an open cup or a free-flow cup.', meal.water.length > 0 &&
      ` This meal is ${meal.water.map((why) => WATER_WHY[why]).join(' and ')}, so offer a few extra sips during and after it. Let your baby decide how much to drink.`),
    h('h3', null, 'Safe prep'),
    h('ul', { className: 'prep' }, meal.uses.map((id) =>
      h('li', { color: INGREDIENTS[id].color }, h('strong', null, INGREDIENTS[id].name), h('span', null, INGREDIENTS[id].prep)))),
  ];
}

// ---------- Meal log ----------

const triedCount = (history) => [...history.values()].filter((food) => food.eaten).length;
const triedText = (history) => `${triedCount(history)} of ${Object.keys(INGREDIENTS).length} foods tried`;
const loggedAt = (date, slot) => state.log.find((entry) => entry.date === date && entry.slot === slot.id) ?? null;
const sameFoods = (a, b) => a.length === b.length && a.every((id) => b.includes(id));
/** How this meal went. Null if the slot isn't logged, or was logged with other foods. */
function howItWent(date, slot, meal) {
  const entry = loggedAt(date, slot);
  return entry && sameFoods(entry.foods, meal.uses) ? entry.went : null;
}

/** `foods` are what was eaten, planned or not. A null `went` removes the slot's entry. */
function saveWent(date, slot, foods, went) {
  const before = foodHistory(state);
  const log = logMeal(state.log, { date, slot: slot.id, foods, went });
  // Eating a food to avoid isn't something to celebrate. The slot shows a warning instead.
  const firsts = went && went !== 'no' && !foods.some(isAvoided) ? foods.filter((id) => !before.get(id)?.eaten) : [];
  let message = `${slot.name} logged`;
  if (!went) message = `${slot.name} log removed`;
  else if (went === 'no') message = 'Logged. It may take 10 tries or more to get used to a new food.';
  else if (firsts.length) message = `First taste of ${firsts.length > 3 ? `${firsts.length} foods` : listFoods(firsts)}. ${triedText(foodHistory({ ...state, log }))}.`;
  dialog.close();
  update((s) => { s.log = log; }, message);
}

/** Runs after the link has drawn the Allergens screen, so the guide is already open on arrival. */
function openReactionGuide() {
  window.addEventListener('hashchange', () => { main.querySelector('.guide').open = true; }, { once: true });
}

function wentButtons(slot, current, onPick) {
  return h('div', { className: 'choice', role: 'group', 'aria-label': `How ${slot.name.toLowerCase()} went` }, WENT.map((went) =>
    h('button', { 'aria-pressed': String(went === current), 'data-key': `${went}-${slot.id}`, onclick: () => onPick(went) }, WENT_NAMES[went])));
}

/** Log foods that weren't planned, or change what a slot has logged. */
function openOther(date, slot) {
  const entry = loggedAt(date, slot);
  let foods = entry?.foods ?? [];
  const problem = h('p', { className: 'problem', role: 'alert' });
  openDialog(`${weekday(new Date(`${date}T12:00`)).name} ${slot.name.toLowerCase()}`,
    h('p', { className: 'note' }, 'Tick what your baby had, then tap how it went.', entry && ' This replaces what’s logged now.'),
    foodTicks(foods, 'other', (id, on) => { foods = withTick(foods, id, on); problem.textContent = ''; }),
    h('div', { className: 'log-bar' },
      problem,
      wentButtons(slot, entry?.went, (went) => {
        if (foods.length) saveWent(date, slot, foods, went);
        else problem.textContent = 'Tick at least one food.';
      }),
      entry && h('button', { className: 'link', onclick: () => saveWent(date, slot, foods, null) }, 'Remove this log')));
}

/** One tap logs the planned meal, and tapping the same answer again undoes it. `meal` is null for an empty slot. */
function logChoice(date, slot, meal) {
  const entry = loggedAt(date, slot);
  const current = meal && howItWent(date, slot, meal);
  const other = entry && !current;
  const eaten = entry && entry.went !== 'no' ? allergensIn(entry.foods) : [];
  const warn = (status, why) => {
    const ids = eaten.filter((id) => state.allergens[id].status === status);
    return ids.length > 0 && h('p', { className: 'note' }, `Contains ${listNames(ids)}, which you ${why}. `, h('a', { href: '#allergens', onclick: openReactionGuide }, 'How to spot a reaction'));
  };
  return [
    meal && wentButtons(slot, current, (went) => saveWent(date, slot, meal.uses, went === current ? null : went)),
    other && h('p', { className: 'note' }, `Logged: ${listFoods(entry.foods)} (${WENT_NAMES[entry.went].toLowerCase()}).`, meal && ' Tapping an answer above logs the planned meal instead.'),
    warn('avoid', 'marked as one to avoid'),
    warn('new', 'haven’t marked as cleared'),
    h('button', {
      className: 'link', 'data-key': `other-${slot.id}`, 'aria-label': `${other ? 'Change what was logged' : 'Ate something else'} for ${slot.name.toLowerCase()}`,
      onclick: () => openOther(date, slot),
    }, other ? 'Change what was logged' : 'Ate something else'),
  ];
}

function todayCard() {
  const today = localDay();
  const day = DAYS.find((d) => d.id === todayId());
  return h('section', { className: 'today-card', 'aria-labelledby': 'today-title' },
    h('div', { className: 'screen-head' },
      h('h2', { id: 'today-title' }, 'Today'),
      h('a', { className: 'tried-link', href: '#foods', 'data-key': 'foods' }, triedText(foodHistory(state)))),
    SLOTS.map((slot) => {
      const meal = mealById(state.plan[day.id][slot.id]);
      return h('div', { className: 'today-meal' },
        h('button', { className: 'well', 'data-key': `today-${slot.id}`, onclick: () => (meal ? openMeal(day, slot, meal) : openPicker(day, slot)) },
          meal && cube(meal.uses),
          h('span', { className: 'meal-text' },
            h('span', { className: 'slot' }, slot.name),
            h('span', { className: 'meal-name' }, meal ? meal.name : 'Add a meal'),
            meal && h('span', { className: 'tags' }, allergenTags(meal)))),
        logChoice(today, slot, meal));
    }),
    h('p', { className: 'note' }, 'Tap how each meal went, or tap again to undo. Skipped meals don’t need logging.'));
}

// ---------- Foods tried ----------

function openTriedBefore() {
  // Each tick redraws the screen behind, so put the focus back by hand on closing.
  dialog.addEventListener('close', () => main.querySelector('[data-key="tried-before"]')?.focus({ preventScroll: true }), { once: true });
  openDialog('Foods tried before',
    h('p', { className: 'note' }, 'Tick what your baby ate before you started logging meals. This doesn’t change any allergen dates.'),
    foodTicks(state.triedBefore, 'before', (id, on) => update((s) => { s.triedBefore = withTick(s.triedBefore, id, on); })));
}

const foodAllergensWith = (id, status) => foodAllergens(id).filter((a) => state.allergens[a].status === status);
const isAvoided = (id) => foodAllergensWith(id, 'avoid').length > 0;
const times = (n) => (n === 1 ? 'once' : `${n} times`);

function openFood(id) {
  const { name, prep } = INGREDIENTS[id];
  const food = foodHistory(state).get(id);
  const avoided = isAvoided(id);
  const fresh = foodAllergensWith(id, 'new');
  const meals = MEALS.filter((meal) => meal.uses.includes(id) && !allergensWith(meal, state.allergens, 'avoid').length);

  let tried = 'Not tried yet.';
  if (food?.offered) {
    const when = daysAgo(daysSince(food.last, localDay()));
    const results = WENT.filter((went) => food[went]).map((went) => `${WENT_NAMES[went].toLowerCase()} ${food[went]}`);
    tried = food.offered === 1
      ? `Offered once, ${when}. ${WENT_NAMES[food.lastWent]}.`
      : `Offered ${food.offered} times, last ${when} (${results.join(', ')}).`;
  } else if (food) tried = 'Tried before you started logging.';

  openDialog(name,
    h('p', null, tried),
    avoided && h('p', { className: 'tags' }, h('span', { className: 'tag avoid' }, `Avoid: ${listNames(foodAllergensWith(id, 'avoid'))}`)),
    !avoided && food?.lastWent === 'no' && h('p', { className: 'note' }, 'It may take 10 tries or more to get used to a new food, so offer it again another day. Never force it. Source: ',
      link('https://www.nhs.uk/best-start-in-life/baby/weaning/how-to-start-weaning-your-baby/', 'NHS how to start weaning'), '.'),
    !avoided && fresh.length > 0 && h('p', { className: 'note' }, `Contains ${listNames(fresh)}, which you haven’t marked as cleared. Try one new allergen at a time, in a very small amount, when your baby is well.`),
    h('h3', null, 'Safe prep'),
    h('p', null, prep),
    meals.length > 0 && h('h3', null, 'Add a meal with this to your week'),
    meals.length > 0 && mealButtons(meals, openAddToWeek));
}

// ---------- First tastes card ----------

const CARD_FOODS = 9;

/** Split text into lines that fit, breaking between words. Uses the font already set on `ctx`. */
function wrapText(ctx, text, width) {
  return text.split(' ').reduce((lines, word) => {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    return lines.length && ctx.measureText(longer).width <= width ? [...lines.slice(0, -1), longer] : [...lines, word];
  }, []);
}

/** Draws the card: a tray of cubes for new foods and one for favourites, whichever aren't empty. */
function drawTastesCard({ from, to, firsts, favourites }) {
  const WIDTH = 1080, EDGE = 54, COLUMN = (WIDTH - EDGE * 2) / 3, CUBE = 176, ROW = 312, PAD = 40, HEADING = 116, DATES = 70, MORE = 64, GAP = 28;
  const css = getComputedStyle(document.documentElement);
  const colour = (name) => css.getPropertyValue(name).trim();
  const more = firsts.length - CARD_FOODS;
  const sections = [
    { title: 'First tastes', foods: firsts.slice(0, CARD_FOODS), more: more > 0 && `and ${more} more` },
    { title: 'Loved most', foods: favourites },
  ].filter(({ foods }) => foods.length).map((section) => ({ ...section, tray: PAD + Math.ceil(section.foods.length / 3) * ROW + (section.more ? MORE : 0) }));
  const range = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).formatRange(new Date(`${from}T12:00`), new Date(`${to}T12:00`));

  const canvas = h('canvas', {
    className: 'taste-card', role: 'img', width: WIDTH, height: EDGE * 2 + DATES + (sections.length - 1) * GAP + sections.reduce((sum, { tray }) => sum + HEADING + tray, 0),
    'aria-label': [range, firsts.length > 0 && `First tastes: ${listFoods(firsts)}`, favourites.length > 0 && `Loved most: ${listFoods(favourites)}`].filter(Boolean).join('. '),
  });
  const ctx = canvas.getContext('2d');
  const write = (text, x, y, size, weight, fill, align) => {
    Object.assign(ctx, { font: `${weight} ${size}px ${colour('--display')}`, fillStyle: fill, textAlign: align });
    ctx.fillText(text, x, y);
  };
  const box = (x, y, width, height, radius, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  };

  ctx.fillStyle = colour('--frost');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let y = EDGE;
  sections.forEach(({ title, foods, more: rest, tray }, i) => {
    write(title, EDGE, y + 76, i ? 64 : 92, 700, colour('--ink'), 'left');
    y += HEADING;
    if (!i) {
      write(range, EDGE, y + 28, 40, 500, colour('--ink-soft'), 'left');
      y += DATES;
    }
    box(EDGE, y, WIDTH - EDGE * 2, tray, 64, colour('--tray'));
    foods.forEach((id, n) => {
      const row = Math.floor(n / 3);
      const inRow = Math.min(3, foods.length - row * 3); // a part-filled row sits in the middle
      const x = WIDTH / 2 + ((n % 3) - (inRow - 1) / 2) * COLUMN;
      const top = y + PAD + row * ROW;
      box(x - CUBE / 2, top, CUBE, CUBE, CUBE * 0.24, 'rgb(23 48 60 / 0.18)');
      box(x - CUBE / 2 + 3, top + 3, CUBE - 6, CUBE - 6, CUBE * 0.23, INGREDIENTS[id].color);
      ctx.font = `600 36px ${colour('--display')}`;
      wrapText(ctx, shortFood(id), COLUMN - 24).forEach((line, l) => write(line, x, top + CUBE + 46 + l * 40, 36, 600, colour('--ink'), 'center'));
    });
    if (rest) write(rest, WIDTH / 2, y + tray - 34, 40, 600, colour('--ink'), 'center');
    y += tray + GAP;
  });
  return canvas;
}

async function openTastesCard(recent) {
  await document.fonts.load('700 92px Gabarito').catch(() => { /* the system font will do */ });
  const canvas = drawTastesCard(recent);
  // Made before the button is there to tap, because phones only allow sharing straight after a tap.
  const image = await new Promise((done) => { canvas.toBlob(done, 'image/png'); });
  if (!image) {
    toast('The card couldn’t be made. Please try again.');
    return;
  }
  openDialog('First tastes card', canvas,
    h('p', { className: 'note' }, 'This picture stays on your phone unless you share it.'),
    h('div', { className: 'actions' }, h('button', { className: 'primary', onclick: () => saveFile(`first-tastes-${localDay()}.png`, image, 'image/png') }, 'Save or share')));
}

function recentSection() {
  const recent = recentTastes(state, localDay());
  const { firsts, favourites } = recent;
  return firsts.length + favourites.length > 0 && h('section', null,
    h('h3', null, 'Last 7 days'),
    firsts.length > 0 && h('p', null, `First tastes: ${listFoods(firsts)}.`),
    favourites.length > 0 && h('p', null, `Loved most: ${listFoods(favourites)}.`),
    h('div', { className: 'actions' }, h('button', { 'data-key': 'card', onclick: () => openTastesCard(recent) }, 'Make a card')));
}

function foodsScreen() {
  const history = foodHistory(state);
  const again = [...history].filter(([id, food]) => food.lastWent === 'no' && !isAvoided(id)).sort((a, b) => a[1].last.localeCompare(b[1].last));
  const status = (id, food) => {
    if (isAvoided(id)) return 'Avoid';
    if (!food) return 'Not tried yet';
    if (food.loved + food.some) return `Eaten ${times(food.loved + food.some)}`;
    return food.eaten ? 'Tried before' : `Offered ${times(food.offered)}`;
  };
  const foodButton = (id, area) => {
    const food = history.get(id);
    return h('li', null, h('button', {
      className: `food${food?.eaten ? ' full' : food ? ' offered' : ''}`, color: INGREDIENTS[id].color, 'data-key': `${area}-${id}`, onclick: () => openFood(id),
    }, h('i', { 'aria-hidden': 'true' }), h('span', null, shortFood(id)), h('span', { className: 'food-status' }, status(id, food))));
  };

  return [
    h('div', { className: 'screen-head' },
      h('h2', null, 'Foods tried'),
      h('p', { className: 'total' }, `${triedCount(history)} of ${Object.keys(INGREDIENTS).length}`)),
    h('p', { className: 'note' }, 'A cube fills with colour once your baby has eaten that food in a logged meal. An outline means it’s been offered but not eaten yet. There’s no rush to fill the tray.'),
    h('div', { className: 'actions' },
      h('button', { className: 'primary', 'data-key': 'tried-before', onclick: openTriedBefore }, 'Add foods tried before'),
      h('button', { onclick: () => { location.hash = '#week'; } }, 'Back to week')),
    recentSection(),
    again.length > 0 && h('section', null,
      h('h3', null, 'Worth offering again'),
      h('p', { className: 'note' }, 'Your baby wasn’t keen last time. The NHS says it may take 10 tries or more to get used to a new food.'),
      h('ul', { className: 'food-tray' }, again.map(([id]) => foodButton(id, 'again')))),
    AISLES.map((aisle) => h('section', null,
      h('h3', null, aisle),
      h('ul', { className: 'food-tray' }, Object.keys(INGREDIENTS).filter((id) => INGREDIENTS[id].aisle === aisle).map((id) => foodButton(id, 'food'))))),
  ];
}

// ---------- Week ----------

function openMeal(day, slot, meal) {
  const date = weekDate(day.id, localDay());
  openDialog(meal.name,
    date && h('h3', null, `How did ${day.name}’s ${slot.name.toLowerCase()} go?`),
    date && logChoice(date, slot, meal),
    mealDetails(meal),
    h('div', { className: 'actions' },
      h('button', { className: 'primary', onclick: () => openPicker(day, slot) }, 'Swap meal'),
      h('button', { onclick: () => setMeal(day.id, slot.id, null, `${day.name} ${slot.name.toLowerCase()} cleared`) }, 'Clear this meal')));
}

function openPicker(day, slot) {
  const current = state.plan[day.id][slot.id];
  const options = MEALS.filter((m) => m.slots.includes(slot.id) && m.id !== current && !allergensWith(m, state.allergens, 'avoid').length);
  const isFresh = (m) => allergensWith(m, state.allergens, 'new').length > 0;
  const mealList = (meals) => mealButtons(meals, (meal) => setMeal(day.id, slot.id, meal.id, `${meal.name} added to ${day.name}`));
  const known = options.filter((m) => !isFresh(m));
  const fresh = options.filter(isFresh);
  openDialog(`${day.name} ${slot.name.toLowerCase()}`,
    mealList(known),
    fresh.length > 0 && h('h3', null, 'Contains something not introduced yet'),
    fresh.length > 0 && h('p', { className: 'note' }, 'Try one new allergen at a time, in a very small amount, when your baby is well.'),
    fresh.length > 0 && mealList(fresh));
}

function waterGuide() {
  return h('details', { className: 'guide' },
    h('summary', null, 'How much water does my baby need?'),
    h('ul', null,
      h('li', null, 'Offer sips of water with every meal, from an open cup or a free-flow cup without a valve.'),
      h('li', null, 'Breast milk or formula stays the main drink until 12 months. Water shouldn’t replace a milk feed.'),
      h('li', null, 'The NHS doesn’t give an amount, so let your baby decide. The “Extra sips of water” label is this planner’s own suggestion for meals that are high in fibre, thick or dry.'),
      h('li', null, 'In hot weather, or with diarrhoea or vomiting, offer milk feeds more often and small extra sips of water. Never make formula weaker.'),
      h('li', null, 'From 6 months, UK tap water doesn’t need boiling. Anywhere the tap water isn’t safe to drink, boil it and let it cool first.'),
      h('li', null, 'No juice, squash, tea or sweetened water.'),
      h('li', null, h('strong', null, 'Fewer wet nappies, few or no tears, a sunken soft spot, or unusual drowsiness can mean dehydration. Call 111 or your GP urgently. Call 999 if your baby is hard to wake, breathing fast or struggling to breathe, or has blue, grey or blotchy skin or lips.'))),
    h('p', { className: 'links' },
      link('https://www.nhs.uk/baby/weaning-and-feeding/drinks-and-cups-for-babies-and-young-children/', 'NHS drinks and cups'),
      link('https://www.nhs.uk/conditions/dehydration/', 'NHS dehydration')));
}

function weekScreen() {
  const today = todayId();
  const planned = plannedMeals(state.plan);
  const filled = planned.length;
  const oily = planned.filter((p) => p.meal.oily).length;
  return [
    installHint(),
    todayCard(),
    h('div', { className: 'screen-head' },
      h('h2', null, 'This week'),
      h('div', { className: 'actions' },
        h('button', {
          className: 'primary', 'data-key': 'fill', disabled: filled === 21,
          onclick: () => update((s) => { s.plan = fillPlan(s.plan, allergensNow(s), localDay()); }, 'Empty slots filled'),
        }, 'Fill empty slots'),
        h('button', {
          'data-key': 'clear', disabled: filled === 0,
          onclick: () => confirm('Clear all the meals in this week?') && update((s) => { s.plan = emptyPlan(); }, 'Week cleared'),
        }, 'Clear week'))),
    h('p', { className: 'note' }, 'At 7 months, babies move gradually towards 3 meals a day. If yours isn’t there yet, just skip one. Filling uses only allergens you’ve marked as cleared.'),
    oily > MAX_OILY_FISH && h('p', { className: 'warning', role: 'status' }, `This week has ${oily} meals with salmon or sardines. The NHS limit for oily fish is ${MAX_OILY_FISH} portions a week for girls, so swap one out.`),
    waterGuide(),
    h('div', { className: 'jump', role: 'group', 'aria-label': 'Jump to a day' }, DAYS.map((day) =>
      h('button', {
        'aria-label': day.id === today ? `${day.name}, today` : day.name,
        className: day.id === today ? 'today' : '',
        onclick: () => smoothScroll($(`day-${day.id}`)),
      }, day.name.slice(0, 3)))),
    h('div', { className: 'tray' }, DAYS.map((day) =>
      h('section', { className: `day${day.id === today ? ' today' : ''}`, id: `day-${day.id}`, 'aria-labelledby': `name-${day.id}` },
        h('h3', { id: `name-${day.id}` }, day.name, day.id === today && h('span', null, 'Today')),
        SLOTS.map((slot) => {
          const meal = mealById(state.plan[day.id][slot.id]);
          const key = `${day.id}-${slot.id}`;
          if (!meal) {
            return h('button', { className: 'well empty', 'data-key': key, onclick: () => openPicker(day, slot) },
              h('span', { className: 'slot' }, slot.name), h('span', { className: 'meal-name' }, 'Add a meal'));
          }
          const date = weekDate(day.id, localDay());
          const went = date && howItWent(date, slot, meal);
          const how = went ? WENT_NAMES[went].toLowerCase() : date && loggedAt(date, slot) && 'something else logged';
          return h('button', { className: 'well', 'data-key': key, onclick: () => openMeal(day, slot, meal) },
            cube(meal.uses),
            h('span', { className: 'meal-text' }, h('span', { className: 'slot' }, how ? `${slot.name}: ${how}` : slot.name), h('span', { className: 'meal-name' }, meal.name), mealTags(meal)));
        })))),
  ];
}

function installHint() {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let closed = false;
  try { closed = localStorage.getItem(HINT) === '1'; } catch { /* show it */ }
  if (installed || closed || !matchMedia('(pointer: coarse)').matches) return null;
  return h('aside', { className: 'hint' },
    h('p', null, h('strong', null, 'Add this to your home screen before you start.'), ' The installed app can keep its own separate data, and works offline.'),
    h('p', null, 'iPhone: in Safari, tap Share, then Add to Home Screen. Android: in Chrome, open the menu, then Add to Home screen.'),
    h('button', { onclick: () => { try { localStorage.setItem(HINT, '1'); } catch { /* nothing to save to */ } render(); } }, 'Hide this'));
}

// ---------- Fridge ----------

function openAddToWeek(meal) {
  const slots = SLOTS.filter((slot) => meal.slots.includes(slot.id));
  openDialog(`Add to week: ${meal.name}`,
    h('p', { className: 'note' }, 'Pick a slot. Choosing one that’s already filled replaces its meal.'),
    h('div', { className: 'slot-list' }, DAYS.map((day) => slots.map((slot) => {
      const current = mealById(state.plan[day.id][slot.id]);
      return h('button', { onclick: () => setMeal(day.id, slot.id, meal.id, `${meal.name} added to ${day.name}`) },
        h('strong', null, `${day.name} ${slot.name.toLowerCase()}`), h('span', null, current ? `Replaces ${current.name}` : 'Empty'));
    }))));
}

function fridgeScreen() {
  const suggestions = suggestMeals(state.fridge, state.allergens);
  const groups = [
    ['Ready to make', suggestions.filter((s) => s.missing.length === 0)],
    ['Missing one or two things', suggestions.filter((s) => s.missing.length > 0)],
  ].filter(([, items]) => items.length);

  return [
    h('div', { className: 'screen-head' },
      h('h2', null, 'What’s in my fridge'),
      h('div', { className: 'actions' }, h('button', {
        'data-key': 'untick', disabled: !state.fridge.length,
        onclick: () => update((s) => { s.fridge = []; }, 'Everything unticked'),
      }, 'Untick all'))),
    state.fridge.length > 0 && h('div', { className: 'jump' },
      h('button', { className: 'today', 'data-key': 'ideas', onclick: () => smoothScroll($('ideas')) },
        suggestions.length ? `See ${suggestions.length} meal ${suggestions.length === 1 ? 'idea' : 'ideas'} and safe shapes` : 'See safe shapes')),
    h('div', { className: 'split' },
      h('div', null, foodTicks(state.fridge, 'have', (id, on) => update((s) => { s.fridge = withTick(s.fridge, id, on); }))),
      h('div', { id: 'ideas' },
        state.fridge.length > 0 && h('section', null,
          h('h3', null, 'Safe shape for what you’ve ticked'),
          h('ul', { className: 'prep' }, state.fridge.map((id) =>
            h('li', { color: INGREDIENTS[id].color }, h('strong', null, INGREDIENTS[id].name), h('span', null, INGREDIENTS[id].prep))))),
        groups.map(([title, items]) => h('section', null,
          h('h3', null, title),
          h('ul', { className: 'meal-list' }, items.map(({ meal, missing }) => h('li', { className: 'suggestion' },
            cube(meal.uses),
            h('div', { className: 'meal-text' },
              h('span', { className: 'meal-name' }, meal.name),
              missing.length > 0 && h('span', { className: 'missing' }, `You need: ${missing.map((id) => INGREDIENTS[id].name).join('; ')}`),
              mealTags(meal),
              h('div', { className: 'actions' },
                h('button', { className: 'primary', 'data-key': `add-${meal.id}`, 'aria-label': `Add ${meal.name} to week`, onclick: () => openAddToWeek(meal) }, 'Add to week'),
                h('button', { 'data-key': `how-${meal.id}`, 'aria-label': `How to make ${meal.name}`, onclick: () => openDialog(meal.name, mealDetails(meal)) }, 'How to make it')))))))),
        !groups.length && h('p', { className: 'empty-note' }, state.fridge.length
          ? 'No meals within two ingredients yet. Tick a few more things.'
          : 'Tick what you have to see meals you can make and how to cut each food safely.'))),
  ];
}

// ---------- Allergens ----------

function allergenCard({ id, name, note }) {
  const today = localDay();
  const entry = allergensNow(state)[id];
  const status = allergenStatus(entry, today);
  const eaten = datesEaten(state.log, id);
  const planned = plannedMeals(state.plan).filter((p) => p.meal.allergens.includes(id));
  const setStatus = (value, label) => update((s) => { s.allergens[id].status = value; }, `${name}: ${label.toLowerCase()}`);
  const meals = MEALS.filter((m) => m.allergens.includes(id));

  let message = null;
  if (status.kind === 'due') message = status.days === null ? 'Add the date you last gave it' : `Due a repeat. Last given ${daysAgo(status.days)}`;
  if (status.kind === 'ok') message = `Last given ${daysAgo(status.days)}. Due again in ${REPEAT_DAYS - status.days} ${REPEAT_DAYS - status.days === 1 ? 'day' : 'days'}`;

  if (status.kind === 'new' && eaten.length) message = `Eaten ${times(eaten.length)}, last ${daysAgo(daysSince(eaten.at(-1), today))}. Mark it as cleared once you’re sure there was no reaction.`;

  return h('li', { className: `allergen ${status.kind}` },
    h('h4', null, name),
    message && h('p', { className: 'due-text' }, message),
    note && h('p', { className: 'note' }, note),
    entry.status === 'cleared' && h('div', { className: 'given' },
      h('button', {
        className: 'primary', 'data-key': `given-${id}`, 'aria-label': `${name} given today`,
        onclick: () => update((s) => { s.allergens[id].lastGiven = today; }, `${name} given today`),
      }, 'Given today'),
      h('label', null, 'Last given ', h('input', {
        type: 'date', max: today, value: entry.lastGiven ?? '', 'data-key': `date-${id}`,
        onchange: (e) => {
          const { value } = e.target;
          if (isDay(value) && value <= today) {
            const logged = eaten.at(-1) > value && `Your meal log shows ${lowerFirst(name)} on ${niceDate(eaten.at(-1))}, so that date is used.`;
            update((s) => { s.allergens[id].lastGiven = value; }, logged);
          } else if (value) { toast('Pick today or an earlier date.'); render(); }
        },
      }))),
    entry.status !== 'new' && h('p', { className: 'note' }, planned.length
      ? `In this week’s plan: ${planned.map((p) => `${p.day.name} ${p.slot.name.toLowerCase()}`).join(', ')}.`
      : 'Not in this week’s plan.'),
    h('div', { className: 'choice', role: 'radiogroup', 'aria-label': `${name} status` },
      [['new', 'Not introduced'], ['cleared', 'Cleared'], ['avoid', 'Avoid']].map(([value, label]) =>
        h('label', null, h('input', {
          type: 'radio', name: `status-${id}`, checked: entry.status === value, 'data-key': `${value}-${id}`,
          onchange: () => setStatus(value, label),
        }), h('span', null, label)))),
    entry.status !== 'avoid' && h('details', { className: 'meals-with' },
      h('summary', null, `${mealCount(meals.length)} with ${listNames([id])}`),
      h('ul', null, meals.map((meal) => {
        const others = meal.allergens.filter((a) => a !== id);
        return h('li', null, h('button', { className: 'link', onclick: () => openAddToWeek(meal) }, meal.name), others.length > 0 && ` (also ${listNames(others)})`);
      }))));
}

function allergensScreen() {
  const today = localDay();
  const current = allergensNow(state);
  const byKind = (kind) => ALLERGENS.filter((a) => allergenStatus(current[a.id], today).kind === kind);
  const sections = [['Due a repeat', 'due'], ['Cleared', 'ok'], ['Not introduced yet', 'new'], ['Avoid', 'avoid']];
  return [
    h('div', { className: 'screen-head' }, h('h2', null, 'Allergen maintenance')),
    h('p', { className: 'note' }, 'Mark an allergen as cleared once your baby has eaten it without a reaction. The NHS says to keep offering it as part of the usual diet. UK allergy specialists (BSACI and the British Dietetic Association) suggest at least once a week, which is what this tracks. Meals you log on the Week screen update these dates for you.'),
    h('details', { className: 'guide' },
      h('summary', null, 'Trying a new food, and spotting a reaction'),
      h('ul', null,
        h('li', null, h('strong', null, 'If your baby has eczema or already has a food allergy, talk to your GP or health visitor before giving egg or peanut.')),
        h('li', null, 'Pick a day when your baby is well. Try one new food at a time, never two on the same day. Start with a very small amount and build up over a few days.'),
        h('li', null, 'Lentils, chickpeas, peas and other dals aren’t tracked here, but some babies react to them. Try each new one on its own too.'),
        h('li', null, 'Most quick reactions start within 30 minutes: swollen lips, face or eyes, raised itchy bumps, tummy pain or vomiting. Stop the food and call 111 for advice.'),
        h('li', null, 'Redness can be harder to see on brown skin, so look for swelling and feel for raised bumps. Check lips, tongue, palms and soles for a blue, grey or pale colour.'),
        h('li', null, h('strong', null, 'Call 999 for a swollen tongue, a hoarse cry, a persistent cough, noisy or difficult breathing, or a baby who is pale, floppy or won’t wake.'))),
      h('p', { className: 'links' }, h('a', { href: 'https://www.bsaci.org/resources/resources/early-feeding-guidelines/', target: '_blank', rel: 'noopener' }, 'BSACI early feeding guidance'))),
    sections.map(([title, kind]) => {
      const items = byKind(kind);
      return items.length > 0 && h('section', null,
        h('h3', null, title),
        kind === 'new' && h('p', { className: 'note' }, 'Offer one at a time, in a very small amount. Meals containing these stay labelled and aren’t used to fill your week.'),
        h('ul', { className: 'allergens' }, items.map(allergenCard)));
    }),
  ];
}

// ---------- Freezer ----------

function batchColor(name) {
  const lower = name.toLowerCase();
  const match = Object.values(INGREDIENTS)
    .flatMap((item) => item.name.toLowerCase().split(/[,(]/)[0].split(' or ').map((part) => ({
      color: item.color,
      at: lower.indexOf(part.replace(/^(red|frozen|firm|white|plain full-fat|plain unsalted|split) /, '').trim().replace(/( mince| thighs|s)$/, '')),
    })))
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at)[0];
  return match?.color ?? '#7F8FC4';
}

function freezerScreen() {
  const today = localDay();
  const batches = [...state.stash].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const total = batches.reduce((sum, b) => sum + b.count, 0);
  const problem = h('p', { className: 'problem', role: 'alert', id: 'batch-problem' });
  const name = h('input', { type: 'text', id: 'batch-name', maxLength: 60, list: 'batch-ideas', autocomplete: 'off', placeholder: 'Carrot and lentil', 'aria-describedby': 'batch-problem' });
  const count = h('input', { type: 'number', id: 'batch-count', min: '1', max: '999', inputMode: 'numeric', value: '8' });
  const date = h('input', { type: 'date', id: 'batch-date', max: today, value: today });

  const add = (event) => {
    event.preventDefault();
    const batch = { name: name.value.trim(), count: Number(count.value), date: date.value };
    const reason = batchProblem(batch) ?? (batch.count < 1 ? 'Enter at least 1 cube.' : null) ?? (batch.date > today ? 'Pick today or an earlier date.' : null);
    problem.textContent = reason ?? '';
    if (reason) return;
    update((s) => { s.stash.push({ id: Math.max(0, ...s.stash.map((b) => b.id)) + 1, ...batch }); }, `${batch.name} added`);
  };

  const change = (id, by) => update((s) => {
    const batch = s.stash.find((b) => b.id === id);
    batch.count = Math.min(999, Math.max(0, batch.count + by));
  });
  const remove = (batch) => {
    if (batch.count > 0 && !confirm(`Remove ${batch.name}? It still has ${batch.count} left.`)) return;
    update((s) => { s.stash = s.stash.filter((b) => b.id !== batch.id); }, `${batch.name} removed`);
  };

  return [
    h('div', { className: 'screen-head' }, h('h2', null, 'Freezer stash'), h('p', { className: 'total' }, `${total} ${total === 1 ? 'cube' : 'cubes'}`)),
    h('form', { className: 'add-batch', onsubmit: add, noValidate: true },
      h('div', { className: 'field wide' }, h('label', { htmlFor: 'batch-name' }, 'What did you make?'), name),
      h('datalist', { id: 'batch-ideas' }, MEALS.filter((m) => m.method.includes('Freezes well')).map((m) => h('option', { value: m.name }))),
      h('div', { className: 'field' }, h('label', { htmlFor: 'batch-count' }, 'Cubes'), count),
      h('div', { className: 'field' }, h('label', { htmlFor: 'batch-date' }, 'Made on'), date),
      h('button', { type: 'submit', className: 'primary', 'data-key': 'add-batch' }, 'Add batch'),
      problem),
    batches.length === 0 && h('p', { className: 'empty-note' }, 'No cubes yet. Add your first batch above.'),
    h('ul', { className: 'batches' }, batches.map((batch) => {
      const shown = Math.min(batch.count, 24);
      const cells = Math.max(8, Math.ceil(shown / 8) * 8);
      return h('li', { className: 'batch', color: batchColor(batch.name) },
        h('div', { className: 'batch-text' },
          h('h3', null, batch.name),
          h('p', null, `Made ${niceDate(batch.date)}, ${daysAgo(daysSince(batch.date, today))}`)),
        h('div', { className: 'cube-tray', 'aria-hidden': 'true' }, Array.from({ length: cells }, (_, i) => h('i', { className: i < shown ? 'full' : '' }))),
        h('div', { className: 'counter' },
          h('button', { 'data-key': `minus-${batch.id}`, 'aria-label': `Use one cube of ${batch.name}`, disabled: batch.count === 0, onclick: () => change(batch.id, -1) }, '−'),
          h('output', { 'aria-label': `${batch.count} cubes of ${batch.name}` }, String(batch.count)),
          h('button', { 'data-key': `plus-${batch.id}`, 'aria-label': `Add one cube of ${batch.name}`, disabled: batch.count === 999, onclick: () => change(batch.id, 1) }, '+'),
          h('button', { className: 'link', 'aria-label': `Remove ${batch.name}`, onclick: () => remove(batch) }, 'Remove')));
    })),
    h('section', { className: 'rules' },
      h('h3', null, 'Freezing and reheating'),
      h('ul', null,
        h('li', null, 'Cool food within 1 to 2 hours, then freeze it. Cool rice within 1 hour.'),
        h('li', null, 'Defrost in the fridge or on the microwave’s defrost setting, never at room temperature. Use within 24 hours.'),
        h('li', null, 'Reheat once only, until steaming hot. Stir, let it cool and check the temperature.'),
        h('li', null, 'Throw away anything left in the bowl.'),
        h('li', null, 'Oldest batches are listed first. The NHS weaning pages don’t give a freezer time limit, so check your freezer’s guidance.')),
      h('p', { className: 'links' }, h('a', { href: 'https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/storing-and-reheating-food/', target: '_blank', rel: 'noopener' }, 'NHS storing and reheating baby food'))),
  ];
}

// ---------- Shopping ----------

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = h('textarea', { value: text, className: 'offscreen' });
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
}

/** Phones get the share sheet where it accepts the file; everything else downloads. */
async function saveFile(filename, content, type) {
  const file = new File([content], filename, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const link = h('a', { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(URL.revokeObjectURL, 10000, url);
}

function shoppingScreen() {
  const groups = shoppingList(state.plan, state.fridge);
  const markdown = shoppingMarkdown(groups);
  const planned = plannedMeals(state.plan).length;
  return [
    h('div', { className: 'screen-head' },
      h('h2', null, 'Shopping list'),
      groups.length > 0 && h('div', { className: 'actions' },
        h('button', { className: 'primary', 'data-key': 'copy', onclick: async () => toast(await copyText(markdown) ? 'Shopping list copied' : 'Copying was blocked. Use Save as file instead.') }, 'Copy list'),
        h('button', { 'data-key': 'save-list', onclick: () => saveFile(`shopping-list-${localDay()}.md`, markdown, 'text/markdown') }, 'Save as file'))),
    h('p', { className: 'note' }, 'Everything this week’s meals need, minus what’s ticked in Fridge. Copies as a markdown checklist.'),
    groups.length === 0 && h('p', { className: 'empty-note' }, planned ? 'You have everything for this week’s meals.' : 'Your week is empty. Add some meals in Week and the list appears here.'),
    h('div', { className: 'shop' }, groups.map(({ aisle, items }) => h('section', null,
      h('h3', null, aisle),
      h('ul', null, items.map((item) => h('li', { color: INGREDIENTS[item.id].color }, h('span', null, item.name), h('span', { className: 'count' }, mealCount(item.meals)))))))),
  ];
}

// ---------- Backup ----------

function openBackup() {
  const problem = h('p', { className: 'problem', role: 'alert' });
  const input = h('input', {
    type: 'file', accept: 'application/json,.json', id: 'restore-file',
    onchange: async () => {
      const [file] = input.files;
      if (!file) return;
      problem.textContent = '';
      try {
        let raw;
        try { raw = JSON.parse(await file.text()); } catch { /* parseState reports it */ }
        const restored = parseState(raw);
        if (confirm('Replace everything in this planner with the backup?')) {
          dialog.close();
          update(() => { state = restored; }, 'Backup restored');
        }
      } catch (error) {
        problem.textContent = `${error.message} Nothing was changed.`;
      }
      input.value = '';
    },
  });
  openDialog('Backup',
    h('p', null, 'Everything you enter stays on this device only. Save a backup now and then, and before you change phones.'),
    h('div', { className: 'actions' }, h('button', { className: 'primary', onclick: () => saveFile(`meal-planner-backup-${localDay()}.json`, JSON.stringify(state, null, 2), 'application/json') }, 'Save a backup')),
    h('div', { className: 'field' }, h('label', { htmlFor: 'restore-file' }, 'Restore from a backup file'), input),
    problem);
}

// ---------- Rendering and startup ----------

// Foods has no tab: it opens from the Today card.
const SCREENS = { week: weekScreen, foods: foodsScreen, fridge: fridgeScreen, allergens: allergensScreen, freezer: freezerScreen, shopping: shoppingScreen };
const screenId = () => (Object.hasOwn(SCREENS, location.hash.slice(1)) ? location.hash.slice(1) : 'week');

function render() {
  const focused = document.activeElement?.dataset?.key;
  const screen = screenId();
  main.className = screen;
  main.replaceChildren(...SCREENS[screen]().flat(Infinity).filter(Boolean));
  if (focused) main.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });

  const due = Object.values(allergensNow(state)).filter((entry) => allergenStatus(entry, localDay()).kind === 'due').length;
  for (const tab of document.querySelectorAll('.tabs a')) {
    const id = tab.hash.slice(1);
    if (id === screen) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
    if (id === 'allergens') tab.replaceChildren('Allergens', ...(due ? [h('b', { 'aria-label': `, ${due} due` }, String(due))] : []));
  }
}

window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close();
  render();
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
});
// The installed app can stay open overnight, so refresh "today" and due dates on return.
let renderedDay = localDay();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && localDay() !== renderedDay) {
    renderedDay = localDay();
    render();
  }
});
// Keep a second open tab in step instead of letting it overwrite newer data.
window.addEventListener('storage', (event) => {
  if (event.key !== STORE || !event.newValue) return;
  try { state = parseState(JSON.parse(event.newValue)); render(); } catch { /* keep what we have */ }
});
$('open-backup').addEventListener('click', openBackup);
$('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

render();
navigator.storage?.persist?.().catch(() => {});
navigator.serviceWorker?.register('sw.js').catch(() => {});
