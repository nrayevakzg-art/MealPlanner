'use strict';

const tips = [
  'Начни планировать неделю с ужинов.',
  'Замените майонез на греческий йогурт, чтобы снизить каллорийность',
  'Выбери быстрые блюда для занятых дней.',
  'Укажи число людей, чтобы посчитать порции.',
  'Отметь в списке покупок продукты, которые уже есть дома.',
  'Добавь любимое блюдо в свои рецепты.'
];
let tipIndex = 0;

const STORAGE_KEY = 'menu-doma-v1';
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const CATEGORIES = [['first', 'Первое'], ['main', 'Второе'], ['salad', 'Салат'], ['dessert', 'Десерт']];
const MEAL_TIMES = [['breakfast', 'Завтрак'], ['lunch', 'Обед'], ['dinner', 'Ужин']];
// Старые номера категорий сохраняются: свои продукты уже записаны с ними.
const GROUPS = ['Молочка', 'Крупы', 'Мясо/рыба/птица', 'Другое', 'Овощи', 'Фрукты', 'Специи'];
const GROUP_ORDER = [0, 1, 2, 4, 5, 6, 3];
const PRODUCTS = {
  potato: ['Картофель', 4], carrot: ['Морковь', 4], onion: ['Лук репчатый', 4],
  cabbage: ['Капуста', 4], beet: ['Свёкла', 4], tomatoPaste: ['Томатная паста', 3],
  chicken: ['Куриное филе', 2], beef: ['Говядина', 2], fish: ['Филе минтая', 2],
  rice: ['Рис', 1], buckwheat: ['Гречка', 1], pasta: ['Макароны', 1],
  cucumber: ['Огурцы', 4], tomato: ['Помидоры', 4], greens: ['Зелень', 4],
  oil: ['Растительное масло', 3], salt: ['Соль', 6], sugar: ['Сахар', 3],
  curd: ['Творог', 0], milk: ['Молоко', 0], butter: ['Сливочное масло', 0], sourCream: ['Сметана', 0],
  egg: ['Яйца (вес со скорлупой)', 3], flour: ['Пшеничная мука', 3], apple: ['Яблоки', 5],
  raisins: ['Изюм', 5], honey: ['Мёд', 3]
};
const RECIPES = [
  {id:'chicken-soup', category:'first', name:'Куриный суп', ingredients:{chicken:70, potato:100, carrot:25, onion:20, pasta:15, salt:1}},
  {id:'borscht', category:'first', name:'Борщ', ingredients:{beef:60, potato:70, cabbage:50, beet:50, carrot:20, onion:20, tomatoPaste:10, oil:5, salt:1}},
  {id:'vegetable-soup', category:'first', name:'Овощной суп', ingredients:{potato:100, cabbage:60, carrot:30, onion:20, rice:15, oil:5, salt:1}},
  {id:'chicken-potato', category:'main', name:'Курица с картофелем', ingredients:{chicken:150, potato:150, onion:30, oil:10, salt:2}},
  {id:'beef-buckwheat', category:'main', name:'Гречка с говядиной', ingredients:{beef:130, buckwheat:70, carrot:30, onion:30, oil:10, salt:2}},
  {id:'fish-rice', category:'main', name:'Рыба с рисом', ingredients:{fish:150, rice:70, butter:10, salt:2}},
  {id:'fresh-salad', category:'salad', name:'Огурцы и помидоры', ingredients:{cucumber:100, tomato:100, greens:10, oil:10, salt:1}},
  {id:'cabbage-salad', category:'salad', name:'Капустный салат', ingredients:{cabbage:120, carrot:40, oil:10, salt:1}},
  {id:'beet-salad', category:'salad', name:'Свекольный салат', ingredients:{beet:150, sourCream:30, salt:1}},
  {id:'curd-bake', category:'dessert', name:'Творожная запеканка', ingredients:{curd:150, egg:30, flour:15, sugar:20, butter:5}},
  {id:'baked-apple', category:'dessert', name:'Печёное яблоко', ingredients:{apple:180, raisins:15, honey:10}},
  {id:'pancakes', category:'dessert', name:'Блинчики', ingredients:{milk:100, flour:50, egg:30, sugar:10, oil:5, salt:1}},
  {id:'new-schi', category:'first', name:'Щи из свежей капусты', ingredients:{beef:70,cabbage:100,potato:80,carrot:25,onion:20,oil:5,salt:1}},
  {id:'new-chicken-rice-soup', category:'first', name:'Куриный суп с рисом', ingredients:{chicken:70,rice:20,potato:80,carrot:25,onion:20,salt:1}},
  {id:'new-chicken-buckwheat-soup', category:'first', name:'Куриный суп с гречкой', ingredients:{chicken:70,buckwheat:20,potato:80,carrot:25,onion:20,salt:1}},
  {id:'new-beef-rice-soup', category:'first', name:'Суп с говядиной и рисом', ingredients:{beef:70,rice:20,potato:80,carrot:25,onion:20,salt:1}},
  {id:'new-fish-soup', category:'first', name:'Рыбный суп с картофелем', ingredients:{fish:100,potato:100,carrot:30,onion:20,greens:5,salt:1}},
  {id:'new-fish-rice-soup', category:'first', name:'Рыбный суп с рисом', ingredients:{fish:100,rice:20,potato:70,carrot:25,onion:20,salt:1}},
  {id:'new-beef-noodle-soup', category:'first', name:'Суп с говядиной и лапшой', ingredients:{beef:70,pasta:25,potato:70,carrot:25,onion:20,salt:1}},
  {id:'new-milk-noodle-soup', category:'first', name:'Молочный суп с вермишелью', ingredients:{milk:250,pasta:35,sugar:5,butter:5,salt:1}},
  {id:'new-tomato-rice-soup', category:'first', name:'Томатный суп с рисом', ingredients:{tomato:120,tomatoPaste:10,rice:25,onion:25,carrot:20,oil:5,salt:1}},
  {id:'new-potato-puree-soup', category:'first', name:'Картофельный суп-пюре', ingredients:{potato:150,carrot:30,onion:25,milk:70,butter:5,salt:1}},
  {id:'new-carrot-puree-soup', category:'first', name:'Морковный суп-пюре', ingredients:{carrot:130,potato:70,onion:20,milk:60,oil:5,salt:1}},
  {id:'new-beet-soup', category:'first', name:'Свекольник с картофелем', ingredients:{beet:100,potato:80,carrot:20,onion:20,sourCream:20,greens:5,salt:1}},
  {id:'new-cabbage-chicken-soup', category:'first', name:'Щи с курицей', ingredients:{chicken:70,cabbage:100,potato:80,carrot:20,onion:20,salt:1}},
  {id:'new-veg-noodle-soup', category:'first', name:'Овощной суп с вермишелью', ingredients:{potato:80,cabbage:60,carrot:30,onion:20,pasta:20,oil:5,salt:1}},
  {id:'new-tomato-chicken-soup', category:'first', name:'Томатный суп с курицей', ingredients:{chicken:70,tomato:100,potato:70,carrot:20,onion:20,tomatoPaste:10,oil:5,salt:1}},
  {id:'new-chicken-rice', category:'main', name:'Курица с рисом и овощами', ingredients:{chicken:150,rice:60,carrot:30,onion:25,oil:10,salt:2}},
  {id:'new-chicken-buckwheat', category:'main', name:'Курица с гречкой', ingredients:{chicken:150,buckwheat:70,onion:25,oil:10,salt:2}},
  {id:'new-chicken-pasta', category:'main', name:'Макароны с курицей', ingredients:{chicken:130,pasta:80,onion:25,oil:10,salt:2}},
  {id:'new-beef-pasta', category:'main', name:'Макароны с говядиной', ingredients:{beef:130,pasta:80,onion:30,oil:10,salt:2}},
  {id:'new-beef-potato', category:'main', name:'Тушёная говядина с картофелем', ingredients:{beef:140,potato:160,carrot:30,onion:30,oil:10,salt:2}},
  {id:'new-beef-rice', category:'main', name:'Говядина с рисом и морковью', ingredients:{beef:130,rice:70,carrot:40,onion:25,oil:10,salt:2}},
  {id:'new-fish-potato', category:'main', name:'Рыба с картофелем в духовке', ingredients:{fish:150,potato:160,onion:30,oil:10,salt:2}},
  {id:'new-fish-buckwheat', category:'main', name:'Рыба с гречкой', ingredients:{fish:150,buckwheat:70,butter:10,salt:2}},
  {id:'new-chicken-cabbage', category:'main', name:'Тушёная капуста с курицей', ingredients:{chicken:130,cabbage:180,carrot:40,onion:30,tomatoPaste:10,oil:10,salt:2}},
  {id:'new-beef-cabbage', category:'main', name:'Тушёная капуста с говядиной', ingredients:{beef:130,cabbage:180,carrot:40,onion:30,oil:10,salt:2}},
  {id:'new-omelette', category:'main', name:'Омлет на молоке', ingredients:{egg:120,milk:80,butter:5,salt:1}},
  {id:'new-tomato-eggs', category:'main', name:'Яичница с помидорами', ingredients:{egg:120,tomato:120,oil:5,salt:1}},
  {id:'new-potato-mash-chicken', category:'main', name:'Куриное филе с картофельным пюре', ingredients:{chicken:140,potato:180,milk:40,butter:10,salt:2}},
  {id:'new-beef-cutlet-buckwheat', category:'main', name:'Говяжья котлета с гречкой', ingredients:{beef:140,onion:25,egg:15,buckwheat:70,oil:10,salt:2}},
  {id:'new-chicken-cutlet-rice', category:'main', name:'Куриная котлета с рисом', ingredients:{chicken:140,onion:25,egg:15,rice:70,oil:10,salt:2}},
  {id:'new-vinaigrette-simple', category:'salad', name:'Винегрет со свежим огурцом', ingredients:{beet:90,potato:80,carrot:50,cucumber:70,onion:15,oil:10,salt:1}},
  {id:'new-veg-egg-salad', category:'salad', name:'Овощной салат с яйцом', ingredients:{cucumber:90,tomato:90,egg:60,sourCream:25,salt:1}},
  {id:'new-chicken-cucumber-salad', category:'salad', name:'Салат с курицей и огурцом', ingredients:{chicken:100,cucumber:100,greens:10,sourCream:30,salt:1}},
  {id:'new-chicken-tomato-salad', category:'salad', name:'Салат с курицей и помидорами', ingredients:{chicken:100,tomato:120,greens:10,oil:10,salt:1}},
  {id:'new-beef-veg-salad', category:'salad', name:'Салат с говядиной и овощами', ingredients:{beef:100,tomato:80,cucumber:80,onion:15,oil:10,salt:1}},
  {id:'new-fish-rice-salad', category:'salad', name:'Рыбный салат с рисом и яйцом', ingredients:{fish:100,rice:30,egg:60,cucumber:60,sourCream:25,salt:1}},
  {id:'new-beet-apple-salad', category:'salad', name:'Салат из свёклы с яблоком', ingredients:{beet:130,apple:90,sourCream:25,salt:1}},
  {id:'new-carrot-apple-salad', category:'salad', name:'Салат из моркови и яблока', ingredients:{carrot:100,apple:100,sourCream:25,sugar:5}},
  {id:'new-cabbage-apple-salad', category:'salad', name:'Капустный салат с яблоком', ingredients:{cabbage:120,apple:80,carrot:30,oil:10,salt:1}},
  {id:'new-cabbage-cucumber-salad', category:'salad', name:'Капуста с огурцом и зеленью', ingredients:{cabbage:120,cucumber:100,greens:10,oil:10,salt:1}},
  {id:'new-tomato-onion-salad', category:'salad', name:'Помидоры с луком и зеленью', ingredients:{tomato:180,onion:25,greens:10,oil:10,salt:1}},
  {id:'new-cucumber-egg-salad', category:'salad', name:'Салат из огурцов и яйца', ingredients:{cucumber:150,egg:60,greens:10,sourCream:25,salt:1}},
  {id:'new-potato-egg-salad', category:'salad', name:'Картофельный салат с яйцом', ingredients:{potato:140,egg:60,onion:20,sourCream:30,greens:5,salt:1}},
  {id:'new-beet-carrot-salad', category:'salad', name:'Салат из свёклы и моркови', ingredients:{beet:120,carrot:80,onion:15,oil:10,salt:1}},
  {id:'new-curd-veg-salad', category:'salad', name:'Творожный салат с огурцом и зеленью', ingredients:{curd:100,cucumber:120,greens:10,sourCream:20,salt:1}},
  {id:'new-syrniki', category:'dessert', name:'Сырники из творога', ingredients:{curd:150,egg:30,flour:20,sugar:10,oil:5}},
  {id:'new-syrniki-raisins', category:'dessert', name:'Сырники с изюмом', ingredients:{curd:150,egg:30,flour:20,sugar:10,raisins:15,oil:5}},
  {id:'new-curd-apple-bake', category:'dessert', name:'Творожная запеканка с яблоком', ingredients:{curd:130,apple:80,egg:30,flour:15,sugar:10,butter:5}},
  {id:'new-curd-raisins-bake', category:'dessert', name:'Творожная запеканка с изюмом', ingredients:{curd:150,raisins:20,egg:30,flour:15,sugar:10,butter:5}},
  {id:'new-curd-apple-cup', category:'dessert', name:'Творог с яблоком и мёдом', ingredients:{curd:150,apple:100,honey:10}},
  {id:'new-curd-raisins-cup', category:'dessert', name:'Творог с изюмом и сметаной', ingredients:{curd:150,raisins:20,sourCream:25,sugar:5}},
  {id:'new-apple-pancakes', category:'dessert', name:'Яблочные оладьи', ingredients:{apple:100,milk:60,flour:50,egg:30,sugar:10,oil:5}},
  {id:'new-curd-fritters', category:'dessert', name:'Творожные оладьи', ingredients:{curd:100,milk:60,flour:40,egg:30,sugar:10,oil:5}},
  {id:'new-apple-charlotte', category:'dessert', name:'Шарлотка с яблоками', ingredients:{apple:130,egg:60,flour:40,sugar:25,butter:5}},
  {id:'new-apple-curd-baked', category:'dessert', name:'Печёное яблоко с творогом', ingredients:{apple:180,curd:80,honey:10}},
  {id:'new-apple-sourcream-baked', category:'dessert', name:'Запечённое яблоко со сметаной', ingredients:{apple:180,sourCream:30,honey:10}},
  {id:'new-sweet-rice-pudding', category:'dessert', name:'Рисовый пудинг с изюмом', ingredients:{rice:60,milk:120,egg:30,raisins:15,sugar:10,butter:5}},
  {id:'new-sweet-rice-apples', category:'dessert', name:'Сладкий рис с яблоком', ingredients:{rice:60,milk:100,apple:100,sugar:10,butter:5}},
  {id:'new-blini-curd', category:'dessert', name:'Блинчики с творогом', ingredients:{milk:100,flour:40,egg:30,oil:5,curd:100,sugar:10}},
  {id:'new-blini-apple', category:'dessert', name:'Блинчики с яблоком', ingredients:{milk:100,flour:40,egg:30,oil:5,apple:100,sugar:10}},
  {id:'new-breakfast-rice-porridge', category:'main', name:'Рисовая каша на молоке', ingredients:{rice:60,milk:200,butter:5,sugar:8,salt:1}},
  {id:'new-breakfast-buckwheat-milk', category:'main', name:'Гречневая каша на молоке', ingredients:{buckwheat:60,milk:150,butter:5,salt:1}},
  {id:'new-breakfast-buckwheat-butter', category:'main', name:'Гречневая каша со сливочным маслом', ingredients:{buckwheat:70,butter:10,salt:1}},
  {id:'new-breakfast-fried-eggs', category:'main', name:'Яичница-глазунья', ingredients:{egg:120,oil:5,salt:1}},
  {id:'new-breakfast-boiled-eggs', category:'main', name:'Варёные яйца с огурцом', ingredients:{egg:120,cucumber:100,salt:1}},
  {id:'new-breakfast-omelette-greens', category:'main', name:'Омлет с зеленью', ingredients:{egg:120,milk:80,greens:10,butter:5,salt:1}},
  {id:'new-breakfast-curd-sourcream', category:'dessert', name:'Творог со сметаной', ingredients:{curd:150,sourCream:30,sugar:5}},
  {id:'new-breakfast-rice-apple', category:'dessert', name:'Рисовая каша с яблоком', ingredients:{rice:60,milk:150,apple:80,butter:5,sugar:5}},
  {id:'new-snack-apple', category:'dessert', name:'Свежее яблоко', ingredients:{apple:180}},
  {id:'new-snack-apple-raisins', category:'dessert', name:'Яблоко с изюмом', ingredients:{apple:150,raisins:20}},
  {id:'new-snack-curd-honey', category:'dessert', name:'Творог с мёдом', ingredients:{curd:120,honey:10}},
  {id:'new-snack-curd-apple', category:'dessert', name:'Творог с яблоком', ingredients:{curd:120,apple:100}},
  {id:'new-snack-carrot-cucumber', category:'salad', name:'Морковь и огурец с соусом из сметаны', ingredients:{carrot:80,cucumber:100,sourCream:25}},
  {id:'new-snack-boiled-egg', category:'main', name:'Варёное яйцо', ingredients:{egg:60,salt:1}}
];
const BREAKFAST_RECIPES = new Set([
  'new-breakfast-rice-porridge','new-breakfast-buckwheat-milk','new-breakfast-buckwheat-butter',
  'new-breakfast-fried-eggs','new-breakfast-boiled-eggs','new-breakfast-omelette-greens',
  'new-breakfast-curd-sourcream','new-breakfast-rice-apple','new-omelette','new-tomato-eggs',
  'pancakes','curd-bake','new-syrniki','new-syrniki-raisins','new-apple-pancakes','new-curd-fritters',
  'new-blini-curd','new-blini-apple','new-curd-apple-bake','new-curd-raisins-bake',
  'new-curd-apple-cup','new-curd-raisins-cup','new-milk-noodle-soup','new-sweet-rice-pudding','new-sweet-rice-apples'
]);
const SNACK_RECIPES = new Set([
  'new-snack-apple','new-snack-apple-raisins','new-snack-curd-honey','new-snack-curd-apple',
  'new-snack-carrot-cucumber','new-snack-boiled-egg','baked-apple','new-apple-curd-baked',
  'new-apple-sourcream-baked','new-curd-apple-cup','new-curd-raisins-cup',
  'new-breakfast-curd-sourcream','new-syrniki','new-syrniki-raisins','new-curd-apple-bake',
  'new-curd-raisins-bake','new-carrot-apple-salad','new-curd-veg-salad'
]);
const recipeById = new Map(RECIPES.map(recipe => [recipe.id, recipe]));
// Даже при 28 одинаковых блюдах на 100 человек сумма остаётся точным целым.
const LEGACY_MAX_PORTION_GRAMS = Math.floor(Number.MAX_SAFE_INTEGER / (28 * 100));
const MAX_PORTION_GRAMS = Math.floor(LEGACY_MAX_PORTION_GRAMS / 3);
const peopleInput = document.querySelector('#people');
const peopleError = document.querySelector('#people-error');
const shoppingList = document.querySelector('#shopping-list');
const storageMessage = document.querySelector('#storage-message');
const savedRecipeSelect = document.getElementById('saved-recipe-select');
let state = {menuFormat:3, people:1, menu:{}, portions:{}, snackSlots:{}, customProducts:{}, customRecipes:[], haveProducts:{}, menuView:'regular', customNutrition:{}, calorieLimit:null};
let peopleValid = true;
let calorieLimitValid = true;
let storageReadOnly = false;
let ingredientSequence = 0;
const moveControls = new Map();
const moveTargets = new Map();
let activeMoveKey = null;
let dishDrag = null;
let ignoreMoveClickUntil = 0;

// Убирает лишние пробелы из названия.
function cleanName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

// Приводит название к виду, удобному для сравнения.
function nameKey(value) {
  return cleanName(value).toLocaleLowerCase('ru-RU');
}

// Проверяет, что вес задан целым числом в допустимых пределах.
function validGrams(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_PORTION_GRAMS;
}

// Проверяет, что значение является объектом и не является массивом.
function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Проверяет значения КБЖУ и основу веса продукта.
function validNutrition(value) {
  return isRecord(value) && ['kcal', 'protein', 'fat', 'carbs'].every(key => typeof value[key] === 'number' && Number.isFinite(value[key]) && value[key] >= 0) &&
    value.kcal <= 1000 && value.protein + value.fat + value.carbs <= 100 &&
    (value.basis === 'whole' || value.basis === 'edible') &&
    (value.fraction === null || (typeof value.fraction === 'number' && Number.isFinite(value.fraction) && value.fraction > 0 && value.fraction <= 1)) &&
    (value.basis !== 'whole' || value.fraction === 1);
}

// Находит идентификатор продукта по названию.
function findProduct(name, products = PRODUCTS) {
  const key = nameKey(name);
  return Object.keys(products).find(id => nameKey(products[id][0]) === key);
}

// Подбирает первый свободный идентификатор с заданным началом.
function nextId(prefix, exists) {
  let n = 1;
  while (exists(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

// Проверяет, что количество людей задано целым числом от 1 до 100.
function validPeople(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100;
}

// Показывает сообщение о сохранённых данных.
function notifyStorage(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

// Загружает и проверяет данные, сохранённые в браузере.
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return;
    const saved = JSON.parse(raw);
    if (!isRecord(saved)) throw new Error('Invalid state');
    let damaged = !validPeople(saved.people);
    if (saved.menuFormat !== undefined && ![1, 2, 3].includes(saved.menuFormat)) {
      notifyStorage('Этот формат меню пока не поддерживается. Сохранённые данные не изменены.');
      storageReadOnly = true;
      return;
    }
    const customProducts = {};
    if (saved.customProducts !== undefined && !isRecord(saved.customProducts)) damaged = true;
    if (isRecord(saved.customProducts)) {
      for (const [id, product] of Object.entries(saved.customProducts)) {
        if (!/^user-product-[1-9]\d*$/.test(id) || !Array.isArray(product) ||
            !cleanName(product[0]) || cleanName(product[0]).length > 80 ||
            !Number.isInteger(product[1]) || !GROUPS[product[1]] || findProduct(product[0])) {
          damaged = true;
          continue;
        }
        customProducts[id] = [cleanName(product[0]), product[1]];
        PRODUCTS[id] = customProducts[id];
      }
    }
    const customRecipes = [];
    if (saved.customRecipes !== undefined && !Array.isArray(saved.customRecipes)) damaged = true;
    if (Array.isArray(saved.customRecipes)) {
      for (const recipe of saved.customRecipes) {
        if (!isRecord(recipe) || typeof recipe.id !== 'string' || !/^user-recipe-[1-9]\d*$/.test(recipe.id) || recipeById.has(recipe.id) ||
            !cleanName(recipe.name) || cleanName(recipe.name).length > 100 ||
            !CATEGORIES.some(([id]) => id === recipe.category) ||
            customRecipes.some(r => r.category === recipe.category && nameKey(r.name) === nameKey(recipe.name)) ||
            !isRecord(recipe.ingredients) || !Object.keys(recipe.ingredients).length ||
            !Object.entries(recipe.ingredients).every(([id, grams]) => Object.hasOwn(PRODUCTS, id) && Number.isSafeInteger(grams) && grams > 0 && grams <= LEGACY_MAX_PORTION_GRAMS)) {
          damaged = true;
          continue;
        }
        const restored = {id:recipe.id, name:cleanName(recipe.name), category:recipe.category, ingredients:{...recipe.ingredients}};
        if (recipe.snack === true) restored.snack = true;
        if (recipe.snackNutrition !== undefined) {
          if (recipe.snack !== true || !validNutrition(recipe.snackNutrition)) { damaged = true; continue; }
          restored.snackNutrition = {...recipe.snackNutrition};
        }
        customRecipes.push(restored);
        RECIPES.push(restored);
        recipeById.set(restored.id, restored);
      }
    }
    const menu = {};
    if (!isRecord(saved.menu)) damaged = true;
    for (const [key, id] of Object.entries(isRecord(saved.menu) ? saved.menu : {})) {
      const match = /^([0-6])-(?:(breakfast|lunch|dinner)-)?(first|main|salad|dessert)$/.exec(key);
      const flexible = /^([0-6])-(?:breakfast(?:-extra-[1-9]\d*)?|snack-[1-9]\d*)$/.exec(key);
      const recipe = recipeById.get(id);
      if ((!match && !(saved.menuFormat === 3 && flexible)) || (match && saved.menuFormat !== 2 && saved.menuFormat !== 3 && match[2]) || !recipe || (match && recipe.category !== match[3])) {
        damaged = true;
        continue;
      }
      menu[key] = id;
    }
    let portions = {};
    if (saved.portions !== undefined && !isRecord(saved.portions)) damaged = true;
    if (isRecord(saved.portions)) {
      for (const [key, value] of Object.entries(saved.portions)) {
        if (!menu[key] || !Number.isInteger(value) || value < 10 || value > 300 || value % 10 !== 0) { damaged = true; continue; }
        if (value !== 100) portions[key] = value;
      }
    }
    // Прежние блюда остаются на своём дне и занимают свободные места приёмов.
    for (const key of Object.keys(menu)) {
      const old = /^([0-6])-(first|main|salad|dessert)$/.exec(key);
      if (!old) continue;
      const target = ['lunch', 'dinner', 'breakfast'].map(meal => `${old[1]}-${meal}-${old[2]}`).find(candidate => !menu[candidate]);
      if (!target) continue; // Все три места заняты: показать дополнительное блюдо внутри обеда.
      menu[target] = menu[key];
      delete menu[key];
      if (Object.hasOwn(portions, key)) { portions[target] = portions[key]; delete portions[key]; }
    }
    for (let day = 0; day < 7; day++) {
      for (const [category] of CATEGORIES) {
        const key = `${day}-breakfast-${category}`;
        if (!menu[key]) continue;
        let target = `${day}-breakfast`;
        if (menu[target]) {
          let n = 1;
          while (menu[`${day}-breakfast-extra-${n}`]) n++;
          target = `${day}-breakfast-extra-${n}`;
        }
        menu[target] = menu[key]; delete menu[key];
        if (Object.hasOwn(portions, key)) { portions[target] = portions[key]; delete portions[key]; }
      }
    }
    const snackSlots = {};
    if (saved.snackSlots !== undefined && !isRecord(saved.snackSlots)) damaged = true;
    if (isRecord(saved.snackSlots)) {
      for (const [day, ids] of Object.entries(saved.snackSlots)) {
        if (!/^[0-6]$/.test(day) || !Array.isArray(ids) || ids.length > 20 || ids.some(id => !Number.isInteger(id) || id < 1 || id > 10000) || new Set(ids).size !== ids.length) { damaged = true; continue; }
        snackSlots[day] = ids.slice();
      }
    }
    for (const key of Object.keys(menu)) {
      const snack = /^([0-6])-snack-([1-9]\d*)$/.exec(key);
      if (snack && !(snackSlots[snack[1]] || []).includes(Number(snack[2]))) {
        const ids = snackSlots[snack[1]] ||= [];
        if (ids.length < 20 && Number(snack[2]) <= 10000) ids.push(Number(snack[2]));
        else { damaged = true; delete menu[key]; delete portions[key]; }
      }
    }
    let skippedForWeight = 0;
    if (!shoppingIsSafe(menu, portions)) {
      const restoredTotals = {};
      const maxHundredths = BigInt(Number.MAX_SAFE_INTEGER) * 100n;
      for (const [key, id] of Object.entries(menu)) {
        const addition = shoppingHundredths({[key]:id}, 100, portions);
        if (Object.entries(addition).some(([product, grams]) => (restoredTotals[product] || 0n) + grams > maxHundredths)) {
          delete menu[key];
          delete portions[key];
          skippedForWeight++;
          continue;
        }
        for (const [product, grams] of Object.entries(addition)) {
          restoredTotals[product] = (restoredTotals[product] || 0n) + grams;
        }
      }
      damaged = true;
    }
    const people = validPeople(saved.people) ? saved.people : 1;
    const totals = calculateShopping(menu, people, portions);
    const haveProducts = {};
    if (saved.haveProducts !== undefined && !isRecord(saved.haveProducts)) damaged = true;
    if (isRecord(saved.haveProducts)) {
      for (const [id, grams] of Object.entries(saved.haveProducts)) {
        if (!Object.hasOwn(PRODUCTS, id) || !Number.isSafeInteger(grams) || grams <= 0) {
          damaged = true;
          continue;
        }
        if (totals[id] === grams) haveProducts[id] = grams;
      }
    }
    const customNutrition = {};
    if (saved.customNutrition !== undefined && !isRecord(saved.customNutrition)) damaged = true;
    if (isRecord(saved.customNutrition)) {
      for (const [id, value] of Object.entries(saved.customNutrition)) {
        if (!Object.hasOwn(PRODUCTS, id) || !validNutrition(value)) { damaged = true; continue; }
        customNutrition[id] = {kcal:value.kcal, protein:value.protein, fat:value.fat, carbs:value.carbs, basis:value.basis, fraction:value.fraction};
      }
    }
    const calorieLimit = saved.calorieLimit === undefined || saved.calorieLimit === null ? null : saved.calorieLimit;
    const limitIsValid = calorieLimit === null || (Number.isInteger(calorieLimit) && calorieLimit >= 1 && calorieLimit <= 100000);
    if (!limitIsValid) damaged = true;
    state = {menuFormat:3, people, menu, portions, snackSlots, customProducts, customRecipes, haveProducts, menuView:saved.menuView === 'dashboard' ? 'dashboard' : 'regular', customNutrition, calorieLimit:limitIsValid ? calorieLimit : null};
    if (damaged) notifyStorage('Часть сохранённых данных повреждена и не восстановлена. Корректные рецепты и блюда сохранены в меню. Проверь выбор перед расчётом.' +
      (skippedForWeight ? ` Пропущено выбранных блюд из-за слишком большого общего веса: ${skippedForWeight}. Их рецепты сохранены; остальные порции не изменены.` : ''));
  } catch {
    notifyStorage('Не удалось восстановить меню. Можно составить новое; оно сохранится, если хранилище браузера доступно.');
  }
}

// Сохраняет текущее меню и настройки в браузере.
function saveState() {
  reconcileHaveProducts();
  if (storageReadOnly) {
    notifyStorage('Этот формат меню пока не поддерживается. Сохранённые данные не изменены.');
    return false;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageMessage.hidden = true;
    return true;
  } catch {
    notifyStorage('Браузер не даёт сохранить меню. Расчёт работает, но после закрытия или обновления страницы изменения могут пропасть.');
    return false;
  }
}

const BUTTON_BASE = 'min-h-11 rounded-medium border border-solid font-ui text-[14px] leading-[1.4] enabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:border-outline disabled:bg-surface-container disabled:text-on-surface-variant';
const PRIMARY_BUTTON = `${BUTTON_BASE} px-[15px] py-[10px] border-primary bg-primary text-on-primary enabled:hover:bg-on-primary-container enabled:active:bg-primary enabled:active:shadow-level-1`;
const OUTLINED_BUTTON = `${BUTTON_BASE} px-[15px] py-[10px] border-outline bg-surface text-primary enabled:hover:bg-primary-container enabled:active:bg-surface-container`;

// Переключает вид меню и отмечает выбранную кнопку.
function applyMenuView() {
  document.querySelector('#week').classList.toggle('dashboard', state.menuView === 'dashboard');
  document.querySelectorAll('[data-menu-view]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.menuView === state.menuView));
  });
}

// Обновляет название и картинку блюда на кнопке.
function refreshDishButton(button, recipeId) {
  const recipe = recipeById.get(recipeId);
  button.replaceChildren();
  button.hidden = !recipe;
  if (!recipe) return;
  const image = document.createElement('img');
  image.className = 'pointer-events-none mx-auto mt-2 hidden h-[60px] w-24 max-w-full object-contain group-[.dashboard]/week:block';
  const categoryImages = {first:'vegetable-soup', main:'chicken-potato', salad:'fresh-salad', dessert:'curd-bake'};
  const imageId = recipe.id.startsWith('user-') || recipe.id.startsWith('new-') ? categoryImages[recipe.category] : recipe.id;
  image.src = `images/dishes/${imageId}.svg`;
  image.alt = '';
  image.width = 480;
  image.height = 300;
  image.draggable = false;
  const name = document.createElement('span');
  name.className = 'group-[.dashboard]/week:block group-[.dashboard]/week:p-3 group-[.dashboard]/week:font-bold group-[.dashboard]/week:leading-[1.45]';
  name.textContent = recipe.name;
  button.append(image, name);
}

// Ищет данные КБЖУ продукта в справочнике.
function nutritionSource(id, name) {
  return NUTRITION_DATA[id] || Object.values(NUTRITION_DATA).find(item => nameKey(item.label) === nameKey(name));
}

// Считает КБЖУ блюд с учётом порций и отмечает продукты без данных.
function calculateNutrition(recipes) {
  const totals = {kcal:0, protein:0, fat:0, carbs:0};
  const missing = new Set();
  for (const {recipe, portion} of recipes) {
    for (const [id, grams] of Object.entries(recipe.ingredients)) {
      const product = PRODUCTS[id];
      const nutrition = recipe.snackNutrition || state.customNutrition[id] || nutritionSource(id, product?.[0]);
      if (!nutrition || !Number.isFinite(nutrition.fraction) ||
          !['kcal', 'protein', 'fat', 'carbs'].every(key => Number.isFinite(nutrition[key]))) {
        missing.add(product?.[0] || id);
        continue;
      }
      for (const key of Object.keys(totals)) totals[key] += grams * nutrition.fraction * nutrition[key] / 100 * portion / 100;
    }
  }
  return {totals, missing:[...missing]};
}

// Показывает КБЖУ выбранного блюда на 1 человека.
function renderDishNutrition(key) {
  const block = document.getElementById(`nutrition-dish-${key}`);
  if (!block) return;
  const recipe = recipeById.get(state.menu[key]);
  block.hidden = !recipe;
  if (!recipe) { block.textContent = ''; return; }
  const {totals, missing} = calculateNutrition([{recipe, portion:state.portions[key] ?? 100}]);
  // Округляет число до 1 знака после запятой и оформляет его для вывода.
  const num = value => (Math.round(value * 10) / 10).toLocaleString('ru-RU', {maximumFractionDigits:1});
  block.textContent = `${missing.length ? 'Неполный КБЖУ: ' : 'На 1 человека: '}${Math.round(totals.kcal)} ккал · Б ${num(totals.protein)} г · Ж ${num(totals.fat)} г · У ${num(totals.carbs)} г${missing.length ? `. Нет данных: ${missing.join(', ')}.` : ''}`;
}

// Обновляет КБЖУ по приёмам пищи за выбранный день.
function renderMealNutrition(day, keys) {
  const meals = [...MEAL_TIMES, ...(state.snackSlots[day] || []).map(id => [`snack-${id}`, `Перекус ${id}`])];
  for (const [meal, label] of meals) {
    const block = document.getElementById(`nutrition-meal-${day}-${meal}`);
    if (!block) continue;
    const recipes = keys.filter(key => {
      const slot = moveSlot(key);
      return slot && (meal === 'breakfast' ? slot.meal.startsWith('breakfast') : slot.meal === meal);
    }).map(key => ({recipe:recipeById.get(state.menu[key]), portion:state.portions[key] ?? 100})).filter(item => item.recipe);
    block.replaceChildren();
    block.hidden = !recipes.length;
    if (!recipes.length) continue;
    const {totals, missing} = calculateNutrition(recipes);
    const title = document.createElement('strong');
    title.textContent = `${label}: ${missing.length ? 'неполный расчёт КБЖУ' : 'КБЖУ на 1 человека'}`;
    const values = document.createElement('p');
    // Округляет число до 1 знака после запятой и оформляет его для вывода.
    const num = value => (Math.round(value * 10) / 10).toLocaleString('ru-RU', {maximumFractionDigits:1});
    values.textContent = `${missing.length ? 'Известная часть: ' : ''}${Math.round(totals.kcal)} ккал · Б ${num(totals.protein)} г · Ж ${num(totals.fat)} г · У ${num(totals.carbs)} г`;
    block.append(title, values);
    if (missing.length) {
      const warning = document.createElement('p');
      warning.textContent = `Нет данных о составе или съедобной части: ${missing.join(', ')}.`;
      block.append(warning);
    }
  }
}

// Показывает КБЖУ за день и сравнивает калории с заданным лимитом.
function renderDayNutrition(day) {
  const keys = Object.keys(state.menu).filter(key => key.startsWith(`${day}-`));
  keys.forEach(renderDishNutrition);
  renderMealNutrition(day, keys);
  const block = document.querySelector(`#nutrition-day-${day}`);
  if (!block) return;
  const recipes = keys.map(key => {
    const recipe = recipeById.get(state.menu[key]);
    return recipe ? {recipe, portion:state.portions[key] ?? 100} : null;
  }).filter(Boolean);
  block.replaceChildren();
  if (!recipes.length) { block.hidden = true; return; }
  block.hidden = false;
  const {totals, missing} = calculateNutrition(recipes);
  const title = document.createElement('strong');
  title.textContent = missing.length ? 'КБЖУ за день: неполный расчёт' : 'КБЖУ за день на 1 человека';
  const values = document.createElement('p');
  // Округляет число до 1 знака после запятой и оформляет его для вывода.
  const num = value => (Math.round(value * 10) / 10).toLocaleString('ru-RU', {maximumFractionDigits:1});
  values.textContent = `${missing.length ? 'Известная часть: ' : ''}${Math.round(totals.kcal)} ккал · Б ${num(totals.protein)} г · Ж ${num(totals.fat)} г · У ${num(totals.carbs)} г`;
  block.append(title, values);
  if (!missing.length && calorieLimitValid && state.calorieLimit !== null) {
    const current = Math.round(totals.kcal);
    const difference = state.calorieLimit - current;
    const comparison = document.createElement('p');
    comparison.className = 'font-bold text-primary';
    comparison.textContent = `Лимит ${state.calorieLimit.toLocaleString('ru-RU')} ккал. ` +
      (difference > 0 ? `Осталось ${difference.toLocaleString('ru-RU')} ккал.` : difference < 0 ? `Превышение ${(-difference).toLocaleString('ru-RU')} ккал.` : 'Лимит достигнут.');
    block.append(comparison);
  }
  if (missing.length) {
    const warning = document.createElement('p');
    warning.textContent = `Нет данных о составе или съедобной части: ${missing.join(', ')}.`;
    block.append(warning);
  }
  const note = document.createElement('p');
  note.textContent = 'По выбранным блюдам на 1 человека; примерный расчёт по сырым ингредиентам.';
  block.append(note);
}

// Обновляет КБЖУ для всех дней недели.
function renderAllDayNutrition() {
  DAYS.forEach((_, day) => renderDayNutrition(day));
}

// Собирает карточки дней и поля выбора блюд на неделю.
function buildWeek() {
  const openMeals = new Set([...document.querySelectorAll('.meal-section[open]')].map(section => section.dataset.mealSection));
  const openDays = new Set([...document.querySelectorAll('.day[data-day-open="true"]')].map(card => card.dataset.day));
  stopDishDrag();
  activeMoveKey = null;
  moveControls.clear();
  moveTargets.clear();
  const week = document.querySelector('#week');
  week.replaceChildren();
  DAYS.forEach((day, index) => {
    const card = document.createElement('article');
    card.className = [
      'day group/day relative m-0 min-w-0 rounded-large border border-solid border-outline/60 p-[23px] shadow-level-1',
      '[@media(max-width:520px)]:p-[21px] group-[.dashboard]/week:[@media(max-width:520px)]:p-[19px]',
      'max-md:data-[day-open=false]:py-1 group-[.dashboard]/week:max-md:data-[day-open=false]:py-1',
      'group-[:not(.dashboard)]/week:[@media(min-width:1100px)]:last:col-span-2',
      '[@media(min-width:1100px)]:[&:last-child_.day-fields]:grid-cols-[1fr_1fr]',
      '[@media(min-width:1100px)]:[&:last-child_.day-fields]:gap-x-[18px] [@media(min-width:1100px)]:[&:last-child_.day-fields]:gap-y-0',
      '[&.drag-over]:bg-primary-container [&.drag-over]:outline-3 [&.drag-over]:outline-offset-2 [&.drag-over]:outline-primary',
      index >= 5 ? 'weekend bg-surface-container' : 'bg-surface',
    ].join(' ');
    card.dataset.day = String(index);
    const heading = document.createElement('div');
    heading.className = 'day-heading flex items-center justify-between md:mb-[13px] md:border-0 md:border-b md:border-solid md:border-outline/55 md:pb-[13px] group-[.dashboard]/week:md:mb-2';
    const title = document.createElement('h3');
    title.className = 'm-0 max-md:w-full font-editorial text-[21px] leading-[1.2] font-bold [@media(520px<width<=1099px)]:text-[19px] [@media(max-width:520px)]:text-[22px]';
    title.id = `day-${index}`;
    const titleText = document.createElement('span');
    titleText.className = 'hidden md:inline';
    titleText.textContent = day;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = [
      'day-toggle flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-medium border-0 bg-transparent p-0 [font:inherit] text-left text-on-surface md:hidden',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    ].join(' ');
    toggle.append(day);
    const icon = document.createElement('span');
    icon.className = "text-primary text-[24px] before:content-['+'] group-data-[day-open=true]/day:before:content-['−']";
    icon.setAttribute('aria-hidden', 'true');
    toggle.append(icon);
    const content = document.createElement('div');
    content.id = `day-content-${index}`;
    content.className = 'max-md:group-data-[day-open=false]/day:hidden';
    toggle.setAttribute('aria-controls', content.id);
    toggle.addEventListener('click', () => {
      const expanded = card.dataset.dayOpen === 'true';
      if (expanded && activeMoveKey && moveSlot(activeMoveKey)?.day === index) closeMovePanels();
      setDayExpanded(card, !expanded);
    });
    title.append(titleText, toggle);
    card.setAttribute('aria-labelledby', title.id);
    const number = document.createElement('span');
    number.className = 'hidden md:inline font-editorial text-[28px] text-primary italic';
    number.textContent = String(index + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    heading.append(title, number);
    // Добавляет поле выбора блюда с порцией и КБЖУ.
    const renderField = (container, key, mealLabel, category, labelText, legacy = false) => {
      const field = document.createElement('div');
      field.className = [
        'dish-field mt-[15px]',
        '[&.move-source]:border-primary [&.move-source]:outline-2 [&.move-source]:outline-offset-3 [&.move-source]:outline-primary',
        '[&.move-destination]:rounded-medium [&.move-destination]:border-primary [&.move-destination]:bg-primary-container',
        '[&.drag-over]:outline-3 [&.drag-over]:outline-offset-3 [&.drag-over]:outline-primary',
        'group-[.dashboard]/week:[&.move-destination]:border-primary group-[.dashboard]/week:[&.move-destination]:bg-primary-container',
        'group-[.dashboard]/week:mt-3 group-[.dashboard]/week:flex group-[.dashboard]/week:min-w-0',
        'group-[.dashboard]/week:flex-col group-[.dashboard]/week:rounded-medium group-[.dashboard]/week:border',
        'group-[.dashboard]/week:border-solid group-[.dashboard]/week:border-outline group-[.dashboard]/week:bg-surface',
        'group-[.dashboard]/week:p-3 group-[.dashboard]/week:[@media(max-width:520px)]:mt-0',
        'group-[.dashboard]/week:has-[.move-button[hidden]]:border-dashed',
        'group-[.dashboard]/week:has-[.move-button[hidden]]:bg-surface-container',
      ].join(' ');
      field.dataset.moveKey = key;
      const label = document.createElement('label');
      label.className = 'mb-[6px] block text-label font-bold tracking-[.8px] text-on-surface-variant uppercase group-[.dashboard]/week:mb-[10px]';
      label.htmlFor = key;
      label.textContent = labelText;
      const select = document.createElement('select');
      select.className = [
        'block h-11 min-h-11 cursor-pointer rounded-small border border-solid border-outline bg-surface',
        'w-full min-w-0 py-2 pr-[25px] pl-[10px] font-ui text-[13px] text-ellipsis text-on-surface',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&.chosen]:border-primary [&.chosen]:bg-primary-container [&.chosen]:text-on-primary-container',
        'group-[.dashboard]/week:order-2 group-[.dashboard]/week:mt-auto',
        'group-[.dashboard]/week:[@media(max-width:520px)]:text-[14px]',
      ].join(' ');
      select.id = key;
      select.setAttribute('aria-label', `${day}, ${mealLabel}: ${labelText.toLowerCase()}`);
      select.add(new Option('Не выбрано', ''));
      const isBreakfast = /^[0-6]-breakfast(?:-extra-[1-9]\d*)?$/.test(key);
      const isSnack = /^[0-6]-snack-[1-9]\d*$/.test(key);
      if (isBreakfast || isSnack) {
        const preferredGroup = document.createElement('optgroup');
        preferredGroup.label = isBreakfast ? 'Блюда для завтрака' : 'Идеи для перекуса';
        const otherGroup = document.createElement('optgroup');
        otherGroup.label = 'Другие блюда и свои рецепты';
        RECIPES.forEach(recipe => {
          const option = new Option(recipe.name, recipe.id);
          const preferred = (isBreakfast ? BREAKFAST_RECIPES : SNACK_RECIPES).has(recipe.id) || (isSnack && recipe.snack);
          if (preferred) preferredGroup.append(option);
          else if (isBreakfast || state.menu[key] === recipe.id) otherGroup.append(option);
        });
        select.append(preferredGroup);
        if (otherGroup.children.length) {
          if (isSnack) otherGroup.label = 'Ранее выбранное блюдо';
          select.append(otherGroup);
        }
      } else RECIPES.filter(recipe => !category || recipe.category === category).forEach(recipe => select.add(new Option(recipe.name, recipe.id)));
      if (isSnack) select.add(new Option('+ Добавить свой перекус', '__add-snack__'));
      select.value = state.menu[key] || '';
      select.classList.toggle('chosen', Boolean(select.value));
      select.addEventListener('change', () => {
        closeMovePanels();
        const oldId = state.menu[key] || '';
        if (isSnack && select.value === '__add-snack__') {
          select.value = oldId;
          document.getElementById(`${key}-own-dialog`).showModal();
          document.getElementById(`${key}-own-name`).focus();
          return;
        }
        const candidate = {...state.menu};
        if (select.value) candidate[key] = select.value;
        else delete candidate[key];
        const portions = {...state.portions};
        delete portions[key];
        if (!shoppingIsSafe(candidate, portions)) {
          select.value = oldId;
          const feedback = document.querySelector('#menu-feedback');
          feedback.textContent = 'Общий вес продуктов слишком велик. Уменьши порции или выбери другой рецепт.';
          feedback.hidden = false;
          return;
        }
        if (select.value) state.menu[key] = select.value;
        else delete state.menu[key];
        delete state.portions[key];
        select.classList.toggle('chosen', Boolean(select.value));
        refreshDishButton(dishPreview, select.value);
        refreshPortion();
        document.querySelector('#menu-feedback').hidden = true;
        saveState();
        renderShopping();
        renderDishNutrition(key);
        renderDayNutrition(index);
        if (legacy && !select.value) {
          moveControls.delete(key);
          moveTargets.delete(key);
          field.remove();
        }
      });
      field.append(label, select);
      addMoveControls(field, key, index, `${mealLabel}: ${labelText}`, card);
      const dishPreview = moveControls.get(key).button;
      const portionControls = document.createElement('div');
      portionControls.className = 'portion-controls mt-[10px] flex flex-wrap items-center gap-[6px] group-[.dashboard]/week:order-4';
      const portionText = document.createElement('span');
      portionText.className = 'portion-label w-full text-[12px] text-on-surface-variant';
      portionText.setAttribute('aria-live', 'polite');
      const minus = document.createElement('button');
      const plus = document.createElement('button');
      const reset = document.createElement('button');
      for (const button of [minus, plus, reset]) {
        button.type = 'button';
        button.className = `${BUTTON_BASE} border-outline bg-surface text-primary enabled:hover:bg-primary-container enabled:active:bg-surface-container min-w-11 px-[10px] py-[6px]`;
      }
      minus.textContent = '−'; plus.textContent = '+'; reset.textContent = '100%';
      minus.setAttribute('aria-label', `Уменьшить порцию: ${day}, ${labelText}`);
      plus.setAttribute('aria-label', `Увеличить порцию: ${day}, ${labelText}`);
      reset.setAttribute('aria-label', `Вернуть обычную порцию: ${day}, ${labelText}`);
      // Обновляет процент порции и доступность кнопок.
      function refreshPortion() {
        const value = state.portions[key] ?? 100;
        portionControls.hidden = !state.menu[key];
        portionText.textContent = `Порция ${value}%`;
        minus.disabled = value <= 10;
        plus.disabled = value >= 300;
        reset.disabled = value === 100;
      }
      // Меняет порцию блюда и обновляет расчёты.
      function setPortion(value) {
        if (!state.menu[key] || value < 10 || value > 300) return;
        const portions = {...state.portions};
        if (value === 100) delete portions[key]; else portions[key] = value;
        if (!shoppingIsSafe(state.menu, portions)) {
          const feedback = document.querySelector('#menu-feedback');
          feedback.textContent = 'Общий вес продуктов слишком велик. Уменьши порции или выбери другой рецепт.';
          feedback.hidden = false;
          return;
        }
        state.portions = portions;
        document.querySelector('#menu-feedback').hidden = true;
        refreshPortion(); saveState(); renderShopping(); renderDayNutrition(index);
      }
      minus.addEventListener('click', () => setPortion((state.portions[key] ?? 100) - 10));
      plus.addEventListener('click', () => setPortion((state.portions[key] ?? 100) + 10));
      reset.addEventListener('click', () => setPortion(100));
      portionControls.append(portionText, minus, plus, reset);
      field.append(portionControls);
      const dishNutrition = document.createElement('p');
      dishNutrition.className = 'dish-nutrition m-0 mt-2 text-[12px] leading-[1.5] wrap-anywhere text-on-surface-variant group-[.dashboard]/week:order-5';
      dishNutrition.id = `nutrition-dish-${key}`;
      field.append(dishNutrition);
      refreshPortion();
      container.append(field);
    };
    // Добавляет поля выбора блюд для нужных категорий.
    const renderFields = (container, mealId, mealLabel) => CATEGORIES.forEach(([category, labelText]) => {
      const key = mealId ? `${index}-${mealId}-${category}` : `${index}-${category}`;
      if (!mealId && !state.menu[key]) return;
      renderField(container, key, mealLabel, category, mealId ? labelText : `Дополнительное блюдо: ${labelText.toLowerCase()}`, !mealId);
    });
    const mealNutritionClasses = 'meal-nutrition mt-3 rounded-medium bg-primary-container p-[10px] text-[12px] leading-[1.5] wrap-anywhere text-on-primary-container [&>p]:m-0 [&>p]:mt-[6px]';
    const mealSections = document.createElement('div');
    mealSections.className = 'mt-3 grid gap-2';
    MEAL_TIMES.forEach(([mealId, mealLabel]) => {
      const section = document.createElement('details');
      section.className = 'meal-section min-w-0 rounded-medium border border-solid border-outline bg-surface-container px-[10px] open:pb-3';
      section.dataset.mealSection = `${index}-${mealId}`;
      section.open = openMeals.has(section.dataset.mealSection);
      const summary = document.createElement('summary');
      summary.className = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary flex min-h-11 cursor-pointer items-center font-bold before:mr-2 before:content-['+'] [details[open]>&]:before:content-['−']";
      summary.textContent = mealLabel;
      const mealFields = document.createElement('div');
      mealFields.className = [
        'day-fields grid grid-cols-[1fr] gap-0',
        'group-[.dashboard]/week:[@media(width>520px)]:grid-cols-2 group-[.dashboard]/week:[@media(width>520px)]:gap-4',
        'group-[.dashboard]/week:[@media(max-width:520px)]:gap-3',
      ].join(' ');
      if (mealId === 'breakfast') {
        renderField(mealFields, `${index}-breakfast`, mealLabel, null, 'Блюдо');
        Object.keys(state.menu).filter(key => new RegExp(`^${index}-breakfast-extra-[1-9]\\d*$`).test(key)).forEach(key => {
          renderField(mealFields, key, mealLabel, null, 'Ранее выбранное блюдо', true);
        });
      } else renderFields(mealFields, mealId, mealLabel);
      if (mealId === 'lunch') renderFields(mealFields, '', 'обед, дополнительное блюдо');
      const mealNutrition = document.createElement('div');
      mealNutrition.className = mealNutritionClasses;
      mealNutrition.id = `nutrition-meal-${index}-${mealId}`;
      mealNutrition.hidden = true;
      mealNutrition.setAttribute('aria-live', 'polite');
      section.append(summary, mealFields, mealNutrition);
      mealSections.append(section);
    });
    const snackSection = document.createElement('div');
    snackSection.className = 'mt-3 [&>button]:w-full';
    const snackList = document.createElement('div');
    snackList.className = 'snack-list';
    const addSnack = document.createElement('button');
    addSnack.type = 'button';
    addSnack.className = OUTLINED_BUTTON;
    addSnack.textContent = '+ Добавить перекус';
    addSnack.setAttribute('aria-label', `${day}: добавить перекус`);
    // Отключает добавление перекуса, когда достигнут лимит.
    function updateSnackButton() { addSnack.disabled = (state.snackSlots[index] || []).length >= 20; }
    // Добавляет в меню строку перекуса.
    function addSnackRow(id) {
      const key = `${index}-snack-${id}`;
      const row = document.createElement('div');
      row.className = 'mb-[10px] rounded-medium border border-solid border-outline bg-surface-container p-[10px] [&>button]:mt-[10px]';
      renderField(row, key, `перекус ${id}`, null, 'Перекус');
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = OUTLINED_BUTTON;
      remove.textContent = 'Убрать перекус';
      remove.setAttribute('aria-label', `${day}: убрать перекус ${id}`);
      remove.addEventListener('click', () => {
        closeMovePanels();
        state.snackSlots[index] = (state.snackSlots[index] || []).filter(n => n !== id);
        if (!state.snackSlots[index].length) delete state.snackSlots[index];
        delete state.menu[key]; delete state.portions[key];
        moveControls.delete(key); moveTargets.delete(key);
        row.remove(); updateSnackButton(); saveState(); renderShopping(); renderDayNutrition(index); addSnack.focus();
      });
      const snackNutrition = document.createElement('div');
      snackNutrition.className = mealNutritionClasses;
      snackNutrition.id = `nutrition-meal-${index}-snack-${id}`;
      snackNutrition.hidden = true;
      snackNutrition.setAttribute('aria-live', 'polite');
      row.append(createSnackEditor(key), snackNutrition, remove); snackList.append(row);
    }
    (state.snackSlots[index] || []).forEach(addSnackRow);
    addSnack.addEventListener('click', () => {
      closeMovePanels();
      const slots = state.snackSlots[index] ||= [];
      if (slots.length >= 20) return;
      let id = 1; while (slots.includes(id)) id++;
      slots.push(id); addSnackRow(id); updateSnackButton(); saveState(); renderShopping();
      document.getElementById(`${index}-snack-${id}`)?.focus();
    });
    updateSnackButton();
    snackSection.append(snackList, addSnack);
    const nutrition = document.createElement('div');
    nutrition.className = 'day-nutrition mt-[18px] rounded-medium bg-primary-container p-3 text-[13px] leading-[1.5] wrap-anywhere text-on-primary-container [&>p]:m-0 [&>p]:mt-[6px]';
    nutrition.id = `nutrition-day-${index}`;
    nutrition.setAttribute('aria-live', 'polite');
    content.append(mealSections, snackSection, nutrition);
    card.append(heading, content);
    setDayExpanded(card, openDays.has(card.dataset.day));
    week.append(card);
    renderDayNutrition(index);
  });
  applyMenuView();
}

// Меняет раскрытие дня на узком экране и обновляет состояние кнопки.
function setDayExpanded(card, expanded) {
  card.dataset.dayOpen = String(expanded);
  card.querySelector('.day-toggle').setAttribute('aria-expanded', String(expanded));
}

// Закрывает режим переноса и убирает подсветку.
function closeMovePanels() {
  stopDishDrag();
  activeMoveKey = null;
  for (const {button, field, card} of moveTargets.values()) {
    button.hidden = true;
    field.classList.remove('move-source', 'move-destination', 'drag-over');
    card.classList.remove('move-source', 'move-destination', 'drag-over');
  }
  for (const {button, panel} of moveControls.values()) {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }
  document.querySelectorAll('.meal-section').forEach(section => {
    if (section.dataset.moveOpened === 'true') {
      section.open = false;
      delete section.dataset.moveOpened;
    }
  });
}

// Определяет день, приём пищи и категорию по ключу места в меню.
function moveSlot(key) {
  const fixed = /^([0-6])-(?:(lunch|dinner)-)?(first|main|salad|dessert)$/.exec(key);
  if (fixed) return {day:Number(fixed[1]), meal:fixed[2] || 'lunch', category:fixed[3]};
  const flexible = /^([0-6])-(breakfast(?:-extra-[1-9]\d*)?|snack-[1-9]\d*)$/.exec(key);
  return flexible ? {day:Number(flexible[1]), meal:flexible[2], category:null} : null;
}

// Проверяет, подходит ли блюдо для выбранного места.
function slotAccepts(key, recipeId) {
  const slot = moveSlot(key);
  const recipe = recipeById.get(recipeId);
  return Boolean(slot && recipe && (!slot.category || slot.category === recipe.category));
}

// При обмене каждое блюдо должно подходить категории своего нового места.
// Создаёт копию меню после переноса, замены или обмена блюд.
function createMovedMenu(menu, sourceKey, targetKey, mode = 'swap') {
  if (!['swap', 'replace'].includes(mode) || sourceKey === targetKey || !moveSlot(sourceKey) ||
      !slotAccepts(targetKey, menu[sourceKey])) return null;
  const targetId = menu[targetKey];
  if (targetId && mode === 'swap' && !slotAccepts(sourceKey, targetId)) return null;
  const next = {...menu, [targetKey]:menu[sourceKey]};
  if (targetId && mode === 'swap') next[sourceKey] = targetId;
  else delete next[sourceKey];
  return next;
}

// Переносит размеры порций вместе с блюдами.
function createMovedPortions(portions, sourceKey, targetKey, targetOccupied, mode) {
  const sourcePortion = portions[sourceKey] ?? 100;
  const targetPortion = portions[targetKey] ?? 100;
  const next = {...portions};
  delete next[sourceKey];
  delete next[targetKey];
  if (sourcePortion !== 100) next[targetKey] = sourcePortion;
  if (targetOccupied && mode === 'swap' && targetPortion !== 100) next[sourceKey] = targetPortion;
  return next;
}

// Подбирает подходящее место для переноса блюда на другой день.
function defaultMoveTarget(sourceKey, day) {
  const source = moveSlot(sourceKey);
  if (!source || source.day === day) return null;
  const samePlace = sourceKey.replace(/^[0-6]-/, `${day}-`);
  const candidates = [samePlace, ...moveTargets.keys()];
  return candidates.find(key => moveSlot(key)?.day === day && moveTargets.has(key) &&
    createMovedMenu(state.menu, sourceKey, key, 'replace')) || null;
}

// Добавляет кнопки и панель для переноса блюда.
function addMoveControls(field, key, sourceDay, labelText, card) {
  const destination = document.createElement('button');
  destination.type = 'button';
  destination.className = `${BUTTON_BASE} border-outline bg-surface text-primary enabled:hover:bg-primary-container enabled:active:bg-surface-container w-full min-w-0 max-w-full p-2 text-left font-bold whitespace-normal wrap-anywhere group-[.dashboard]/week:order-0`;
  destination.textContent = `Сюда: ${labelText}`;
  destination.setAttribute('aria-label', `Перенести сюда: ${DAYS[sourceDay]}, ${labelText}`);
  destination.hidden = true;
  destination.addEventListener('click', () => moveControls.get(activeMoveKey)?.chooseTarget(key));
  moveTargets.set(key, {button:destination, field, card, label:`${DAYS[sourceDay]}, ${labelText}`});
  const button = document.createElement('button');
  button.type = 'button';
  button.className = [
    OUTLINED_BUTTON,
    "move-button mt-2 w-full touch-none select-none text-left whitespace-normal wrap-anywhere enabled:[&.move-button]:cursor-grab before:content-['⠿_']",
    '[&.dragging]:opacity-60 enabled:[&.move-button.dragging]:cursor-grabbing',
    'group-[.dashboard]/week:order-1 group-[.dashboard]/week:mt-0 group-[.dashboard]/week:mb-3',
    'group-[.dashboard]/week:block group-[.dashboard]/week:overflow-hidden group-[.dashboard]/week:border-0 group-[.dashboard]/week:bg-primary-container',
    'group-[.dashboard]/week:p-0 group-[.dashboard]/week:text-on-primary-container group-[.dashboard]/week:before:content-none',
    'group-[.dashboard]/week:enabled:hover:bg-surface-container group-[.dashboard]/week:enabled:active:bg-primary-container',
  ].join(' ');
  refreshDishButton(button, state.menu[key]);
  button.title = 'Зажми блюдо и перетащи на другое место. Или нажми и выбери место кнопкой «Сюда».';
  button.setAttribute('aria-label', `Перетащить блюдо: ${DAYS[sourceDay]}, ${labelText}`);
  button.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('div');
  panel.id = `move-panel-${key}`;
  panel.className = 'mt-[10px] rounded-medium border border-solid border-outline bg-surface-container p-3 group-[.dashboard]/week:order-3';
  panel.hidden = true;
  button.setAttribute('aria-controls', panel.id);
  const preview = document.createElement('p');
  preview.className = 'my-3 text-[13px] leading-[1.6] wrap-anywhere text-on-surface';
  preview.setAttribute('role', 'status');
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = PRIMARY_BUTTON;
  confirm.textContent = 'Обменять местами';
  confirm.hidden = true;
  const replace = document.createElement('button');
  replace.type = 'button';
  replace.className = OUTLINED_BUTTON;
  replace.textContent = 'Заменить';
  replace.hidden = true;
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = OUTLINED_BUTTON;
  cancel.textContent = 'Отмена';
  const actions = document.createElement('div');
  actions.className = 'flex flex-col gap-2 [&>button]:w-full [&>button]:whitespace-normal [&>button]:wrap-anywhere';
  actions.append(replace, confirm, cancel);
  panel.append(preview, actions);
  field.append(destination, button, panel);
  moveControls.set(key, {button, panel, chooseTarget, startMove});
  let expected = null;

  // Выбирает место переноса и предлагает действие, если оно занято.
  function chooseTarget(targetKey) {
    if (activeMoveKey !== key || !moveTargets.has(targetKey) ||
        !createMovedMenu(state.menu, key, targetKey, 'replace')) return;
    expected = {sourceId:state.menu[key], targetId:state.menu[targetKey], targetKey};
    if (!expected.targetId) {
      finishMove();
      return;
    }
    const canSwap = Boolean(createMovedMenu(state.menu, key, targetKey));
    preview.textContent = `${moveTargets.get(key).label}: «${recipeById.get(expected.sourceId).name}». ${moveTargets.get(targetKey).label}: «${recipeById.get(expected.targetId).name}». ` +
      (canSwap ? 'Выбери замену или обмен. ' : 'Обмен недоступен: встречное блюдо не подходит категории исходного места. ') +
      'При замене исходное место очистится, прежнее блюдо целевого места уйдёт из меню, закупка пересчитается.';
    panel.hidden = false;
    confirm.hidden = !canSwap;
    replace.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    (canSwap ? confirm : replace).focus();
  }

  // Сохраняет перенос, замену или обмен блюд и обновляет страницу.
  function finishMove(mode = 'swap') {
    if (activeMoveKey !== key || !expected) return;
    if (state.menu[key] !== expected.sourceId || state.menu[expected.targetKey] !== expected.targetId) {
      chooseTarget(expected.targetKey);
      return;
    }
    const next = createMovedMenu(state.menu, key, expected.targetKey, mode);
    if (!next) return;
    const nextPortions = createMovedPortions(state.portions, key, expected.targetKey, Boolean(expected.targetId), mode);
    if (!shoppingIsSafe(next, nextPortions)) {
      preview.textContent = 'Общий вес продуктов слишком велик. Уменьши порции или выбери другой рецепт.';
      panel.hidden = false;
      return;
    }
    state.menu = next;
    state.portions = nextPortions;
    const saved = saveState();
    const replaced = Boolean(expected.targetId) && mode === 'replace';
    const sourceLabel = moveTargets.get(key).label;
    const targetLabel = moveTargets.get(expected.targetKey).label;
    const text = replaced ? `Блюдо заменено: ${sourceLabel} → ${targetLabel}. Исходное место очищено.` : expected.targetId ? `Блюда поменялись местами: ${sourceLabel} ↔ ${targetLabel}.` : `Блюдо перенесено: ${sourceLabel} → ${targetLabel}.`;
    const targetKey = expected.targetKey;
    closeMovePanels();
    const targetField = document.getElementById(targetKey);
    const targetSection = targetField?.closest('.meal-section');
    if (targetSection) targetSection.open = true;
    const targetCard = targetField?.closest('.day');
    if (targetCard) setDayExpanded(targetCard, true);
    buildWeek();
    renderShopping();
    const feedback = document.querySelector('#menu-feedback');
    feedback.textContent = `${text} ${replaced ? 'Закупка на неделю пересчитана.' : 'Закупка на неделю не изменилась.'}${saved ? '' : ' Изменение действует только в текущем окне: сохранить его в браузере не удалось.'}`;
    feedback.hidden = false;
    document.getElementById(targetKey)?.focus();
  }

  // Включает режим переноса и отмечает доступные места.
  function startMove(dragging = false) {
    closeMovePanels();
    if (!state.menu[key]) return;
    activeMoveKey = key;
    expected = null;
    confirm.hidden = true;
    replace.hidden = true;
    preview.textContent = 'Выбери место кнопкой «Сюда». Если оно занято, появятся замена и доступный обмен.';
    panel.hidden = dragging;
    button.setAttribute('aria-expanded', String(!dragging));
    for (const [targetKey, target] of moveTargets) {
      const available = Boolean(createMovedMenu(state.menu, key, targetKey, 'replace'));
      target.button.hidden = dragging || !available;
      target.field.classList.toggle('move-source', targetKey === key);
      target.field.classList.toggle('move-destination', available);
    }
    document.querySelectorAll('.meal-section').forEach(section => {
      if (!dragging && !section.open) {
        section.dataset.moveOpened = 'true';
        section.open = true;
      }
    });
  }
  button.addEventListener('click', () => {
    if (Date.now() < ignoreMoveClickUntil) return;
    if (activeMoveKey === key) closeMovePanels();
    else startMove();
  });
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    closeMovePanels();
    dishDrag = {key, pointerId:event.pointerId, button, x:event.clientX, y:event.clientY,
      startX:event.clientX, startY:event.clientY, started:false, targetKey:null, frame:null};
  });
  button.addEventListener('dragstart', event => event.preventDefault());
  cancel.addEventListener('click', () => {
    closeMovePanels();
    button.focus();
  });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMovePanels();
      button.focus();
    }
  });
  confirm.addEventListener('click', () => finishMove('swap'));
  replace.addEventListener('click', () => finishMove('replace'));
}

// Завершает перетаскивание и убирает подсветку.
function stopDishDrag() {
  if (!dishDrag) return;
  const drag = dishDrag;
  dishDrag = null;
  if (drag.frame !== null) cancelAnimationFrame(drag.frame);
  if (drag.button.hasPointerCapture(drag.pointerId)) drag.button.releasePointerCapture(drag.pointerId);
  drag.button.classList.remove('dragging');
  for (const {card, field} of moveTargets.values()) {
    card.classList.remove('drag-over');
    field.classList.remove('drag-over');
  }
}

// Находит и подсвечивает место под перетаскиваемым блюдом.
function updateDragTarget() {
  const drag = dishDrag;
  if (!drag?.started) return;
  const element = document.elementFromPoint(drag.x, drag.y);
  const field = element?.closest('.dish-field');
  const meal = element?.closest('.meal-section')?.dataset.mealSection;
  const card = element?.closest('.day');
  const category = recipeById.get(state.menu[drag.key])?.category;
  const key = field?.dataset.moveKey || (meal ? (meal.endsWith('-breakfast') ? meal : `${meal}-${category}`) : null);
  drag.targetKey = key && moveTargets.has(key)
    ? (createMovedMenu(state.menu, drag.key, key, 'replace') ? key : null)
    : card ? defaultMoveTarget(drag.key, Number(card.dataset.day)) : null;
  for (const target of moveTargets.values()) {
    target.field.classList.remove('drag-over');
    target.card.classList.remove('drag-over');
  }
  const target = moveTargets.get(drag.targetKey);
  if (target) (key ? target.field : target.card).classList.add('drag-over');
}

// Прокручивает страницу у краёв экрана при перетаскивании.
function scrollWhileDragging() {
  const drag = dishDrag;
  if (!drag?.started) return;
  const edge = 70;
  const step = drag.y < edge ? -12 : drag.y > window.innerHeight - edge ? 12 : 0;
  if (step) window.scrollBy(0, step);
  updateDragTarget();
  drag.frame = requestAnimationFrame(scrollWhileDragging);
}

// Отслеживает движение указателя и запускает перетаскивание блюда.
function moveDishPointer(event) {
  let drag = dishDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (!drag.started) {
    if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 6) return;
    // startMove закрывает прежний режим, поэтому восстанавливаем текущий жест.
    moveControls.get(drag.key).startMove(true);
    dishDrag = drag;
    drag.started = true;
    drag.button.setPointerCapture(drag.pointerId);
    drag.button.classList.add('dragging');
    drag.frame = requestAnimationFrame(scrollWhileDragging);
  }
  event.preventDefault();
  updateDragTarget();
}

// Обрабатывает отпускание указателя или отмену перетаскивания.
function finishDishPointer(event) {
  const drag = dishDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  if (!drag.started) {
    stopDishDrag();
    return;
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
  updateDragTarget();
  const targetKey = drag.targetKey;
  ignoreMoveClickUntil = Date.now() + 400;
  stopDishDrag();
  if (targetKey === null || event.type === 'pointercancel') closeMovePanels();
  else moveControls.get(drag.key)?.chooseTarget(targetKey);
}

// Суммирует вес каждого продукта в сотых долях грамма.
function shoppingHundredths(menu, people, portions) {
  const totals = {};
  for (const [key, id] of Object.entries(menu)) {
    const recipe = recipeById.get(id);
    if (!recipe) continue;
    for (const [product, grams] of Object.entries(recipe.ingredients)) {
      totals[product] = (totals[product] || 0n) + BigInt(grams) * BigInt(people) * BigInt(portions[key] ?? 100);
    }
  }
  return totals;
}

// Проверяет, что общий вес можно точно представить целым числом.
function shoppingIsSafe(menu, portions) {
  return Object.values(shoppingHundredths(menu, 100, portions)).every(value => (value + 99n) / 100n <= BigInt(Number.MAX_SAFE_INTEGER));
}

// Считает общий вес продуктов и округляет его вверх до целых граммов.
function calculateShopping(menu, people, portions = state.portions) {
  const totals = shoppingHundredths(menu, people, portions);
  return Object.fromEntries(Object.entries(totals).map(([id, value]) => [id, Number((value + 99n) / 100n)]));
}

// Отметка относится к полному весу продукта, а не только к его названию.
// Снимает отметки с продуктов, которые исчезли из списка или изменили вес.
function reconcileHaveProducts(totals = calculateShopping(state.menu, state.people)) {
  if (!peopleValid) return false;
  if (!isRecord(state.haveProducts)) state.haveProducts = {};
  let changed = false;
  for (const [id, grams] of Object.entries(state.haveProducts)) {
    if (!Object.hasOwn(totals, id) || totals[id] !== grams) {
      delete state.haveProducts[id];
      changed = true;
    }
  }
  return changed;
}

// Обновляет счётчик продуктов, которые осталось купить.
function updateShoppingCount(totals) {
  exportFeedback();
  const total = Object.keys(totals).length;
  const have = Object.entries(totals).filter(([id, grams]) => state.haveProducts[id] === grams).length;
  const counter = document.querySelector('#shopping-count');
  counter.hidden = total === 0 || !peopleValid;
  counter.textContent = total && have === total ? 'Всё есть — можно готовить' : `Осталось купить: ${total - have} из ${total} продуктов`;
  document.querySelector('#shopping-status').textContent = `${counter.textContent}. Количество людей: ${state.people}.`;
}

// Показывает сообщение вместо пустого списка покупок.
function showEmpty(message) {
  const box = document.createElement('div');
  box.className = 'empty-state rounded-large border border-dashed border-outline bg-surface-container px-6 py-[38px] text-center [@media(max-width:520px)]:px-[18px] [@media(max-width:520px)]:py-[30px]';
  const icon = document.createElement('span');
  icon.className = 'mx-auto mb-[14px] block text-[28px] text-primary';
  icon.textContent = '◇';
  icon.setAttribute('aria-hidden', 'true');
  const text = document.createElement('p');
  text.className = 'm-0 text-body leading-[1.6]';
  text.textContent = message;
  box.append(icon, text);
  shoppingList.append(box);
  document.querySelector('#shopping-status').textContent = message;
}

// Выводит список покупок по категориям с весом и отметками.
function renderShopping() {
  exportFeedback();
  const count = Object.keys(state.menu).length;
  const legacyCount = Object.keys(state.menu).filter(key => /^\d-(?:first|main|salad|dessert|breakfast-extra-[1-9]\d*)$/.test(key)).length;
  const snackCount = Object.values(state.snackSlots).reduce((sum, ids) => sum + ids.length, 0);
  document.querySelector('#meal-count').textContent = `Выбрано блюд: ${count} из ${63 + legacyCount + snackCount}`;
  shoppingList.replaceChildren();
  document.querySelector('#shopping-count').hidden = true;
  if (!peopleValid) {
    showEmpty('Введи корректное количество людей, чтобы рассчитать закупку.');
    return;
  }
  const totals = calculateShopping(state.menu, state.people);
  if (reconcileHaveProducts(totals)) saveState();
  if (!count) {
    showEmpty('Выбери блюда — здесь появится список покупок');
    return;
  }
  const grid = document.createElement('div');
  grid.className = 'shopping-grid grid grid-cols-2 gap-[18px] [@media(max-width:520px)]:grid-cols-1';
  GROUP_ORDER.forEach(groupIndex => {
    const group = GROUPS[groupIndex];
    const entries = Object.entries(totals).filter(([id]) => PRODUCTS[id][1] === groupIndex).sort(([a], [b]) => PRODUCTS[a][0].localeCompare(PRODUCTS[b][0], 'ru'));
    if (!entries.length) return;
    const section = document.createElement('section');
    section.className = 'product-group rounded-large border border-solid border-outline bg-surface p-[22px] shadow-level-1';
    const title = document.createElement('h3');
    title.className = 'm-0 mb-[15px] font-editorial text-[22px] font-bold';
    title.textContent = group;
    const list = document.createElement('ul');
    list.className = 'm-0 list-none p-0';
    entries.forEach(([id, grams]) => {
      const item = document.createElement('li');
      item.className = 'group/item flex items-center justify-between gap-[14px] border-0 border-t border-solid border-outline/45 py-3 text-[14px] leading-[1.5]';
      item.dataset.product = id;
      const label = document.createElement('label');
      label.className = 'product-check flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-[10px]';
      const checkbox = document.createElement('input');
      checkbox.className = 'm-0 size-5 flex-[0_0_20px] cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
      checkbox.type = 'checkbox';
      checkbox.checked = state.haveProducts[id] === grams;
      checkbox.setAttribute('aria-label', `Уже есть: ${PRODUCTS[id][0]}`);
      const copy = document.createElement('span');
      copy.className = 'min-w-0 wrap-anywhere';
      const name = document.createElement('span');
      name.className = 'product-name block group-[.product-have]/item:text-on-surface-variant group-[.product-have]/item:line-through';
      name.textContent = PRODUCTS[id][0];
      const status = document.createElement('span');
      status.className = 'product-have-status block text-[12px] text-primary';
      status.textContent = 'Уже есть';
      status.hidden = !checkbox.checked;
      copy.append(name, status);
      label.append(checkbox, copy);
      item.classList.toggle('product-have', checkbox.checked);
      checkbox.addEventListener('change', () => {
        if (!peopleValid || calculateShopping(state.menu, state.people)[id] !== grams) {
          renderShopping();
          return;
        }
        if (checkbox.checked) state.haveProducts[id] = grams;
        else delete state.haveProducts[id];
        item.classList.toggle('product-have', checkbox.checked);
        status.hidden = !checkbox.checked;
        saveState();
        updateShoppingCount(calculateShopping(state.menu, state.people));
      });
      const weight = document.createElement('span');
      weight.className = 'product-weight font-bold whitespace-nowrap tabular-nums';
      weight.textContent = `${grams.toLocaleString('ru-RU')} г`;
      item.append(label, weight);
      list.append(item);
    });
    section.append(title, list);
    grid.append(section);
  });
  shoppingList.append(grid);
  updateShoppingCount(totals);
}

// Собирает для PDF продукты, которые осталось купить.
function shoppingForExport() {
  if (!peopleValid) throw new Error('Введи корректное количество людей, чтобы сохранить список.');
  const totals = calculateShopping(state.menu, state.people);
  if (!Object.keys(totals).length) throw new Error('Выбери блюда — затем можно будет сохранить список покупок.');
  const groups = GROUP_ORDER.map(index => ({
    name: GROUPS[index],
    products: Object.entries(totals)
      .filter(([id, grams]) => PRODUCTS[id][1] === index && state.haveProducts[id] !== grams)
      .sort(([a], [b]) => PRODUCTS[a][0].localeCompare(PRODUCTS[b][0], 'ru'))
      .map(([id, grams]) => ({name: PRODUCTS[id][0], grams}))
  })).filter(group => group.products.length);
  if (!groups.length) throw new Error('Всё есть — список покупок пуст');
  return {people: state.people, groups, count: groups.reduce((sum, group) => sum + group.products.length, 0)};
}

// Разбиваем даже длинное слово, чтобы введённые названия не выходили за поля.
// Разбивает текст на строки по доступной ширине в PDF.
function wrapPdfText(context, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const character of text) {
    const next = line + character;
    if (line && context.measureText(next).width > maxWidth) {
      const space = line.lastIndexOf(' ');
      if (space > 0) {
        lines.push(line.slice(0, space));
        line = line.slice(space + 1) + character;
      } else {
        lines.push(line);
        line = character;
      }
    } else line = next;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// Стандартный PDF: каждая страница содержит локально нарисованное изображение.
// Системный шрифт на canvas сохраняет кириллицу без внешних шрифтов и библиотек.
// Собирает PDF из изображений страниц.
function pdfFromImages(images, width, height) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;
  // Добавляет байты в PDF и обновляет общий размер.
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  }
  // Записывает объект PDF и запоминает его позицию в файле.
  function object(number, content) {
    offsets[number] = length;
    append(`${number} 0 obj\n${content}\nendobj\n`);
  }
  append('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  images.forEach((bytes, index) => {
    const page = 3 + index * 3;
    object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Image ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`);
    const drawing = 'q\n595.28 0 0 841.89 0 0 cm\n/Image Do\nQ\n';
    object(page + 1, `<< /Length ${encoder.encode(drawing).length} >>\nstream\n${drawing}endstream`);
    offsets[page + 2] = length;
    append(`${page + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    append(bytes);
    append('\nendstream\nendobj\n');
  });
  const xref = length;
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10, '0')} 00000 n \n`));
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, {type: 'application/pdf'});
}

// Рисует страницы списка покупок и собирает из них PDF.
function createShoppingPdf(data, date = new Date()) {
  const width = 1240;
  const height = 1754;
  const margin = 88;
  const bottom = height - 110;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Браузер не смог создать PDF. Попробуй открыть страницу в другом браузере.');
  const images = [];
  let y;
  // Рисует текст на странице PDF с заданным размером и цветом.
  function text(value, x, baseline, size = 27, bold = false, color = '#283e32') {
    context.fillStyle = color;
    context.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
    context.textAlign = 'left';
    context.fillText(value, x, baseline);
  }
  // Готовит новую страницу PDF и рисует её заголовок.
  function startPage() {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    text('МЕНЮ ДОМА / ПОКУПКИ', margin, 94, 21, true, '#3c6049');
    text('Список покупок на неделю', margin, 162, 44, true);
    text(`${date.toLocaleDateString('ru-RU')}   ·   Людей: ${data.people}   ·   Позиций: ${data.count}`, margin, 214, 24, false, '#687469');
    y = 280;
  }
  // Добавляет подпись и номер страницы, затем сохраняет её как изображение.
  function finishPage() {
    text('Вес продуктов до приготовления. Все количества в граммах.', margin, height - 65, 20, false, '#687469');
    text(`Стр. ${images.length + 1}`, width - margin - 95, height - 65, 20, false, '#687469');
    const encoded = atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]);
    images.push(Uint8Array.from(encoded, char => char.charCodeAt(0)));
  }
  // Рисует заголовок категории продуктов на странице PDF.
  function category(name, continued = false) {
    context.fillStyle = '#e9eddf';
    context.fillRect(margin, y, width - margin * 2, 58);
    text(name + (continued ? ' (продолжение)' : ''), margin + 18, y + 38, 29, true);
    y += 78;
  }
  startPage();
  for (const group of data.groups) {
    // Место для заголовка категории и первой строки продукта.
    context.font = 'bold 27px Arial, sans-serif';
    const firstWeightWidth = context.measureText(`${group.products[0].grams.toLocaleString('ru-RU')} г`).width;
    context.font = '27px Arial, sans-serif';
    const firstLines = wrapPdfText(context, group.products[0].name, width - margin * 2 - firstWeightWidth - 70);
    const firstRowHeight = Math.max(58, firstLines.length * 36 + 22);
    if (y + 78 + firstRowHeight > bottom) { finishPage(); startPage(); }
    category(group.name);
    for (const product of group.products) {
      const weight = `${product.grams.toLocaleString('ru-RU')} г`;
      context.font = 'bold 27px Arial, sans-serif';
      const weightWidth = context.measureText(weight).width;
      context.font = '27px Arial, sans-serif';
      const lines = wrapPdfText(context, product.name, width - margin * 2 - weightWidth - 70);
      const rowHeight = Math.max(58, lines.length * 36 + 22);
      if (y + rowHeight > bottom) {
        finishPage(); startPage(); category(group.name, true);
      }
      // Названия ограничены формой; перенос по строкам также защищает
      // от необычно широких символов в собственных продуктах.
      lines.forEach((line, index) => {
        if (y + 47 > bottom) {
          finishPage(); startPage(); category(group.name, true);
        }
        text(line, margin + 18, y + 32);
        if (index === 0) text(weight, width - margin - 18 - weightWidth, y + 32, 27, true);
        y += 36;
      });
      y += 22;
      context.fillStyle = '#dedfd3';
      context.fillRect(margin, y - 10, width - margin * 2, 1);
    }
    y += 20;
  }
  finishPage();
  canvas.width = canvas.height = 0;
  const day = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  return {blob: pdfFromImages(images, width, height), name: `spisok-pokupok-${day}.pdf`};
}

// Показывает или скрывает сообщение о скачивании и отправке PDF.
function exportFeedback(message = '') {
  const feedback = document.querySelector('#export-feedback');
  feedback.textContent = message;
  feedback.hidden = !message;
}

// Создаёт PDF списка покупок и запускает скачивание.
function downloadShoppingPdf() {
  try {
    const {blob, name} = createShoppingPdf(shoppingForExport());
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    // Не освобождаем URL до того, как браузер успеет начать скачивание.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    exportFeedback('PDF подготовлен для скачивания. Если он открылся в просмотре, выбери «Поделиться» → «Сохранить в Файлы». Для WhatsApp прикрепи скачанный PDF как документ.');
  } catch (error) {
    exportFeedback(error.message || 'Не удалось создать PDF. Попробуй ещё раз.');
  }
}

// Создаёт PDF списка покупок и открывает системное меню отправки.
async function shareShoppingPdf() {
  const button = document.querySelector('#share-pdf');
  if (button.disabled) return;
  exportFeedback();
  try {
    const data = shoppingForExport();
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function' || typeof File !== 'function') {
      exportFeedback('Здесь передача файлов недоступна. Нажми «Скачать PDF» и прикрепи файл в WhatsApp как документ.');
      return;
    }
    const {blob, name} = createShoppingPdf(data);
    const file = new File([blob], name, {type: 'application/pdf'});
    if (!navigator.canShare({files: [file]})) {
      exportFeedback('Браузер не поддерживает передачу PDF. Нажми «Скачать PDF» и прикрепи файл в WhatsApp как документ.');
      return;
    }
    button.disabled = true;
    // До share нет await: сохраняем активацию от нажатия пользователя.
    await navigator.share({files: [file], title: 'Список покупок на неделю'});
  } catch (error) {
    if (error.name !== 'AbortError') {
      exportFeedback(error.name === 'NotAllowedError' || error.name === 'DataError' || error.name === 'TypeError'
        ? 'Не удалось открыть отправку PDF. Нажми «Скачать PDF» и прикрепи файл в WhatsApp как документ.'
        : error.message || 'Не удалось создать PDF. Попробуй ещё раз.');
    }
  } finally {
    button.disabled = false;
  }
}

// Заполняет справочник блюд и их ингредиентов.
function buildRecipeReference() {
  const reference = document.querySelector('#recipe-reference');
  reference.replaceChildren();
  RECIPES.forEach(recipe => {
    const title = document.createElement('h3');
    title.textContent = `${recipe.name} · на 1 порцию`;
    const ingredients = document.createElement('p');
    ingredients.textContent = Object.entries(recipe.ingredients).map(([id, grams]) => `${PRODUCTS[id][0]} — ${grams} г`).join('; ') + '.';
    reference.append(title, ingredients);
  });
}

// Сначала проверяем всю форму. Каталог меняется только после успешной проверки.
// Проверяет поля формы и подготавливает данные нового рецепта.
function prepareCustomRecipe(name, category, rows) {
  const errors = {name:'', category:'', form:'', rows:[]};
  name = cleanName(name);
  if (!name || name.length > 100) errors.name = 'Введи название блюда от 1 до 100 символов.';
  else if (RECIPES.some(r => r.category === category && nameKey(r.name) === nameKey(name))) errors.name = 'Блюдо с таким названием уже есть в этой категории.';
  if (!CATEGORIES.some(([id]) => id === category)) errors.category = 'Выбери категорию блюда.';
  if (!rows.length) errors.form = 'Добавь хотя бы 1 ингредиент.';
  const products = {...PRODUCTS};
  const newProducts = {};
  const ingredients = {};
  rows.forEach((row, index) => {
    const productName = cleanName(row.name);
    const grams = Number(row.grams);
    let id = findProduct(productName, products);
    const error = {name:'', group:'', grams:''};
    if (!productName || productName.length > 80) error.name = 'Введи название продукта от 1 до 80 символов.';
    if (String(row.grams).trim() === '' || !validGrams(grams)) error.grams = `Введи целое число граммов от 1 до ${MAX_PORTION_GRAMS.toLocaleString('ru-RU')}.`;
    const group = row.group === '' ? -1 : Number(row.group);
    if (!id && (!Number.isInteger(group) || !GROUPS[group])) error.group = 'Для нового продукта выбери категорию закупки.';
    if (!Object.values(error).some(Boolean)) {
      if (!id) {
        id = nextId('user-product-', key => Object.hasOwn(products, key));
        products[id] = [productName, group];
        newProducts[id] = products[id];
      }
      const total = (ingredients[id] || 0) + grams;
      if (!validGrams(total)) error.grams = 'Суммарный вес этого продукта слишком большой. Уменьши количество.';
      else ingredients[id] = total;
    }
    errors.rows[index] = error;
  });
  const valid = !errors.name && !errors.category && !errors.form && errors.rows.every(row => !Object.values(row).some(Boolean));
  return {valid, errors, newProducts, recipe:{id:nextId('user-recipe-', id => recipeById.has(id)), name, category, ingredients}};
}

// Свой перекус — обычный рецепт из одного продукта; заданные здесь КБЖУ относятся только к нему.
// Создаёт окно для ввода своего перекуса и его КБЖУ.
function createSnackEditor(key) {
  const editor = document.createElement('dialog');
  editor.id = `${key}-own-dialog`;
  editor.className = [
    'snack-editor max-h-[calc(100dvh-32px)] w-[min(440px,calc(100%-32px))] min-w-0 overflow-y-auto',
    'rounded-large border border-solid border-outline bg-surface p-5 text-on-surface backdrop:bg-on-surface/45',
    '[&_button]:min-h-11 [&_button]:whitespace-normal',
  ].join(' ');
  const summary = document.createElement('h3');
  summary.className = 'm-0 mb-3 text-[20px]';
  summary.id = `${key}-own-title`;
  summary.textContent = 'Добавить свой перекус';
  editor.setAttribute('aria-labelledby', summary.id);
  editor.addEventListener('close', () => document.getElementById(key)?.focus());
  const form = document.createElement('form');
  form.className = 'grid min-w-0 gap-[10px] py-[10px]';
  form.noValidate = true;
  const inputs = {};
  // Добавляет поле ввода с подписью в форму перекуса.
  function field(id, label, type = 'text') {
    const input = document.createElement('input');
    input.id = `${key}-own-${id}`;
    input.type = type;
    if (type === 'text') input.maxLength = 80;
    inputs[id] = input;
    createRecipeField(label, input, form);
    return input;
  }
  const name = field('name', 'Название продукта или перекуса');
  name.placeholder = 'Например, Сникерс';
  name.setAttribute('list', 'product-options');
  const group = document.createElement('select');
  group.id = `${key}-own-group`;
  GROUP_ORDER.forEach(id => group.add(new Option(GROUPS[id], String(id))));
  group.value = '3';
  createRecipeField('Категория закупки', group, form);
  name.addEventListener('input', () => {
    const id = findProduct(name.value);
    group.disabled = Boolean(id);
    if (id) group.value = String(PRODUCTS[id][1]);
    else if (group.dataset.existing === 'true') group.value = '3';
    group.dataset.existing = String(Boolean(id));
  });
  const grams = field('grams', 'Вес 1 порции, г', 'number');
  grams.min = '1'; grams.max = String(MAX_PORTION_GRAMS); grams.step = '1'; grams.inputMode = 'numeric';
  const hint = document.createElement('p');
  hint.className = 'm-0 mb-4 text-[13px] leading-[1.6] text-on-surface-variant wrap-anywhere';
  hint.textContent = 'КБЖУ на 100 г указанного веса — по желанию. Заполни все 4 значения или оставь все пустыми: используем справочник, если продукт известен. Эти значения относятся только к этому перекусу.';
  form.append(hint);
  for (const [id, label] of [['kcal','Ккал на 100 г'], ['protein','Белки, г'], ['fat','Жиры, г'], ['carbs','Углеводы, г']]) {
    field(id, label).inputMode = 'decimal';
  }
  const submit = document.createElement('button');
  submit.type = 'submit'; submit.className = PRIMARY_BUTTON;
  submit.textContent = 'Сохранить и выбрать';
  const error = document.createElement('p');
  error.className = 'my-4 wrap-anywhere text-error'; error.setAttribute('role', 'alert'); error.hidden = true;
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = OUTLINED_BUTTON;
  cancel.textContent = 'Отмена';
  cancel.addEventListener('click', () => editor.close());
  form.append(submit, cancel, error);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = prepareCustomRecipe(name.value, 'dessert', [{name:name.value, group:group.value, grams:grams.value}]);
    setFieldError(name, result.errors.name || result.errors.rows[0].name);
    setFieldError(group, result.errors.rows[0].group);
    setFieldError(grams, result.errors.rows[0].grams);
    const keys = ['kcal','protein','fat','carbs'];
    const hasNutrition = keys.some(id => inputs[id].value.trim() !== '');
    const nutrition = {basis:'whole', fraction:1};
    for (const id of keys) {
      const raw = inputs[id].value.trim().replace(',', '.');
      nutrition[id] = raw === '' ? NaN : Number(raw);
    }
    const nutritionValid = !hasNutrition || validNutrition(nutrition);
    for (const id of keys) setFieldError(inputs[id], nutritionValid ? '' : 'Укажи все 4 значения: числа от 0, до 1000 ккал и сумма БЖУ до 100 г.');
    error.hidden = true;
    if (!result.valid || !nutritionValid) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const recipe = result.recipe;
    recipe.snack = true;
    if (hasNutrition) recipe.snackNutrition = nutrition;
    // Проверяем будущую закупку до изменения каталога и сохранения.
    recipeById.set(recipe.id, recipe);
    const menu = {...state.menu, [key]:recipe.id};
    const portions = {...state.portions}; delete portions[key];
    const safe = shoppingIsSafe(menu, portions);
    recipeById.delete(recipe.id);
    if (!safe) {
      error.textContent = 'Общий вес продуктов слишком велик. Уменьши вес порции.';
      error.hidden = false;
      return;
    }
    Object.assign(PRODUCTS, result.newProducts);
    Object.assign(state.customProducts, result.newProducts);
    RECIPES.push(recipe); recipeById.set(recipe.id, recipe); state.customRecipes.push(recipe);
    state.menu = menu; state.portions = portions;
    saveState(); editor.close(); buildWeek(); buildRecipeReference(); refreshProducts(); renderCustomRecipes(); renderShopping();
    document.getElementById(key)?.focus();
  });
  editor.append(summary, form);
  return editor;
}

// Отмечает поле и показывает текст ошибки.
function setFieldError(input, message) {
  input.setAttribute('aria-invalid', String(Boolean(message)));
  const error = document.getElementById(`${input.id}-error`);
  error.textContent = message;
  error.hidden = !message;
}

// Создаёт поле рецепта с подписью и местом для ошибки.
function createRecipeField(labelText, input, wrapper) {
  const field = document.createElement('div');
  field.className = 'min-w-0';
  input.className = [
    'w-full min-w-0 rounded-medium border border-solid border-outline bg-surface font-ui text-on-surface min-h-[46px] p-[10px] text-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    'placeholder:text-on-surface-variant placeholder:opacity-100 aria-invalid:border-error aria-invalid:bg-error-container aria-invalid:text-on-error-container aria-invalid:focus-visible:outline-error',
    "enabled:has-[option:checked:not([value=''])]:bg-primary-container enabled:has-[option:checked:not([value=''])]:text-on-primary-container disabled:bg-surface-container disabled:text-on-surface-variant disabled:opacity-100",
  ].join(' ');
  const label = document.createElement('label');
  label.className = 'mb-[7px] block text-[13px] text-on-surface';
  label.htmlFor = input.id;
  label.textContent = labelText;
  const error = document.createElement('p');
  error.id = `${input.id}-error`;
  error.className = 'my-4 wrap-anywhere text-error in-[.custom-recipes]:m-0 in-[.custom-recipes]:mt-2 in-[.custom-recipes]:text-[13px] in-[.custom-recipes]:leading-[1.6]';
  error.hidden = true;
  input.setAttribute('aria-describedby', error.id);
  field.append(label, input, error);
  wrapper.append(field);
  return field;
}

// Добавляет в форму рецепта строку для нового ингредиента.
function addIngredientRow() {
  const index = ++ingredientSequence;
  const row = document.createElement('div');
  row.className = 'ingredient-row border-0 border-t border-solid border-outline/55 py-[18px]';
  const fields = document.createElement('div');
  fields.className = 'grid grid-cols-[2fr_1.3fr_1fr_auto] items-start gap-3 [@media(520px<width<=900px)]:grid-cols-[1fr_1fr] [@media(max-width:520px)]:grid-cols-[1fr]';
  const name = document.createElement('input');
  name.id = `ingredient-${index}-name`;
  name.type = 'text';
  name.maxLength = 80;
  name.required = true;
  name.placeholder = 'Выбери или введи продукт';
  name.setAttribute('list', 'product-options');
  name.dataset.field = 'name';
  const nameField = createRecipeField('Продукт', name, fields);
  const productMode = document.createElement('button');
  productMode.type = 'button';
  productMode.className = `${OUTLINED_BUTTON} mt-2 max-w-full text-left aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:enabled:hover:bg-on-primary-container aria-pressed:enabled:active:bg-primary`;
  productMode.textContent = 'Ввести свой продукт';
  productMode.setAttribute('aria-pressed', 'false');
  let customInput = false;
  productMode.addEventListener('click', () => {
    customInput = !customInput;
    if (customInput) name.removeAttribute('list');
    else name.setAttribute('list', 'product-options');
    name.placeholder = customInput ? 'Введи название своего продукта' : 'Выбери или введи продукт';
    productMode.textContent = customInput ? 'Показать список продуктов' : 'Ввести свой продукт';
    productMode.setAttribute('aria-pressed', String(customInput));
    name.focus();
  });
  nameField.append(productMode);
  const group = document.createElement('select');
  group.id = `ingredient-${index}-group`;
  group.dataset.field = 'group';
  group.add(new Option('Выбери категорию', ''));
  GROUP_ORDER.forEach(id => group.add(new Option(GROUPS[id], String(id))));
  createRecipeField('Категория закупки', group, fields);
  const nutritionButton = document.createElement('button');
  nutritionButton.type = 'button';
  nutritionButton.className = `${OUTLINED_BUTTON} mt-[6px] block max-w-full text-left`;
  nutritionButton.textContent = 'Указать КБЖУ продукта';
  nutritionButton.hidden = true;
  nutritionButton.addEventListener('click', () => openNutritionForIngredient(name.value, group.value));
  nameField.append(nutritionButton);
  const grams = document.createElement('input');
  grams.id = `ingredient-${index}-grams`;
  grams.type = 'number';
  grams.min = '1';
  grams.max = String(MAX_PORTION_GRAMS);
  grams.step = '1';
  grams.inputMode = 'numeric';
  grams.required = true;
  grams.placeholder = 'Например, 100';
  grams.dataset.field = 'grams';
  createRecipeField('Вес, г', grams, fields);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = `${OUTLINED_BUTTON} mt-[22px] [@media(max-width:900px)]:justify-self-start [@media(max-width:520px)]:mt-0`;
  remove.textContent = 'Убрать';
  remove.setAttribute('aria-label', `Убрать ингредиент ${index}`);
  remove.addEventListener('click', () => {
    row.remove();
    document.querySelector('#add-ingredient').focus();
  });
  name.addEventListener('input', () => {
    const id = findProduct(name.value);
    group.disabled = Boolean(id);
    if (id) {
      group.value = String(PRODUCTS[id][1]);
      setFieldError(group, '');
    } else if (group.dataset.existing === 'true') group.value = '';
    group.dataset.existing = String(Boolean(id));
    const productName = cleanName(name.value);
    const own = id && state.customNutrition[id];
    nutritionButton.hidden = !productName || Boolean(own || nutritionSource(id, productName));
    setFieldError(name, '');
  });
  group.addEventListener('change', () => setFieldError(group, ''));
  grams.addEventListener('input', () => setFieldError(grams, ''));
  fields.append(remove);
  row.append(fields);
  document.querySelector('#ingredient-rows').append(row);
  return name;
}

// Обновляет подсказки с названиями продуктов в форме рецепта.
function refreshProducts() {
  const options = document.querySelector('#product-options');
  options.replaceChildren();
  Object.values(PRODUCTS).sort((a, b) => a[0].localeCompare(b[0], 'ru')).forEach(([name]) => {
    const option = document.createElement('option');
    option.value = name;
    options.append(option);
  });
  Object.entries(NUTRITION_DATA).filter(([id]) => id.startsWith('extra-')).forEach(([, product]) => {
    if (!findProduct(product.label)) {
      const option = document.createElement('option');
      option.value = product.label;
      options.append(option);
    }
  });
}

// Обновляет выпадающий список, сохраняя выбранный рецепт.
function renderCustomRecipes() {
  const selectedId = savedRecipeSelect.value;
  const hasRecipes = state.customRecipes.length > 0;
  const placeholder = hasRecipes ? 'Выбери рецепт' : 'Сохранённых рецептов пока нет';
  savedRecipeSelect.replaceChildren(new Option(placeholder, ''));
  savedRecipeSelect.disabled = !hasRecipes;
  const recipes = [...state.customRecipes].sort((first, second) => first.name.localeCompare(second.name, 'ru'));
  for (const recipe of recipes) {
    const category = recipe.snack ? 'Перекус' : CATEGORIES.find(([id]) => id === recipe.category)[1];
    savedRecipeSelect.add(new Option(`${recipe.name} · ${category}`, recipe.id));
  }
  if (recipes.some(recipe => recipe.id === selectedId)) savedRecipeSelect.value = selectedId;
  renderSavedRecipeDetails();
}

// Показывает состав только выбранного сохранённого рецепта.
function renderSavedRecipeDetails() {
  const details = document.getElementById('saved-recipe-details');
  details.replaceChildren();
  const recipe = recipeById.get(savedRecipeSelect.value);
  if (!recipe) return;

  const card = document.createElement('article');
  card.className = 'custom-recipe-card mt-4 min-w-0 rounded-large border border-solid border-outline bg-surface p-4 wrap-anywhere [&>p]:mt-2 [&>p]:mx-0 [&>p]:mb-0 [&>p]:text-[13px] [&>p]:leading-[1.7]';
  const title = document.createElement('h3');
  title.className = 'm-0 text-[17px]';
  title.textContent = recipe.name;
  const meta = document.createElement('p');
  meta.className = 'text-on-surface-variant';
  meta.textContent = 'Состав на 1 порцию';
  const ingredients = document.createElement('p');
  ingredients.textContent = Object.entries(recipe.ingredients).map(([id, grams]) => `${PRODUCTS[id][0]} — ${grams.toLocaleString('ru-RU')} г`).join('; ') + '.';
  card.append(title, meta, ingredients);
  details.append(card);
}

// Обрабатывает отправку формы и сохраняет рецепт после проверки.
function submitCustomRecipe(event) {
  event.preventDefault();
  const name = document.querySelector('#recipe-name');
  const category = document.querySelector('#recipe-category');
  const rows = [...document.querySelectorAll('.ingredient-row')];
  const rowFields = rows.map(row => Object.fromEntries(['name', 'group', 'grams'].map(key => [key, row.querySelector(`[data-field="${key}"]`)])));
  const result = prepareCustomRecipe(name.value, category.value, rowFields.map(fields => ({name:fields.name.value, group:fields.group.value, grams:fields.grams.value})));
  setFieldError(name, result.errors.name);
  setFieldError(category, result.errors.category);
  rowFields.forEach((fields, index) => {
    for (const key of ['name', 'group', 'grams']) setFieldError(fields[key], result.errors.rows[index][key]);
  });
  const formError = document.querySelector('#recipe-form-error');
  formError.hidden = result.valid;
  formError.textContent = result.errors.form || 'Проверь выделенные поля. Рецепт пока не сохранён.';
  document.querySelector('#recipe-feedback').hidden = true;
  if (!result.valid) {
    document.querySelector('#recipe-form [aria-invalid="true"]')?.focus();
    return;
  }
  Object.assign(PRODUCTS, result.newProducts);
  Object.assign(state.customProducts, result.newProducts);
  RECIPES.push(result.recipe);
  recipeById.set(result.recipe.id, result.recipe);
  state.customRecipes.push(result.recipe);
  const saved = saveState();
  buildWeek();
  buildRecipeReference();
  refreshProducts();
  renderCustomRecipes();
  renderShopping();
  document.querySelector('#recipe-form').reset();
  document.querySelector('#ingredient-rows').replaceChildren();
  addIngredientRow();
  const feedback = document.querySelector('#recipe-feedback');
  const categoryName = CATEGORIES.find(([id]) => id === result.recipe.category)[1];
  feedback.textContent = saved ? `Рецепт сохранён. Он доступен в меню в категории «${categoryName}».` : 'Рецепт доступен только до обновления страницы: браузер не сохранил его.';
  feedback.hidden = false;
  document.querySelector('#recipe-name').focus();
}

// Показывает приветствие по местному времени и случайный совет.
function showGreeting() {
  const hour = new Date().getHours();
  let greeting;

  if (hour < 12) {
    greeting = 'Доброе утро';
  } else if (hour < 13) {
    greeting = 'Добрый день';
  } else {
    greeting = 'Добрый вечер';
  }

  tipIndex = Math.floor(Math.random() * tips.length);

  document.querySelector('#greeting').textContent = greeting;
  document.querySelector('#daily-tip').textContent = tips[tipIndex];
  document.querySelector('#daily-tip-message').hidden = false;
}

// Показывает следующий совет, а после последнего возвращается к первому.
function showNextTip() {
  tipIndex = tipIndex + 1;

  if (tipIndex === tips.length) {
    tipIndex = 0;
  }

  document.querySelector('#daily-tip').textContent = tips[tipIndex];
}

const nextTipButton = document.getElementById('next-tip-button');
nextTipButton.addEventListener('click', showNextTip);

const weekMenuToggle = document.getElementById('week-menu-toggle');
const weekMenuContent = document.getElementById('week-menu-content');

// Сворачивает или разворачивает содержимое меню на неделю.
function toggleWeekMenu() {
  if (weekMenuContent.hidden) {
    weekMenuContent.hidden = false;
    weekMenuToggle.textContent = 'Свернуть';
    weekMenuToggle.setAttribute('aria-expanded', 'true');
  } else {
    weekMenuContent.hidden = true;
    weekMenuToggle.textContent = 'Развернуть';
    weekMenuToggle.setAttribute('aria-expanded', 'false');
  }
}

weekMenuToggle.addEventListener('click', toggleWeekMenu);

document.addEventListener('pointermove', moveDishPointer, {passive:false});
document.addEventListener('pointerup', finishDishPointer);
document.addEventListener('pointercancel', finishDishPointer);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (dishDrag || activeMoveKey)) {
    const button = moveControls.get(dishDrag?.key || activeMoveKey)?.button;
    closeMovePanels();
    button?.focus();
  }
});
window.addEventListener('blur', closeMovePanels);

peopleInput.max = '100';
peopleInput.addEventListener('input', () => {
  const value = peopleInput.value.trim();
  const people = Number(value);
  peopleValid = value !== '' && validPeople(people) && peopleInput.validity.valid;
  peopleError.hidden = peopleValid;
  peopleInput.setAttribute('aria-invalid', String(!peopleValid));
  if (peopleValid) {
    state.people = people;
    saveState();
  }
  renderShopping();
});

showGreeting();
loadState();
peopleInput.value = state.people;
const calorieLimitInput = document.querySelector('#calorie-limit');
const calorieLimitError = document.querySelector('#calorie-limit-error');
calorieLimitInput.value = state.calorieLimit === null ? '' : String(state.calorieLimit);
calorieLimitInput.addEventListener('input', () => {
  const raw = calorieLimitInput.value.trim();
  const number = Number(raw);
  calorieLimitValid = raw === '' || (/^\d+$/.test(raw) && Number.isInteger(number) && number >= 1 && number <= 100000);
  calorieLimitError.hidden = calorieLimitValid;
  calorieLimitInput.setAttribute('aria-invalid', String(!calorieLimitValid));
  if (calorieLimitValid) {
    state.calorieLimit = raw === '' ? null : number;
    saveState();
  }
  renderAllDayNutrition();
});
buildWeek();
buildRecipeReference();
renderShopping();
refreshProducts();
renderCustomRecipes();
savedRecipeSelect.addEventListener('change', renderSavedRecipeDetails);
addIngredientRow();
document.querySelector('#add-ingredient').addEventListener('click', () => addIngredientRow().focus());
document.querySelector('#recipe-form').addEventListener('submit', submitCustomRecipe);

const recipeToolButtons = document.getElementById('recipe-tools').querySelectorAll('button');

// Показывает выбранную форму под рядом кнопок.
function showRecipeTool(editorId) {
  for (const button of recipeToolButtons) {
    const panelId = button.getAttribute('aria-controls');
    const expanded = panelId === editorId;
    document.getElementById(panelId).hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
  }
}

for (const button of recipeToolButtons) {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    showRecipeTool(expanded ? null : button.getAttribute('aria-controls'));
  });
}

const feedbackNameInput = document.getElementById('feedback-name');
const feedbackEmailInput = document.getElementById('feedback-email');
const feedbackPhoneInput = document.getElementById('feedback-phone');
const feedbackMessageInput = document.getElementById('feedback-message');
const feedbackStatus = document.getElementById('feedback-status');
const feedbackPhoneCharactersError = 'Вводи только цифры.';
const feedbackPhoneLengthError = 'Введи 10 цифр после +7.';
let feedbackPhoneDigits = '';

// Возвращает первую ошибку в имени для формы обратной связи.
function getFeedbackNameError(value) {
  const name = value.trim();
  if (name === '') {
    return 'Введи имя.';
  } else if ([...name].length > 100) {
    return 'Имя должно быть не длиннее 100 символов.';
  } else if (!/^[\p{L} -]+$/u.test(name) || !/\p{L}/u.test(name)) {
    return 'Введи имя буквами. Можно использовать пробел и дефис.';
  }
  return '';
}

// Возвращает ошибку в заполненном адресе электронной почты.
function getFeedbackEmailError(value) {
  const email = value.trim();
  const [mailbox, domain, extra] = email.split('@');
  const mailboxPattern = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*$/i;
  const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
  if (email === '') {
    return '';
  } else if (!domain || extra !== undefined || !mailboxPattern.test(mailbox) || !domainPattern.test(domain)) {
    return 'Введи E-mail латиницей, без пробелов, например test@example.invalid.';
  }
  return '';
}

// Форматирует введённые цифры по мере заполнения поля.
function formatFeedbackPhone(digits) {
  if (digits === '') return '';

  const areaCode = digits.slice(0, 3);
  const firstGroup = digits.slice(3, 6);
  const secondGroup = digits.slice(6, 8);
  const lastGroup = digits.slice(8, 10);
  return '+7 (' + areaCode
    + (firstGroup ? ') ' + firstGroup : '')
    + (secondGroup ? '-' + secondGroup : '')
    + (lastGroup ? '-' + lastGroup : '');
}

// Читает цифры из поля и распознаёт только разделители, добавленные маской.
function readFeedbackPhoneDigits(value) {
  if (!/[^0-9]/.test(value)) return value;
  const digits = value.slice(4).replace(/[^0-9]/g, '');
  return value === formatFeedbackPhone(digits) ? digits : null;
}

// Возвращает ошибку в номере телефона.
function getFeedbackPhoneError(value) {
  const digits = readFeedbackPhoneDigits(value);
  if (digits === '') {
    return 'Введи номер телефона.';
  } else if (digits === null) {
    return feedbackPhoneCharactersError;
  } else if (digits.length !== 10) {
    return feedbackPhoneLengthError;
  } else if (!/^[067]/.test(digits)) {
    return 'Введи номер Казахстана. Первая цифра после +7 должна быть 0, 6 или 7.';
  }
  return '';
}

// Проверяет длину сообщения вместе с пробелами и переносами строк.
function getFeedbackMessageError(value) {
  return [...value].length > 300 ? 'Сообщение должно быть не длиннее 300 символов.' : '';
}

const feedbackFields = [
  [feedbackNameInput, getFeedbackNameError],
  [feedbackEmailInput, getFeedbackEmailError],
  [feedbackPhoneInput, getFeedbackPhoneError],
  [feedbackMessageInput, getFeedbackMessageError]
];

// Проверяет поле при редактировании и после выхода из него.
function updateFeedbackFieldError(input, validate) {
  const message = validate(input.value);
  if (message) feedbackStatus.textContent = '';
  setFieldError(input, message);
}

// Показывает подсказку после отклонённого ввода номера.
function showFeedbackPhoneInputError(message) {
  feedbackStatus.textContent = '';
  setFieldError(feedbackPhoneInput, message);
}

// Находит позицию выделения в номере без кода страны и разделителей.
function getFeedbackPhoneDigitPosition(position) {
  const value = feedbackPhoneInput.value;
  const prefixLength = value.startsWith('+7 (') ? 4 : 0;
  return value.slice(prefixLength, position).replace(/[^0-9]/g, '').length;
}

// Применяет замену выбранных цифр и возвращает курсор к месту правки.
function editFeedbackPhone(text, start, end) {
  if (/[^0-9]/.test(text)) {
    showFeedbackPhoneInputError(feedbackPhoneCharactersError);
    return;
  }
  const currentDigits = readFeedbackPhoneDigits(feedbackPhoneInput.value) ?? feedbackPhoneDigits;
  const digits = currentDigits.slice(0, start) + text + currentDigits.slice(end);
  if (digits.length > 10) {
    showFeedbackPhoneInputError(feedbackPhoneLengthError);
    return;
  }

  feedbackPhoneDigits = digits;
  feedbackPhoneInput.value = formatFeedbackPhone(digits);
  const position = formatFeedbackPhone(digits.slice(0, start + text.length)).length || 4;
  feedbackPhoneInput.setSelectionRange(position, position);
  updateFeedbackFieldError(feedbackPhoneInput, getFeedbackPhoneError);
}

// Обрабатывает обычный ввод и удаление возле разделителей маски.
function handleFeedbackPhoneBeforeInput(event) {
  if (!event.cancelable) return;

  const start = getFeedbackPhoneDigitPosition(feedbackPhoneInput.selectionStart);
  const end = getFeedbackPhoneDigitPosition(feedbackPhoneInput.selectionEnd);
  if (event.inputType.startsWith('insert') && typeof event.data === 'string') {
    event.preventDefault();
    editFeedbackPhone(event.data, start, end);
  } else if (event.inputType.startsWith('delete')) {
    event.preventDefault();
    if (start !== end) {
      editFeedbackPhone('', start, end);
    } else if (event.inputType.endsWith('Backward')) {
      editFeedbackPhone('', Math.max(0, start - 1), start);
    } else if (event.inputType.endsWith('Forward')) {
      editFeedbackPhone('', start, start + 1);
    }
  }
}

// Проверяет весь вставленный текст до изменения номера.
function pasteFeedbackPhone(event) {
  event.preventDefault();
  const start = getFeedbackPhoneDigitPosition(feedbackPhoneInput.selectionStart);
  const end = getFeedbackPhoneDigitPosition(feedbackPhoneInput.selectionEnd);
  editFeedbackPhone(event.clipboardData.getData('text/plain'), start, end);
}

// Обрабатывает изменения номера, которые браузер применил сам.
function handleFeedbackPhoneInput() {
  const digits = readFeedbackPhoneDigits(feedbackPhoneInput.value);
  if (digits === null || digits.length > 10) {
    feedbackPhoneInput.value = formatFeedbackPhone(feedbackPhoneDigits);
    showFeedbackPhoneInputError(digits === null ? feedbackPhoneCharactersError : feedbackPhoneLengthError);
    return;
  }
  feedbackPhoneDigits = digits;
  feedbackPhoneInput.value = formatFeedbackPhone(digits);
  updateFeedbackFieldError(feedbackPhoneInput, getFeedbackPhoneError);
}

// Проверяет форму обратной связи перед очисткой полей и подтверждением.
function submitFeedback(event) {
  event.preventDefault();
  const form = event.currentTarget;
  feedbackStatus.textContent = '';
  let firstInvalidField = null;

  for (const [input, validate] of feedbackFields) {
    const message = validate(input.value);
    setFieldError(input, message);
    if (message && firstInvalidField === null) firstInvalidField = input;
  }
  if (firstInvalidField) {
    firstInvalidField.focus();
  } else {
    form.reset();
    feedbackPhoneDigits = '';
    feedbackStatus.textContent = 'Спасибо, сообщение получено';
  }
}

for (const [input, validate] of feedbackFields) {
  input.addEventListener('blur', () => updateFeedbackFieldError(input, validate));
  if (input !== feedbackPhoneInput) {
    input.addEventListener('input', () => updateFeedbackFieldError(input, validate));
  }
}
feedbackPhoneInput.addEventListener('beforeinput', handleFeedbackPhoneBeforeInput);
feedbackPhoneInput.addEventListener('paste', pasteFeedbackPhone);
feedbackPhoneInput.addEventListener('input', handleFeedbackPhoneInput);
document.getElementById('feedback-form').addEventListener("submit", submitFeedback);
document.querySelector('#download-pdf').addEventListener('click', downloadShoppingPdf);
document.querySelector('#share-pdf').addEventListener('click', shareShoppingPdf);

// Меняется только способ отображения общего меню.
document.querySelectorAll('[data-menu-view]').forEach(button => {
  button.addEventListener('click', () => {
    closeMovePanels();
    state.menuView = button.dataset.menuView === 'dashboard' ? 'dashboard' : 'regular';
    applyMenuView();
    saveState();
  });
});
