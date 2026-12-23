// Food data. Allergens, iron-rich tags and colours live on ingredients only;
// everything about a meal is derived from what goes into it (see logic.js).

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

export const ALLERGENS = [
  { id: 'milk', name: 'Cows’ milk' },
  { id: 'egg', name: 'Egg' },
  { id: 'gluten', name: 'Gluten' },
  { id: 'peanut', name: 'Peanut' },
  { id: 'treenut', name: 'Tree nuts' },
  { id: 'sesame', name: 'Sesame' },
  { id: 'soya', name: 'Soya' },
  { id: 'fish', name: 'Fish' },
  { id: 'shellfish', name: 'Shellfish' },
];

export const AISLES = ['Fruit and veg', 'Meat and fish', 'Chilled and eggs', 'Cupboard', 'Frozen'];

const VEG = AISLES[0], MEAT = AISLES[1], CHILLED = AISLES[2], CUPBOARD = AISLES[3], FROZEN = AISLES[4];

export const INGREDIENTS = {
  apple: { name: 'Apple', aisle: VEG, color: '#D9C27A', prep: 'Peel, core and steam until soft. Mash, or give soft slices. Never raw and hard.' },
  avocado: { name: 'Avocado', aisle: VEG, color: '#A9BF5B', prep: 'Ripe. Fork-mash, or cut into finger-length spears.' },
  banana: { name: 'Banana', aisle: VEG, color: '#F2DC8C', prep: 'Ripe. Fork-mash, or cut into finger-length spears.' },
  blueberries: { name: 'Blueberries', aisle: VEG, color: '#57538F', prep: 'Cut into quarters, or squash and mash. Never whole.' },
  broccoli: { name: 'Broccoli', aisle: VEG, color: '#5E8F3E', prep: 'Steam florets until they squash easily. Leave some stalk as a handle.' },
  butternut: { name: 'Butternut squash', aisle: VEG, color: '#EFA13A', prep: 'Peel, steam or roast until soft. Mash, or cut into finger-length strips.' },
  carrot: { name: 'Carrot', aisle: VEG, color: '#EC7A28', prep: 'Steam until soft, then cut into finger-length strips or mash. Never raw and hard.' },
  cauliflower: { name: 'Cauliflower', aisle: VEG, color: '#EDE7CF', prep: 'Steam florets until they squash easily, or mash.' },
  courgette: { name: 'Courgette', aisle: VEG, color: '#A7C46A', prep: 'Steam until soft. Finger-length strips, or mash.' },
  grapes: { name: 'Grapes', aisle: VEG, color: '#8E5A86', prep: 'Cut lengthways into quarters and remove any pips. Never whole or halved.' },
  greenBeans: { name: 'Green beans', aisle: VEG, color: '#6FA044', prep: 'Trim and steam until very soft. Give at full length to hold, or mash.' },
  mango: { name: 'Mango', aisle: VEG, color: '#F6B32F', prep: 'Ripe, peeled, stone removed. Mash, or cut into long soft strips.' },
  parsnip: { name: 'Parsnip', aisle: VEG, color: '#E8D9A8', prep: 'Peel, remove any woody core, steam until soft. Finger-length strips, or mash.' },
  pear: { name: 'Pear', aisle: VEG, color: '#D5D487', prep: 'Peel and core. Mash if very ripe; otherwise steam slices until soft.' },
  potato: { name: 'Potato', aisle: VEG, color: '#EBD79C', prep: 'Peel, boil until soft and mash.' },
  redPepper: { name: 'Red pepper', aisle: VEG, color: '#CF3B2B', prep: 'Roast until soft, peel off the skin, cut into wide soft strips.' },
  spinach: { name: 'Spinach', aisle: VEG, color: '#3F7237', prep: 'Wilt, squeeze out the water and chop very finely.' },
  strawberries: { name: 'Strawberries', aisle: VEG, color: '#DB4450', prep: 'Ripe. Cut into quarters, or mash.' },
  sweetPotato: { name: 'Sweet potato', aisle: VEG, color: '#E8862E', prep: 'Bake or steam until soft. Mash, or cut into finger-length wedges.' },
  tomatoes: { name: 'Cherry tomatoes', aisle: VEG, color: '#D8432F', prep: 'Cut into quarters, or cook down and mash. Never whole or halved.' },

  chicken: { name: 'Chicken thighs', aisle: MEAT, color: '#D9B48A', iron: true, prep: 'Cook right through. Remove bone, skin and gristle, then shred finely or cut into soft strips.' },
  cod: { name: 'Cod', aisle: MEAT, color: '#EDE9DF', allergen: 'fish', prep: 'Cook until it flakes. Feel for bones with your fingers, then flake finely.' },
  lamb: { name: 'Lamb mince', aisle: MEAT, color: '#8C5140', iron: true, prep: 'Cook right through. Stir into mash, or shape into soft fingers.' },
  prawns: { name: 'Prawns', aisle: MEAT, color: '#F19A7E', allergen: 'shellfish', prep: 'Cook right through until pink and firm. Mince very finely. Never whole.' },
  salmon: { name: 'Salmon', aisle: MEAT, color: '#F2875F', allergen: 'fish', oily: true, prep: 'Cook until it flakes. Feel for bones with your fingers, then flake finely.' },
  turkey: { name: 'Turkey mince', aisle: MEAT, color: '#C99D78', iron: true, prep: 'Cook right through. Stir into mash, or shape into soft patties.' },

  cheddar: { name: 'Mild cheddar (pasteurised)', aisle: CHILLED, color: '#F4BE4A', allergen: 'milk', prep: 'Grate finely. Use a little, because cheese is naturally salty.' },
  egg: { name: 'Eggs (British Lion)', aisle: CHILLED, color: '#F8CF55', allergen: 'egg', iron: true, prep: 'Cook and cut into soft strips, or mash. Eggs without the red lion stamp need a solid white and yolk.' },
  milk: { name: 'Whole milk (pasteurised)', aisle: CHILLED, color: '#F4F3EC', allergen: 'milk', prep: 'In cooking only. Not as a drink before 12 months.' },
  tofu: { name: 'Firm tofu', aisle: CHILLED, color: '#EFE6CE', allergen: 'soya', iron: true, prep: 'Warm through. Finger-length strips, or mash.' },
  yoghurt: { name: 'Plain full-fat yoghurt', aisle: CHILLED, color: '#F6F3EA', allergen: 'milk', prep: 'Plain and pasteurised. Stir fruit in to flavour it.' },

  almonds: { name: 'Ground almonds', aisle: CUPBOARD, color: '#E2C79B', allergen: 'treenut', prep: 'Finely ground only. Stir well into wet food.' },
  babyRice: { name: 'Iron-fortified baby rice (plain)', aisle: CUPBOARD, color: '#F3EFE2', iron: true, prep: 'Check the label says it has added iron, because not all do, and check it for milk. Mix with your baby’s usual milk or water.' },
  blackBeans: { name: 'Black beans, tinned in water', aisle: CUPBOARD, color: '#4A3B44', iron: true, prep: 'Drain, rinse and mash so none are left whole.' },
  bread: { name: 'Wholemeal bread', aisle: CUPBOARD, color: '#B98850', allergen: 'gluten', prep: 'Toast lightly and cut into narrow strips. Pick a lower-salt loaf and check the label for milk, soya and sesame.' },
  butterBeans: { name: 'Butter beans, tinned in water', aisle: CUPBOARD, color: '#EADFC0', iron: true, prep: 'Drain, rinse, slip off tough skins and mash.' },
  chickpeas: { name: 'Chickpeas, tinned in water', aisle: CUPBOARD, color: '#DDB972', iron: true, prep: 'Drain, rinse and mash so none are left whole.' },
  couscous: { name: 'Couscous', aisle: CUPBOARD, color: '#EBCB80', allergen: 'gluten', prep: 'Soak in hot water until soft. Mix into something wet so it holds together.' },
  lentils: { name: 'Red lentils', aisle: CUPBOARD, color: '#E58A4A', iron: true, prep: 'Rinse and simmer until they collapse.' },
  oats: { name: 'Porridge oats', aisle: CUPBOARD, color: '#DCC8A0', allergen: 'gluten', prep: 'Cook until soft and thick with your baby’s usual milk or water.' },
  pasta: { name: 'Pasta twists', aisle: CUPBOARD, color: '#EFCF87', allergen: 'gluten', prep: 'Cook until very soft, then chop or mash.' },
  peanutButter: { name: 'Smooth peanut butter (nothing added)', aisle: CUPBOARD, color: '#B87A3D', allergen: 'peanut', prep: 'Smooth only. Stir a little into warm, wet food until thin. Never give it by itself.' },
  quinoa: { name: 'Quinoa', aisle: CUPBOARD, color: '#E3D3AE', prep: 'Rinse well and simmer until very soft.' },
  rice: { name: 'White rice', aisle: CUPBOARD, color: '#F2EFE4', prep: 'Cook until very soft. Cool leftovers within 1 hour, use within 24 hours, reheat once only.' },
  sardines: { name: 'Sardines, tinned in water', aisle: CUPBOARD, color: '#8FA0A6', allergen: 'fish', oily: true, iron: true, prep: 'Drain, remove the bones and mash.' },
  tahini: { name: 'Tahini (sesame paste)', aisle: CUPBOARD, color: '#CDAE78', allergen: 'sesame', prep: 'Stir a little into wet food until thin. Never give it by itself.' },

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
  { id: 'avocado-banana', name: 'Mashed avocado and banana', slots: breakfast, texture: 'mash', uses: ['avocado', 'banana'], method: 'Fork-mash together, leaving a few soft lumps.' },
  { id: 'mango-avocado', name: 'Mango and avocado strips', slots: breakfast, texture: 'finger', uses: ['mango', 'avocado'], method: 'Cut both as long as your finger, big enough to hold with some sticking out.' },
  { id: 'quinoa-mango', name: 'Quinoa porridge with mango', slots: breakfast, texture: 'mash', uses: ['quinoa', 'mango'], method: 'Simmer the quinoa until it thickens, then stir in mashed mango.' },
  { id: 'quinoa-pear-grape', name: 'Quinoa with pear and quartered grapes', slots: breakfast, texture: 'both', uses: ['quinoa', 'pear', 'grapes'], method: 'Stir mashed pear into soft quinoa. Offer the quartered grapes alongside.' },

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

  // Lunches and dinners with none of the tracked allergens
  { id: 'lentil-sweet-potato', name: 'Red lentil and sweet potato mash', slots: main, texture: 'mash', uses: ['lentils', 'sweetPotato'], method: 'Simmer together until the lentils collapse, then fork-mash. Freezes well.' },
  { id: 'lentil-dal', name: 'Lentil dal with spinach and rice', slots: main, texture: 'mash', uses: ['lentils', 'spinach', 'rice'], method: 'Simmer the lentils until thick, stir in the spinach and mash with soft rice.' },
  { id: 'lamb-carrot-pea', name: 'Lamb, carrot and pea mash', slots: main, texture: 'mash', uses: ['lamb', 'carrot', 'peas'], method: 'Brown the lamb, simmer with the veg until soft, then mash. Freezes well.' },
  { id: 'lamb-fingers', name: 'Soft lamb fingers with red pepper', slots: main, texture: 'finger', uses: ['lamb', 'redPepper', 'potato'], method: 'Mix the lamb with mashed potato, shape into fingers and bake through. Serve with pepper strips.' },
  { id: 'chicken-butternut', name: 'Chicken, squash and broccoli mash', slots: main, texture: 'mash', uses: ['chicken', 'butternut', 'broccoli'], method: 'Simmer together until soft, shred the chicken finely and mash. Freezes well.' },
  { id: 'chicken-beans-potato', name: 'Chicken strips, green beans and potato mash', slots: main, texture: 'both', uses: ['chicken', 'greenBeans', 'potato'], method: 'Serve moist chicken strips and soft beans next to the mash.' },
  { id: 'turkey-courgette', name: 'Turkey with courgette and tomato', slots: main, texture: 'mash', uses: ['turkey', 'courgette', 'tomatoes'], method: 'Cook the turkey through, simmer with the veg until saucy, then mash. Freezes well.' },
  { id: 'turkey-patties', name: 'Turkey and sweet potato patties', slots: main, texture: 'finger', uses: ['turkey', 'sweetPotato'], method: 'Mix with mashed sweet potato, shape into flat patties and bake through. Cut into strips.' },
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
  { id: 'tofu-butternut', name: 'Tofu and squash mash with rice', slots: main, texture: 'mash', uses: ['tofu', 'butternut', 'rice'], method: 'Mash the tofu and squash together and stir through soft rice.' },
  { id: 'egg-veg-rice', name: 'Egg, carrot and pea rice', slots: main, texture: 'mash', uses: ['egg', 'carrot', 'peas', 'rice'], method: 'Scramble the egg through soft rice with mashed veg.' },
  { id: 'pasta-lentil', name: 'Pasta with lentil and tomato sauce', slots: main, texture: 'mash', uses: ['pasta', 'lentils', 'tomatoes'], method: 'Simmer the lentils and tomatoes until thick and stir through chopped pasta.' },
  { id: 'cauliflower-cheese', name: 'Cauliflower cheese pasta', slots: main, texture: 'mash', uses: ['cauliflower', 'cheddar', 'milk', 'pasta'], method: 'Warm the milk with a little cheddar, then mash through the cauliflower and pasta.' },
  { id: 'couscous-chickpea', name: 'Couscous with chickpeas and red pepper', slots: main, texture: 'mash', uses: ['couscous', 'chickpeas', 'redPepper'], method: 'Mash the chickpeas and roasted pepper, then stir in the couscous.' },
  { id: 'lamb-couscous', name: 'Lamb and carrot couscous', slots: main, texture: 'mash', uses: ['lamb', 'carrot', 'couscous'], method: 'Simmer the lamb with the carrot until soft, mash and stir in the couscous.' },
  { id: 'chickpea-tahini', name: 'Chickpea and tahini mash with carrot sticks', slots: main, texture: 'both', uses: ['chickpeas', 'tahini', 'carrot'], method: 'Mash the chickpeas and tahini with water until loose. Serve with soft carrot strips.' },
  { id: 'prawn-pea-rice', name: 'Prawn, pea and rice mash', slots: main, texture: 'mash', uses: ['prawns', 'peas', 'rice'], method: 'Stir minced cooked prawns through soft rice and squashed peas.' },
  { id: 'chicken-peanut', name: 'Mild chicken and peanut butter stew', slots: main, texture: 'mash', uses: ['chicken', 'peanutButter', 'sweetPotato'], method: 'Simmer the chicken and sweet potato, stir in the peanut butter until smooth, then mash.' },
  { id: 'chicken-almond', name: 'Chicken, squash and ground almond stew', slots: main, texture: 'mash', uses: ['chicken', 'butternut', 'almonds'], method: 'Simmer the chicken and squash, stir in the ground almonds, then mash.' },
  { id: 'spinach-cheddar', name: 'Spinach and cheddar potato mash', slots: main, texture: 'mash', uses: ['spinach', 'cheddar', 'potato'], method: 'Stir the spinach and a little grated cheddar into the hot mash.' },
];
