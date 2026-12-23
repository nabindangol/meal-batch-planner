// Food data. Allergens, iron-rich tags, extra-water flags and colours live on
// ingredients only; a meal's are derived from what goes into it (see logic.js).

export const DAYS = [
  { id: 'mon', name: 'Monday' },
  { id: 'tue', name: 'Tuesday' },
  { id: 'wed', name: 'Wednesday' },
  { id: 'thu', name: 'Thursday' },
  { id: 'fri', name: 'Friday' },
  { id: 'sat', name: 'Saturday' },
  { id: 'sun', name: 'Sunday' },
];

export const SLOTS = [
  { id: 'breakfast', name: 'Breakfast' },
  { id: 'lunch', name: 'Lunch' },
  { id: 'dinner', name: 'Dinner' },
];

// `note` says where the allergen turns up, including in Nepali cooking.
// `addedLater` marks allergens that data saved by older versions won't have.
export const ALLERGENS = [
  { id: 'milk', name: 'Cows’ milk', note: 'Also in ghee, dahi and paneer. Buffalo milk is very similar, so it isn’t a safe swap for a baby who reacts to cows’ milk. In that case, ask your GP before giving buffalo meat too.' },
  { id: 'egg', name: 'Egg', note: 'Once cleared, aim for at least 1 egg over the week.' },
  { id: 'gluten', name: 'Gluten', note: 'In wheat roti, momo wrappers, semolina (suji), oats and most lito mixes.' },
  { id: 'peanut', name: 'Peanut', note: 'Once cleared, aim for about 2 level teaspoons of smooth peanut butter over the week. “Badam” usually means peanut in Nepali but almond in Hindi, so check which one a recipe means. Fenugreek (methi) is a related plant, and a few people with peanut allergy react to it.' },
  { id: 'treenut', name: 'Tree nuts', note: 'Cashew (kaju), almond, walnut (okhar) and pistachio, often ground into curries and sweets.' },
  { id: 'sesame', name: 'Sesame', note: 'Til, tahini and til achar.' },
  { id: 'soya', name: 'Soya', note: 'Tofu, soya beans (bhatmas) and most lito mixes.' },
  { id: 'fish', name: 'Fish' },
  { id: 'shellfish', name: 'Shellfish' },
  { id: 'mustard', name: 'Mustard', addedLater: true, note: 'Tori: mustard seeds, achar and mustard oil. Cooking doesn’t remove the allergen. Only introduce it if your family cooks with it. Never use mustard oil labelled “external use only” in food.' },
];

// What each nutrient is good for. `does` paraphrases the NHS vitamins, minerals and
// fibre pages, except vitamin C (immunity), iodine (growth) and iron (brain), which
// use claims approved for Great Britain. Iron has its own "Iron-rich" tag.
export const NUTRIENTS = {
  iron: { name: 'Iron', does: 'helps make red blood cells, which carry oxygen around the body, and supports children’s normal brain development' },
  vitA: { name: 'Vitamin A', goodFor: 'eyes', does: 'helps vision in dim light and keeps skin healthy' },
  calcium: { name: 'Calcium', goodFor: 'bones', does: 'helps build bones and keep teeth healthy' },
  vitD: { name: 'Vitamin D', goodFor: 'bones', does: 'helps keep bones, teeth and muscles healthy' },
  vitC: { name: 'Vitamin C', goodFor: 'immunity', does: 'helps the immune system work normally' },
  fibre: { name: 'Fibre', goodFor: 'digestion', does: 'helps digestion and helps prevent constipation' },
  iodine: { name: 'Iodine', goodFor: 'growth', does: 'supports children’s normal growth' },
};

export const RECIPE_SOURCES = {
  fsn: { name: 'First Steps Nutrition Trust, “Eating well: 6 months to 2 years, for South Asian children”', href: 'https://www.firststepsnutrition.org/south-asian-children' },
  nhs: { name: 'NHS Best Start in Life recipes', href: 'https://www.nhs.uk/best-start-in-life/baby/recipes-and-meal-ideas/' },
};

export const AISLES = ['Fruit and veg', 'Meat and fish', 'Chilled and eggs', 'Cupboard', 'Frozen'];

const VEG = AISLES[0], MEAT = AISLES[1], CHILLED = AISLES[2], CUPBOARD = AISLES[3], FROZEN = AISLES[4];

// `gives` lists a nutrient only when the NHS or British Nutrition Foundation names that
// food as a source (millet: a 2021 research review). No source means no entry. Left out on
// purpose: calcium for spinach (the NHS says it is poorly absorbed) and for sardines (the
// calcium is in the bones, which we remove), and foods used by the pinch or spoonful.
export const INGREDIENTS = {
  apple: { name: 'Apple', aisle: VEG, color: '#D9C27A', prep: 'Peel, core and steam until soft. Mash, or give soft slices. Never raw and hard.' },
  avocado: { name: 'Avocado', aisle: VEG, color: '#A9BF5B', prep: 'Ripe. Fork-mash, or cut into finger-length spears.' },
  banana: { name: 'Banana', aisle: VEG, color: '#F2DC8C', prep: 'Ripe. Fork-mash, or cut into finger-length spears.' },
  blueberries: { name: 'Blueberries', aisle: VEG, color: '#57538F', prep: 'Cut into quarters, or squash and mash. Never whole.' },
  broccoli: { name: 'Broccoli', aisle: VEG, color: '#5E8F3E', gives: ['vitC'], prep: 'Steam florets until they squash easily. Leave some stalk as a handle.' },
  butternut: { name: 'Pumpkin or butternut squash', aisle: VEG, color: '#EFA13A', gives: ['vitA'], prep: 'Peel, steam or roast until soft. Mash, or cut into finger-length strips.' },
  carrot: { name: 'Carrot', aisle: VEG, color: '#EC7A28', gives: ['vitA'], prep: 'Steam until soft, then cut into finger-length strips or mash. Never raw and hard.' },
  cauliflower: { name: 'Cauliflower', aisle: VEG, color: '#EDE7CF', prep: 'Steam florets until they squash easily, or mash.' },
  courgette: { name: 'Courgette', aisle: VEG, color: '#A7C46A', prep: 'Steam until soft. Finger-length strips, or mash.' },
  grapes: { name: 'Grapes', aisle: VEG, color: '#8E5A86', prep: 'Cut lengthways into quarters and remove any pips. Never whole or halved.' },
  greenBeans: { name: 'Green beans', aisle: VEG, color: '#6FA044', prep: 'Trim and steam until very soft. Give at full length to hold, or mash.' },
  mango: { name: 'Mango', aisle: VEG, color: '#F6B32F', gives: ['vitA'], prep: 'Ripe, peeled, stone removed. Mash, or cut into long soft strips.' },
  parsnip: { name: 'Parsnip', aisle: VEG, color: '#E8D9A8', prep: 'Peel, remove any woody core, steam until soft. Finger-length strips, or mash.' },
  pear: { name: 'Pear', aisle: VEG, color: '#D5D487', prep: 'Peel and core. Mash if very ripe; otherwise steam slices until soft.' },
  potato: { name: 'Potato', aisle: VEG, color: '#EBD79C', gives: ['vitC'], prep: 'Peel, boil until soft and mash.' },
  redPepper: { name: 'Red pepper', aisle: VEG, color: '#CF3B2B', gives: ['vitA', 'vitC'], prep: 'Roast until soft, peel off the skin, cut into wide soft strips.' },
  spinach: { name: 'Spinach', aisle: VEG, color: '#3F7237', gives: ['vitA'], prep: 'Wilt, squeeze out the water and chop very finely.' },
  strawberries: { name: 'Strawberries', aisle: VEG, color: '#DB4450', gives: ['vitC'], prep: 'Ripe. Cut into quarters, or mash.' },
  sweetPotato: { name: 'Sweet potato', aisle: VEG, color: '#E8862E', gives: ['vitA'], prep: 'Bake or steam until soft. Mash, or cut into finger-length wedges.' },
  tomatoes: { name: 'Cherry tomatoes', aisle: VEG, color: '#D8432F', gives: ['vitC'], prep: 'Cut into quarters, or cook down and mash. Never whole or halved.' },

  chicken: { name: 'Chicken thighs', aisle: MEAT, color: '#D9B48A', iron: true, prep: 'Cook right through. Remove bone, skin and gristle, then shred finely or cut into soft strips.' },
  buffalo: { name: 'Buffalo mince', aisle: MEAT, color: '#7D4335', iron: true, prep: 'Cook right through until no pink is left. Stir into mash, or shape into soft fingers.' },
  cod: { name: 'Cod', aisle: MEAT, color: '#EDE9DF', allergen: 'fish', gives: ['iodine'], prep: 'Cook until it flakes. Feel for bones with your fingers, then flake finely.' },
  prawns: { name: 'Prawns', aisle: MEAT, color: '#F19A7E', allergen: 'shellfish', gives: ['iodine'], prep: 'Cook right through until pink and firm. Mince very finely. Never whole.' },
  salmon: { name: 'Salmon', aisle: MEAT, color: '#F2875F', allergen: 'fish', oily: true, gives: ['vitA', 'vitD'], prep: 'Cook until it flakes. Feel for bones with your fingers, then flake finely.' },

  cheddar: { name: 'Mild cheddar (pasteurised)', aisle: CHILLED, color: '#F4BE4A', allergen: 'milk', gives: ['vitA', 'calcium', 'iodine'], prep: 'Grate finely. Use a little, because cheese is naturally salty.' },
  egg: { name: 'Eggs (British Lion)', aisle: CHILLED, color: '#F8CF55', allergen: 'egg', iron: true, gives: ['vitA', 'vitD', 'iodine'], prep: 'Cook and cut into soft strips, or mash. Eggs without the red lion stamp need a solid white and yolk.' },
  milk: { name: 'Whole milk (pasteurised)', aisle: CHILLED, color: '#F4F3EC', allergen: 'milk', gives: ['vitA', 'calcium', 'iodine'], prep: 'In cooking only. Not as a drink before 12 months.' },
  paneer: { name: 'Plain unsalted paneer (pasteurised)', aisle: CHILLED, color: '#F1EBD8', allergen: 'milk', gives: ['vitA', 'calcium', 'iodine'], prep: 'Check the label for salt. Crumble finely into food, or warm through and cut into soft strips.' },
  tofu: { name: 'Firm tofu (calcium-set)', aisle: CHILLED, color: '#EFE6CE', allergen: 'soya', gives: ['calcium'], prep: 'Look for calcium sulphate on the label. Warm through. Finger-length strips, or mash.' },
  yoghurt: { name: 'Plain full-fat yoghurt (dahi)', aisle: CHILLED, color: '#F6F3EA', allergen: 'milk', gives: ['vitA', 'calcium', 'iodine'], prep: 'Plain and pasteurised. Stir fruit in to flavour it.' },

  almonds: { name: 'Ground almonds', aisle: CUPBOARD, color: '#E2C79B', allergen: 'treenut', water: 'dry', prep: 'Finely ground only. Stir well into wet food.' },
  babyRice: { name: 'Iron-fortified baby rice (plain)', aisle: CUPBOARD, color: '#F3EFE2', iron: true, prep: 'Check the label says it has added iron, because not all do, and check it for milk. Mix with your baby’s usual milk or water.' },
  blackBeans: { name: 'Black beans, tinned in water', aisle: CUPBOARD, color: '#4A3B44', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Drain, rinse and mash so none are left whole.' },
  bread: { name: 'Wholemeal bread', aisle: CUPBOARD, color: '#B98850', allergen: 'gluten', water: 'dry', gives: ['fibre'], prep: 'Toast lightly and cut into narrow strips. Pick a lower-salt loaf and check the label for milk, soya and sesame.' },
  butterBeans: { name: 'Butter beans, tinned in water', aisle: CUPBOARD, color: '#EADFC0', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Drain, rinse, slip off tough skins and mash.' },
  chickpeas: { name: 'Chickpeas, tinned in water', aisle: CUPBOARD, color: '#DDB972', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Drain, rinse and mash so none are left whole.' },
  couscous: { name: 'Couscous', aisle: CUPBOARD, color: '#EBCB80', allergen: 'gluten', prep: 'Soak in hot water until soft. Mix into something wet so it holds together.' },
  chickpeaFlour: { name: 'Roasted chickpea flour (sattu)', aisle: CUPBOARD, color: '#D9B25F', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Whisk into cold water first so there are no lumps, then simmer until thick and cooked through.' },
  lentils: { name: 'Red lentils', aisle: CUPBOARD, color: '#E58A4A', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Rinse and simmer until they collapse.' },
  litoMix: { name: 'Lito mix with soya, maize and wheat (unsweetened)', aisle: CUPBOARD, color: '#C9A56B', allergen: ['soya', 'gluten'], iron: true, water: 'fibre', prep: 'Check the label or ask who made it, because recipes vary and some include nuts. Whisk into cold water, then simmer until smooth and thick.' },
  millet: { name: 'Finger millet flour (kodo)', aisle: CUPBOARD, color: '#8F6A58', water: 'fibre', gives: ['calcium'], prep: 'Whisk into cold water, then simmer until smooth and thick. Check the label for wheat.' },
  mungDal: { name: 'Split mung dal (moong)', aisle: CUPBOARD, color: '#E9CB5D', iron: true, water: 'fibre', gives: ['fibre'], prep: 'Rinse and simmer until it collapses.' },
  mustard: { name: 'Ground mustard seed (plain)', aisle: CUPBOARD, color: '#C79A2B', allergen: 'mustard', prep: 'A small pinch, cooked into food. Not mustard from a jar, which has other things added. Check the label for wheat.' },
  oats: { name: 'Porridge oats', aisle: CUPBOARD, color: '#DCC8A0', allergen: 'gluten', water: 'fibre', gives: ['fibre'], prep: 'Cook until soft and thick with your baby’s usual milk or water.' },
  pasta: { name: 'Pasta twists', aisle: CUPBOARD, color: '#EFCF87', allergen: 'gluten', prep: 'Cook until very soft, then chop or mash.' },
  peanutButter: { name: 'Smooth peanut butter (nothing added)', aisle: CUPBOARD, color: '#B87A3D', allergen: 'peanut', water: 'dry', prep: 'Smooth only. Stir a little into warm, wet food until thin. Never give it by itself.' },
  quinoa: { name: 'Quinoa', aisle: CUPBOARD, color: '#E3D3AE', prep: 'Rinse well and simmer until very soft.' },
  rice: { name: 'White rice', aisle: CUPBOARD, color: '#F2EFE4', prep: 'Cook until very soft. Cool leftovers within 1 hour, use within 24 hours, reheat once only.' },
  sardines: { name: 'Sardines, tinned in water', aisle: CUPBOARD, color: '#8FA0A6', allergen: 'fish', oily: true, iron: true, gives: ['vitA', 'vitD', 'iodine'], prep: 'Drain, remove the bones and mash.' },
  semolina: { name: 'Semolina (suji)', aisle: CUPBOARD, color: '#EFDDA6', allergen: 'gluten', prep: 'Simmer, stirring, until thick, smooth and soft.' },
  tahini: { name: 'Tahini (sesame paste)', aisle: CUPBOARD, color: '#CDAE78', allergen: 'sesame', water: 'dry', prep: 'Stir a little into wet food until thin. Never give it by itself.' },

  peas: { name: 'Frozen peas', aisle: FROZEN, color: '#7DB042', prep: 'Cook until soft, then squash or mash. Never whole.' },
};

const breakfast = ['breakfast'];
const main = ['lunch', 'dinner'];

// texture: 'mash' | 'finger' | 'both'
export const RAW_MEALS = [
  // Breakfasts with none of the tracked allergens
  { id: 'rice-pear', name: 'Baby rice with mashed pear', slots: breakfast, texture: 'mash', uses: ['babyRice', 'pear'], method: 'Make the baby rice thick, then fold in the mashed pear.' },
  { id: 'rice-banana-blueberry', name: 'Baby rice with banana and blueberry', slots: breakfast, texture: 'mash', uses: ['babyRice', 'banana', 'blueberries'], method: 'Mash the banana with squashed blueberries and stir through the baby rice.' },
  { id: 'rice-apple-strawberry', name: 'Apple and strawberry baby rice', slots: breakfast, texture: 'mash', uses: ['babyRice', 'apple', 'strawberries'], method: 'Mash the steamed apple and strawberries together, then stir in the baby rice.' },
  { id: 'avocado-banana', name: 'Mashed avocado and banana', slots: breakfast, texture: 'mash', uses: ['avocado', 'banana'], source: 'nhs', method: 'Fork-mash together, leaving a few soft lumps.' },
  { id: 'mango-avocado', name: 'Mango and avocado strips', slots: breakfast, texture: 'finger', uses: ['mango', 'avocado'], method: 'Cut both as long as your finger, big enough to hold with some sticking out.' },
  { id: 'quinoa-mango', name: 'Quinoa porridge with mango', slots: breakfast, texture: 'mash', uses: ['quinoa', 'mango'], method: 'Simmer the quinoa until it thickens, then stir in mashed mango.' },
  { id: 'quinoa-pear-grape', name: 'Quinoa with pear and quartered grapes', slots: breakfast, texture: 'both', uses: ['quinoa', 'pear', 'grapes'], method: 'Stir mashed pear into soft quinoa. Offer the quartered grapes alongside.' },
  { id: 'millet-banana', name: 'Kodo millet porridge with banana', slots: breakfast, texture: 'mash', uses: ['millet', 'banana'], method: 'Cook the millet flour into a smooth porridge and stir in mashed banana.' },
  { id: 'lito-chickpea', name: 'Millet and chickpea lito with pear', slots: breakfast, texture: 'mash', uses: ['millet', 'chickpeaFlour', 'pear'], method: 'Whisk both flours into cold water, simmer until thick and stir in the pear. This lito leaves out the usual soya and wheat.' },
  { id: 'millet-sweet-potato', name: 'Kodo millet and sweet potato porridge', slots: breakfast, texture: 'mash', uses: ['millet', 'sweetPotato'], source: 'fsn', method: 'Cook the millet flour into a smooth porridge and stir in mashed sweet potato. A pinch of cinnamon is fine. Freezes well.' },

  // Breakfasts with allergens
  { id: 'rice-banana-peanut', name: 'Baby rice with banana and peanut butter', slots: breakfast, texture: 'mash', uses: ['babyRice', 'banana', 'peanutButter'], method: 'Stir the peanut butter into the warm baby rice until smooth, then add mashed banana.' },
  { id: 'rice-apple-almond', name: 'Baby rice with apple and ground almonds', slots: breakfast, texture: 'mash', uses: ['babyRice', 'apple', 'almonds'], method: 'Stir the ground almonds into the warm baby rice, then add mashed apple.' },
  { id: 'porridge-pear', name: 'Porridge with mashed pear', slots: breakfast, texture: 'mash', uses: ['oats', 'pear'], method: 'Cook the oats until thick and stir in the pear.' },
  { id: 'porridge-banana-peanut', name: 'Banana and peanut butter porridge', slots: breakfast, texture: 'mash', uses: ['oats', 'banana', 'peanutButter'], method: 'Stir the peanut butter into the hot porridge until smooth, then add mashed banana.' },
  { id: 'porridge-apple-almond', name: 'Apple and ground almond porridge', slots: breakfast, texture: 'mash', uses: ['oats', 'apple', 'almonds'], method: 'Cook the oats with the ground almonds and stir in mashed apple.' },
  { id: 'yoghurt-berries', name: 'Yoghurt with mashed berries', slots: breakfast, texture: 'mash', uses: ['yoghurt', 'strawberries', 'blueberries'], method: 'Mash the berries and swirl through the yoghurt.' },
  { id: 'omelette-spinach', name: 'Spinach omelette strips', slots: breakfast, texture: 'finger', uses: ['egg', 'spinach'], method: 'Cook a thin omelette with chopped spinach, then cut into finger-length strips.' },
  { id: 'eggy-bread', name: 'Eggy bread fingers', slots: breakfast, texture: 'finger', uses: ['bread', 'egg', 'milk'], method: 'Soak the bread in egg and milk, cook both sides through, then cut into strips.' },
  { id: 'toast-tahini-banana', name: 'Toast fingers with tahini and banana', slots: breakfast, texture: 'finger', uses: ['bread', 'tahini', 'banana'], method: 'Mash the tahini into the banana and spread thinly on toast strips.' },
  { id: 'lito-traditional', name: 'Traditional lito with mango', slots: breakfast, texture: 'mash', uses: ['litoMix', 'mango'], method: 'Simmer the lito mix until smooth and thick, then stir in mashed mango. Contains soya and wheat, so clear each one separately first.' },
  { id: 'egg-suji', name: 'Egg suji with carrot and courgette', slots: breakfast, texture: 'mash', uses: ['semolina', 'egg', 'carrot', 'courgette'], source: 'fsn', method: 'Simmer the semolina with finely chopped veg until thick and soft. Stir in the beaten egg over the heat until fully set.' },
  { id: 'broccoli-muffins', name: 'Broccoli egg muffins', slots: breakfast, texture: 'finger', uses: ['egg', 'milk', 'broccoli'], source: 'fsn', method: 'Mix beaten egg with a splash of milk and grated broccoli. Bake in muffin cases at 190°C for 20 to 25 minutes until set, then cut into strips.' },

  // Lunches and dinners with none of the tracked allergens
  { id: 'lentil-sweet-potato', name: 'Red lentil and sweet potato mash', slots: main, texture: 'mash', uses: ['lentils', 'sweetPotato'], method: 'Simmer together until the lentils collapse, then fork-mash. Freezes well.' },
  { id: 'lentil-dal', name: 'Dal bhat mash with spinach (saag)', slots: main, texture: 'mash', uses: ['lentils', 'spinach', 'rice'], method: 'Simmer the lentils until thick, stir in the spinach and mash with soft rice.' },
  { id: 'jaulo-veg', name: 'Jaulo with carrot and spinach', slots: main, texture: 'mash', uses: ['rice', 'mungDal', 'carrot', 'spinach'], source: 'fsn', method: 'Simmer the rice, dal and carrot in plenty of water until very soft, stir in the spinach and mash.' },
  { id: 'jaulo-chicken', name: 'Chicken jaulo with pumpkin', slots: main, texture: 'mash', uses: ['rice', 'mungDal', 'chicken', 'butternut'], method: 'Simmer everything in plenty of water until very soft, shred the chicken finely and mash.' },
  { id: 'aloo-kauli', name: 'Aloo kauli mash with peas', slots: main, texture: 'mash', uses: ['potato', 'cauliflower', 'peas'], method: 'Simmer the potato and cauliflower until soft, then mash with squashed peas. Freezes well.' },
  { id: 'veg-dal-rice', name: 'Mixed vegetable dal rice', slots: main, texture: 'mash', uses: ['lentils', 'rice', 'carrot', 'greenBeans', 'potato', 'tomatoes'], source: 'fsn', method: 'Simmer everything together for about 20 minutes until very soft, then mash. A pinch of turmeric and cumin is fine.' },
  { id: 'masoor-dal', name: 'Masoor dal with tomato', slots: main, texture: 'mash', uses: ['lentils', 'tomatoes'], source: 'fsn', method: 'Simmer the lentils and tomato until thick and soft, then mash. A pinch of turmeric and cumin is fine. Freezes well.' },
  { id: 'veg-biryani', name: 'Vegetable biryani with chickpeas', slots: main, texture: 'mash', uses: ['chickpeas', 'rice', 'carrot', 'potato', 'cauliflower', 'peas'], source: 'fsn', method: 'Simmer everything with the lid on for about 20 minutes until the rice and veg are soft, then mash so no chickpeas or peas are left whole. A pinch of turmeric and cumin is fine.' },
  { id: 'buffalo-keema-rice', name: 'Buffalo keema chawal', slots: main, texture: 'mash', uses: ['buffalo', 'tomatoes', 'rice'], source: 'fsn', method: 'Brown the buffalo, add the tomatoes, rice and water, then simmer for 20 to 25 minutes until cooked through. Mash. A pinch of turmeric and cumin is fine.' },
  { id: 'chicken-lentil-curry', name: 'Mild chicken, sweet potato and lentil curry', slots: main, texture: 'mash', uses: ['chicken', 'sweetPotato', 'lentils'], source: 'fsn', method: 'Brown the chicken, add the sweet potato, lentils and water, and simmer until everything is soft and cooked through. Mash. A pinch of turmeric and cumin is fine. Freezes well.' },
  { id: 'butterbean-goulash', name: 'Butter bean goulash with soft green beans', slots: main, texture: 'both', uses: ['butterBeans', 'redPepper', 'carrot', 'tomatoes', 'greenBeans'], source: 'nhs', method: 'Simmer the butter beans, pepper, carrot and tomatoes for 30 minutes, then mash. Serve with soft green beans to hold. Freezes well.' },
  { id: 'buffalo-potato-pea', name: 'Buffalo keema with potato and peas', slots: main, texture: 'mash', uses: ['buffalo', 'potato', 'peas'], method: 'Brown the buffalo, simmer with the potato and peas until soft, then mash. Freezes well.' },
  { id: 'buffalo-pumpkin', name: 'Buffalo and pumpkin mash', slots: main, texture: 'mash', uses: ['buffalo', 'butternut'], method: 'Brown the buffalo, simmer with the pumpkin until soft, then mash. Freezes well.' },
  { id: 'buffalo-fingers', name: 'Soft buffalo fingers with red pepper', slots: main, texture: 'finger', uses: ['buffalo', 'redPepper', 'potato'], method: 'Mix the buffalo with mashed potato, shape into fingers and bake through. Serve with pepper strips.' },
  { id: 'chicken-butternut', name: 'Chicken, pumpkin and broccoli mash', slots: main, texture: 'mash', uses: ['chicken', 'butternut', 'broccoli'], method: 'Simmer together until soft, shred the chicken finely and mash. Freezes well.' },
  { id: 'chicken-beans-potato', name: 'Chicken strips, green beans and potato mash', slots: main, texture: 'both', uses: ['chicken', 'greenBeans', 'potato'], method: 'Serve moist chicken strips and soft beans next to the mash.' },
  { id: 'chicken-courgette', name: 'Chicken with courgette and tomato', slots: main, texture: 'mash', uses: ['chicken', 'courgette', 'tomatoes'], method: 'Simmer the chicken with the veg until soft and saucy, shred it finely and mash. Freezes well.' },
  { id: 'chicken-patties', name: 'Chicken and sweet potato patties', slots: main, texture: 'finger', uses: ['chicken', 'sweetPotato'], method: 'Mince cooked chicken into mashed sweet potato, shape into flat patties and bake through. Cut into strips.' },
  { id: 'butterbean-cauliflower', name: 'Butter bean and cauliflower mash', slots: main, texture: 'mash', uses: ['butterBeans', 'cauliflower'], method: 'Mash together with a splash of cooking water. Freezes well.' },
  { id: 'blackbean-avocado', name: 'Black bean and avocado mash with rice', slots: main, texture: 'mash', uses: ['blackBeans', 'avocado', 'rice'], method: 'Mash the beans and avocado together and stir through soft rice.' },
  { id: 'chickpea-spinach', name: 'Chickpea, spinach and tomato mash', slots: main, texture: 'mash', uses: ['chickpeas', 'spinach', 'tomatoes'], method: 'Cook the tomatoes down, add the spinach and chickpeas, then mash well. Freezes well.' },
  { id: 'veg-sticks', name: 'Soft veg sticks with avocado', slots: main, texture: 'finger', uses: ['carrot', 'parsnip', 'broccoli', 'avocado'], method: 'Steam the veg until it squashes between two fingers. Serve with mashed avocado for dipping.' },
  { id: 'wedges-pea', name: 'Sweet potato wedges with pea mash', slots: main, texture: 'both', uses: ['sweetPotato', 'peas'], method: 'Bake the wedges until soft all through. Serve on squashed peas.' },

  // Lunches and dinners with allergens
  { id: 'salmon-potato-pea', name: 'Salmon, potato and pea mash', slots: main, texture: 'mash', uses: ['salmon', 'potato', 'peas'], method: 'Flake the salmon into the mash with squashed peas.' },
  { id: 'cod-cakes', name: 'Cod and sweet potato fishcakes', slots: main, texture: 'finger', uses: ['cod', 'sweetPotato'], method: 'Mix flaked cod with mashed sweet potato, shape into fingers and bake through.' },
  { id: 'sardine-toast', name: 'Sardine and tomato toast fingers', slots: main, texture: 'finger', uses: ['sardines', 'tomatoes', 'bread'], method: 'Mash the sardines with cooked tomato and spread on toast strips.' },
  { id: 'tofu-broccoli', name: 'Tofu strips with broccoli', slots: main, texture: 'finger', uses: ['tofu', 'broccoli'], method: 'Warm the tofu strips through and serve with soft florets.' },
  { id: 'tofu-butternut', name: 'Tofu and pumpkin mash with rice', slots: main, texture: 'mash', uses: ['tofu', 'butternut', 'rice'], method: 'Mash the tofu and pumpkin together and stir through soft rice.' },
  { id: 'egg-veg-rice', name: 'Egg, carrot and pea rice', slots: main, texture: 'mash', uses: ['egg', 'carrot', 'peas', 'rice'], method: 'Scramble the egg through soft rice with mashed veg.' },
  { id: 'pasta-lentil', name: 'Pasta with lentil and tomato sauce', slots: main, texture: 'mash', uses: ['pasta', 'lentils', 'tomatoes'], method: 'Simmer the lentils and tomatoes until thick and stir through chopped pasta.' },
  { id: 'cauliflower-cheese', name: 'Cauliflower cheese pasta', slots: main, texture: 'mash', uses: ['cauliflower', 'cheddar', 'milk', 'pasta'], method: 'Warm the milk with a little cheddar, then mash through the cauliflower and pasta.' },
  { id: 'couscous-chickpea', name: 'Couscous with chickpeas and red pepper', slots: main, texture: 'mash', uses: ['couscous', 'chickpeas', 'redPepper'], method: 'Mash the chickpeas and roasted pepper, then stir in the couscous.' },
  { id: 'buffalo-couscous', name: 'Buffalo and carrot couscous', slots: main, texture: 'mash', uses: ['buffalo', 'carrot', 'couscous'], method: 'Simmer the buffalo with the carrot until soft, mash and stir in the couscous.' },
  { id: 'chickpea-tahini', name: 'Chickpea and tahini mash with carrot sticks', slots: main, texture: 'both', uses: ['chickpeas', 'tahini', 'carrot'], method: 'Mash the chickpeas and tahini with water until loose. Serve with soft carrot strips.' },
  { id: 'prawn-pea-rice', name: 'Prawn, pea and rice mash', slots: main, texture: 'mash', uses: ['prawns', 'peas', 'rice'], method: 'Stir minced cooked prawns through soft rice and squashed peas.' },
  { id: 'chicken-peanut', name: 'Mild chicken and peanut butter stew', slots: main, texture: 'mash', uses: ['chicken', 'peanutButter', 'sweetPotato'], method: 'Simmer the chicken and sweet potato, stir in the peanut butter until smooth, then mash.' },
  { id: 'chicken-almond', name: 'Chicken, pumpkin and ground almond stew', slots: main, texture: 'mash', uses: ['chicken', 'butternut', 'almonds'], method: 'Simmer the chicken and pumpkin, stir in the ground almonds, then mash.' },
  { id: 'spinach-cheddar', name: 'Spinach and cheddar potato mash', slots: main, texture: 'mash', uses: ['spinach', 'cheddar', 'potato'], method: 'Stir the spinach and a little grated cheddar into the hot mash.' },
  { id: 'paneer-spinach', name: 'Paneer, spinach and tomato mash', slots: main, texture: 'mash', uses: ['paneer', 'spinach', 'tomatoes'], source: 'fsn', method: 'Cook the tomatoes down, add the spinach, then stir in finely crumbled paneer.' },
  { id: 'aloo-til', name: 'Potato, pea and sesame mash', slots: main, texture: 'mash', uses: ['potato', 'peas', 'tahini'], method: 'Stir the tahini into the hot mash until smooth, then add squashed peas.' },
  { id: 'aloo-kauli-mustard', name: 'Aloo kauli mash with mustard', slots: main, texture: 'mash', uses: ['potato', 'cauliflower', 'mustard'], method: 'Simmer the potato and cauliflower with a small pinch of mustard until soft, then mash.' },
  { id: 'fish-jhol', name: 'Fish and tomato jhol with rice', slots: main, texture: 'mash', uses: ['cod', 'tomatoes', 'rice'], source: 'fsn', method: 'Simmer the tomatoes until soft, add the cod for about 5 minutes until it flakes, then mash with soft rice. A pinch of turmeric and cumin is fine.' },
  { id: 'salmon-butterbean', name: 'Salmon with butter beans', slots: main, texture: 'mash', uses: ['salmon', 'butterBeans'], source: 'fsn', method: 'Flake the cooked salmon and mash it with the butter beans and a splash of cooking water.' },
  { id: 'lentil-patties', name: 'Lentil and sweet potato patties', slots: main, texture: 'finger', uses: ['lentils', 'sweetPotato', 'cheddar', 'egg'], source: 'fsn', method: 'Mix cooked, drained lentils with mashed sweet potato, a little grated cheddar and beaten egg. Shape into small patties and bake at 190°C for 30 minutes. Freezes well.' },
  { id: 'veg-korma', name: 'Mild vegetable korma', slots: main, texture: 'mash', uses: ['carrot', 'cauliflower', 'peas', 'potato', 'tomatoes', 'almonds'], source: 'fsn', method: 'Simmer the veg with the tomatoes until soft, stir in the ground almonds, then mash. A pinch of turmeric and cumin is fine.' },
];
