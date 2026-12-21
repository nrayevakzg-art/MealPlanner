import { CATEGORIES, GROUPS, PRODUCTS, RECIPES } from './catalog.js'

const STORAGE_KEY = 'menu-doma-v1';
// Даже при 28 одинаковых блюдах на 100 человек сумма остаётся точным целым.
export const LEGACY_MAX_PORTION_GRAMS = Math.floor(Number.MAX_SAFE_INTEGER / (28 * 100));
// Убирает лишние пробелы из названия.
export function cleanName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

// Приводит название к виду, удобному для сравнения.
export function nameKey(value) {
  return cleanName(value).toLocaleLowerCase('ru-RU');
}

// Проверяет, что значение является объектом и не является массивом.
function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Проверяет значения КБЖУ и основу веса продукта.
export function validNutrition(value) {
  return isRecord(value) && ['kcal', 'protein', 'fat', 'carbs'].every(key => typeof value[key] === 'number' && Number.isFinite(value[key]) && value[key] >= 0) &&
    value.kcal <= 1000 && value.protein + value.fat + value.carbs <= 100 &&
    (value.basis === 'whole' || value.basis === 'edible') &&
    (value.fraction === null || (typeof value.fraction === 'number' && Number.isFinite(value.fraction) && value.fraction > 0 && value.fraction <= 1)) &&
    (value.basis !== 'whole' || value.fraction === 1);
}

// Находит идентификатор продукта по названию.
export function findProduct(name, products = PRODUCTS) {
  const key = nameKey(name);
  return Object.keys(products).find(id => nameKey(products[id][0]) === key);
}

// Проверяет, что количество людей задано целым числом от 1 до 100.
export function validPeople(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100;
}

export function loadPlanner() {
  const empty = {menuFormat:3, people:1, menu:{}, portions:{}, snackSlots:{}, customProducts:{}, customRecipes:[], haveProducts:{}, customNutrition:{}, calorieLimit:null};
  const products = {...PRODUCTS};
  const recipeById = new Map(RECIPES.map(recipe => [recipe.id, recipe]));
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { state: empty, message: "" };
    const saved = JSON.parse(raw);
    if (!isRecord(saved)) throw new Error('Invalid state');
    let damaged = !validPeople(saved.people);
    if (saved.menuFormat !== undefined && ![1, 2, 3].includes(saved.menuFormat)) {
      return {state: empty, message: 'Этот формат меню пока не поддерживается. Сохранённые данные не изменены.', readOnly: true};
    }
    const customProducts = {};
    if (saved.customProducts !== undefined && !isRecord(saved.customProducts)) damaged = true;
    if (isRecord(saved.customProducts)) {
      for (const [id, product] of Object.entries(saved.customProducts)) {
        if (!/^user-product-[1-9]\d*$/.test(id) || !Array.isArray(product) ||
            !cleanName(product[0]) || cleanName(product[0]).length > 80 ||
            !Number.isInteger(product[1]) || !GROUPS[product[1]] || findProduct(product[0], products)) {
          damaged = true;
          continue;
        }
        customProducts[id] = [cleanName(product[0]), product[1]];
        products[id] = customProducts[id];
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
            !Object.entries(recipe.ingredients).every(([id, grams]) => Object.hasOwn(products, id) && Number.isSafeInteger(grams) && grams > 0 && grams <= LEGACY_MAX_PORTION_GRAMS)) {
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
    if (!shoppingIsSafe(recipeById, menu, portions)) {
      const restoredTotals = {};
      const maxHundredths = BigInt(Number.MAX_SAFE_INTEGER) * 100n;
      for (const [key, id] of Object.entries(menu)) {
        const addition = shoppingHundredths(recipeById, {[key]:id}, 100, portions);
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
    const totals = calculateShopping(recipeById, menu, people, portions);
    const haveProducts = {};
    if (saved.haveProducts !== undefined && !isRecord(saved.haveProducts)) damaged = true;
    if (isRecord(saved.haveProducts)) {
      for (const [id, grams] of Object.entries(saved.haveProducts)) {
        if (!Object.hasOwn(products, id) || !Number.isSafeInteger(grams) || grams <= 0) {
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
        if (!Object.hasOwn(products, id) || !validNutrition(value)) { damaged = true; continue; }
        customNutrition[id] = {kcal:value.kcal, protein:value.protein, fat:value.fat, carbs:value.carbs, basis:value.basis, fraction:value.fraction};
      }
    }
    const calorieLimit = saved.calorieLimit === undefined || saved.calorieLimit === null ? null : saved.calorieLimit;
    const limitIsValid = calorieLimit === null || (Number.isInteger(calorieLimit) && calorieLimit >= 1 && calorieLimit <= 100000);
    if (!limitIsValid) damaged = true;
    const state = {...saved, menuFormat:3, people, menu, portions, snackSlots, customProducts, customRecipes, haveProducts, customNutrition, calorieLimit:limitIsValid ? calorieLimit : null};
    const message = damaged ? 'Часть сохранённых данных повреждена и не восстановлена. Корректные рецепты и блюда сохранены в меню. Проверь выбор перед расчётом.' +
      (skippedForWeight ? ` Пропущено выбранных блюд из-за слишком большого общего веса: ${skippedForWeight}. Их рецепты сохранены; остальные порции не изменены.` : '') : '';
    return { state, message };
  } catch {
    return {state: empty, message: 'Не удалось восстановить меню. Можно составить новое; оно сохранится, если хранилище браузера доступно.'};
  }

}

// Сохраняем только после действий пользователя.
export function savePlanner(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return '';
  } catch {
    return 'Не удалось сохранить меню. Изменения доступны только в этом окне.';
  }
}

// Суммирует вес каждого продукта в сотых долях грамма.
function shoppingHundredths(recipeById, menu, people, portions) {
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
export function shoppingIsSafe(recipeById, menu, portions) {
  return Object.values(shoppingHundredths(recipeById, menu, 100, portions)).every(value => (value + 99n) / 100n <= BigInt(Number.MAX_SAFE_INTEGER));
}

// Считает общий вес продуктов и округляет его вверх до целых граммов.
export function calculateShopping(recipeById, menu, people, portions) {
  const totals = shoppingHundredths(recipeById, menu, people, portions);
  return Object.fromEntries(Object.entries(totals).map(([id, value]) => [id, Number((value + 99n) / 100n)]));
}
