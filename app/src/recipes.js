import { CATEGORIES, GROUPS } from './catalog'
import { cleanName, nameKey, findProduct, LEGACY_MAX_PORTION_GRAMS } from './storage'

const MAX_PORTION_GRAMS = Math.floor(LEGACY_MAX_PORTION_GRAMS / 3);
// Проверяет, что вес задан целым числом в допустимых пределах.
function validGrams(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_PORTION_GRAMS;
}
// Читает десятичное число из поля КБЖУ с точкой или запятой.
export function nutritionNumber(text) {
  const trimmed = text.trim().replace(',', '.');
  return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed) ? Number(trimmed) : NaN;
}
// Подбирает первый свободный идентификатор с заданным началом.
export function nextId(prefix, exists) {
  let n = 1;
  while (exists(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}
export function prepareCustomRecipe(name, category, rows, recipes, catalog) {
  const errors = {name:'', category:'', form:'', rows:[]};
  name = cleanName(name);
  if (!name || name.length > 100) errors.name = 'Введи название блюда от 1 до 100 символов.';
  else if (recipes.some(r => r.category === category && nameKey(r.name) === nameKey(name))) errors.name = 'Блюдо с таким названием уже есть в этой категории.';
  if (!CATEGORIES.some(([id]) => id === category)) errors.category = 'Выбери категорию блюда.';
  if (!rows.length) errors.form = 'Добавь хотя бы 1 ингредиент.';
  const products = {...catalog};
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
  return {valid, errors, newProducts, recipe:{id:nextId('user-recipe-', id => recipes.some(recipe => recipe.id === id)), name, category, ingredients}};
}
