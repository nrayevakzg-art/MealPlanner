'use strict';

const nutritionProduct = document.querySelector('#nutrition-product');
const nutritionInfo = document.querySelector('#nutrition-info');
const nutritionError = document.querySelector('#nutrition-error');
const nutritionFeedback = document.querySelector('#nutrition-feedback');
const nutritionFields = Object.fromEntries(['kcal', 'protein', 'fat', 'carbs'].map(key => [key, document.querySelector(`#nutrition-${key}`)]));
const nutritionBasis = document.querySelector('#nutrition-basis');
const nutritionFraction = document.querySelector('#nutrition-fraction');
const nutritionGroup = document.querySelector('#nutrition-group');
const nutritionEntry = document.querySelector('#nutrition-entry');

function nutritionNumber(text) {
  const trimmed = text.trim().replace(',', '.');
  return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed) ? Number(trimmed) : NaN;
}
function showNutritionProduct() {
  const name = cleanName(nutritionProduct.value);
  const id = findProduct(name);
  const own = id && state.customNutrition[id];
  const source = nutritionSource(id, name);
  const values = own;
  nutritionEntry.hidden = !name;
  nutritionEntry.open = Boolean(name) && !source && !own;
  document.querySelector('#nutrition-group-field').hidden = !name || Boolean(id);
  nutritionError.hidden = true;
  nutritionFeedback.hidden = true;
  for (const [key, field] of Object.entries(nutritionFields)) field.value = values?.[key] ?? '';
  nutritionBasis.value = own?.basis || '';
  nutritionFraction.value = own?.basis === 'edible' && own.fraction !== null ? String(own.fraction * 100) : '';
  document.querySelector('#nutrition-fraction-field').hidden = nutritionBasis.value !== 'edible';
  nutritionInfo.replaceChildren();
  if (!name) { nutritionInfo.textContent = 'Выбери продукт из подсказок или введи новый.'; return; }
  if (own) {
    const p = document.createElement('p');
    p.textContent = `Твои значения на 100 г: ${own.kcal} ккал, Б ${own.protein} г, Ж ${own.fat} г, У ${own.carbs} г. Основа: ${own.basis === 'whole' ? 'вес продукта целиком' : 'съедобная часть'}.`;
    nutritionInfo.append(p);
  }
  if (source) {
    const p = document.createElement('p');
    p.textContent = `Справочник: ${source.label} (${source.description}). На 100 г съедобной части: ${source.kcal} ккал, Б ${source.protein} г, Ж ${source.fat} г, У ${source.carbs} г. ${source.fraction === null ? 'Доля съедобной части не указана.' : `Съедобная часть: ${Math.round(source.fraction * 100)}% закупочного веса.`} `;
    const link = document.createElement('a');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = source.source;
    p.append(link);
    if (source.fractionSource) {
      const fractionLink = document.createElement('a');
      fractionLink.href = 'https://catalog.data.gov/dataset/usda-national-nutrient-database-for-standard-reference-legacy-release';
      fractionLink.target = '_blank'; fractionLink.rel = 'noopener noreferrer';
      fractionLink.textContent = ` Данные об отходах: ${source.fractionSource}${source.refuseDescription ? ` (${source.refuseDescription})` : ''}.`;
      p.append(fractionLink);
    }
    nutritionInfo.append(p);
  } else if (!own) nutritionInfo.textContent = 'Нет данных. Можно указать КБЖУ с упаковки.';
}
// Открывает форму КБЖУ для ингредиента из рецепта.
function openNutritionForIngredient(name, group) {
  showRecipeTool('nutrition-editor');
  nutritionProduct.value = cleanName(name);
  showNutritionProduct();
  if (group && !findProduct(name)) nutritionGroup.value = group;
  nutritionEntry.open = true;
  nutritionEntry.scrollIntoView({block:'nearest', behavior:'smooth'});
  nutritionFields.kcal.focus();
}
nutritionProduct.addEventListener('input', showNutritionProduct);
nutritionBasis.addEventListener('change', () => { document.querySelector('#nutrition-fraction-field').hidden = nutritionBasis.value !== 'edible'; });
document.querySelector('#nutrition-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = cleanName(nutritionProduct.value);
  let id = findProduct(name);
  const fields = Object.fromEntries(Object.entries(nutritionFields).map(([key, field]) => [key, nutritionNumber(field.value)]));
  const basis = nutritionBasis.value;
  const fractionValue = nutritionFraction.value.trim() ? nutritionNumber(nutritionFraction.value) / 100 : null;
  const value = {...fields, basis, fraction:basis === 'whole' ? 1 : fractionValue};
  nutritionError.hidden = true; nutritionFeedback.hidden = true;
  if (!name || name.length > 80 || (!id && nutritionGroup.value === '') || !validNutrition(value)) {
    nutritionError.textContent = 'Укажи название, категорию нового продукта и все 4 значения: от 0 до 1000 ккал, сумма БЖУ не больше 100 г. Доля съедобной части — от 0 до 100%, больше 0.';
    nutritionError.hidden = false; return;
  }
  if (!id) {
    id = nextId('user-product-', key => Object.hasOwn(PRODUCTS, key));
    PRODUCTS[id] = [name, Number(nutritionGroup.value)];
    state.customProducts[id] = PRODUCTS[id];
  }
  state.customNutrition[id] = value;
  const saved = saveState();
  refreshProducts(); showNutritionProduct(); renderAllDayNutrition();
  nutritionEntry.open = true;
  nutritionFeedback.textContent = saved ? 'КБЖУ сохранены в этом браузере.' : 'КБЖУ действуют только до обновления страницы: браузер не сохранил данные.';
  nutritionFeedback.hidden = false;
});
document.querySelector('#nutrition-reset').addEventListener('click', () => {
  const id = findProduct(nutritionProduct.value);
  if (!id || !state.customNutrition[id]) { nutritionFeedback.textContent = 'Своих значений для этого продукта нет.'; nutritionFeedback.hidden = false; return; }
  delete state.customNutrition[id];
  const saved = saveState(); showNutritionProduct(); renderAllDayNutrition();
  nutritionEntry.open = true;
  nutritionFeedback.textContent = saved ? 'Свои значения убраны.' : 'Изменение действует только до обновления страницы.';
  nutritionFeedback.hidden = false;
});
showNutritionProduct();
