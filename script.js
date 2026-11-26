'use strict';

const STORAGE_KEY = 'menu-doma-v1';
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const CATEGORIES = [['first', 'Первое'], ['main', 'Второе'], ['salad', 'Салат'], ['dessert', 'Десерт']];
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
  {id:'pancakes', category:'dessert', name:'Блинчики', ingredients:{milk:100, flour:50, egg:30, sugar:10, oil:5, salt:1}}
];
const recipeById = new Map(RECIPES.map(recipe => [recipe.id, recipe]));
// Даже при 28 одинаковых блюдах на 100 человек сумма остаётся точным целым.
const MAX_PORTION_GRAMS = Math.floor(Number.MAX_SAFE_INTEGER / (28 * 100));
const peopleInput = document.querySelector('#people');
const peopleError = document.querySelector('#people-error');
const shoppingList = document.querySelector('#shopping-list');
const storageMessage = document.querySelector('#storage-message');
let state = {people:1, menu:{}, customProducts:{}, customRecipes:[], haveProducts:{}};
let peopleValid = true;
let ingredientSequence = 0;
const moveControls = new Map();
const moveTargets = new Map();
let activeMoveKey = null;
let dishDrag = null;
let ignoreMoveClickUntil = 0;

function cleanName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function nameKey(value) {
  return cleanName(value).toLocaleLowerCase('ru-RU');
}

function validGrams(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_PORTION_GRAMS;
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function findProduct(name, products = PRODUCTS) {
  const key = nameKey(name);
  return Object.keys(products).find(id => nameKey(products[id][0]) === key);
}

function nextId(prefix, exists) {
  let n = 1;
  while (exists(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

function validPeople(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100;
}

function notifyStorage(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return;
    const saved = JSON.parse(raw);
    if (!isRecord(saved)) throw new Error('Invalid state');
    let damaged = !validPeople(saved.people);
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
            RECIPES.some(r => r.category === recipe.category && nameKey(r.name) === nameKey(recipe.name)) ||
            !isRecord(recipe.ingredients) || !Object.keys(recipe.ingredients).length ||
            !Object.entries(recipe.ingredients).every(([id, grams]) => Object.hasOwn(PRODUCTS, id) && validGrams(grams))) {
          damaged = true;
          continue;
        }
        const restored = {id:recipe.id, name:cleanName(recipe.name), category:recipe.category, ingredients:{...recipe.ingredients}};
        customRecipes.push(restored);
        RECIPES.push(restored);
        recipeById.set(restored.id, restored);
      }
    }
    const menu = {};
    if (!isRecord(saved.menu)) damaged = true;
    for (const [key, id] of Object.entries(isRecord(saved.menu) ? saved.menu : {})) {
      const match = /^([0-6])-(first|main|salad|dessert)$/.exec(key);
      const recipe = recipeById.get(id);
      if (!match || !recipe || recipe.category !== match[2]) {
        damaged = true;
        continue;
      }
      menu[key] = id;
    }
    const people = validPeople(saved.people) ? saved.people : 1;
    const totals = calculateShopping(menu, people);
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
    state = {people, menu, customProducts, customRecipes, haveProducts};
    if (damaged) notifyStorage('Часть сохранённых данных повреждена и не восстановлена. Корректные рецепты и блюда сохранены в меню. Проверь выбор перед расчётом.');
  } catch {
    notifyStorage('Не удалось восстановить меню. Можно составить новое; оно сохранится, если хранилище браузера доступно.');
  }
}

function saveState() {
  reconcileHaveProducts();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageMessage.hidden = true;
    return true;
  } catch {
    notifyStorage('Браузер не даёт сохранить меню. Расчёт работает, но после закрытия или обновления страницы изменения могут пропасть.');
    return false;
  }
}

function buildWeek() {
  stopDishDrag();
  activeMoveKey = null;
  moveControls.clear();
  moveTargets.clear();
  const week = document.querySelector('#week');
  week.replaceChildren();
  DAYS.forEach((day, index) => {
    const card = document.createElement('article');
    card.className = `day${index >= 5 ? ' weekend' : ''}`;
    card.dataset.day = String(index);
    const heading = document.createElement('div');
    heading.className = 'day-heading';
    const title = document.createElement('h3');
    title.id = `day-${index}`;
    title.textContent = day;
    card.setAttribute('aria-labelledby', title.id);
    const number = document.createElement('span');
    number.className = 'day-number';
    number.textContent = String(index + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    const targetButton = document.createElement('button');
    targetButton.type = 'button';
    targetButton.className = 'move-target';
    targetButton.textContent = day;
    targetButton.hidden = true;
    targetButton.setAttribute('aria-label', `Перетащить блюдо на ${day.toLowerCase()}`);
    targetButton.addEventListener('click', () => moveControls.get(activeMoveKey)?.chooseDay(index));
    moveTargets.set(index, {button:targetButton, title, card});
    heading.append(title, targetButton, number);
    const fields = document.createElement('div');
    fields.className = 'day-fields';
    CATEGORIES.forEach(([category, labelText]) => {
      const key = `${index}-${category}`;
      const field = document.createElement('div');
      field.className = 'dish-field';
      const label = document.createElement('label');
      label.htmlFor = key;
      label.textContent = labelText;
      const select = document.createElement('select');
      select.id = key;
      select.setAttribute('aria-label', `${day}: ${labelText.toLowerCase()}`);
      select.add(new Option('Не выбрано', ''));
      RECIPES.filter(recipe => recipe.category === category).forEach(recipe => select.add(new Option(recipe.name, recipe.id)));
      select.value = state.menu[key] || '';
      select.classList.toggle('chosen', Boolean(select.value));
      select.addEventListener('change', () => {
        closeMovePanels();
        if (select.value) state.menu[key] = select.value;
        else delete state.menu[key];
        select.classList.toggle('chosen', Boolean(select.value));
        moveControls.get(key).button.hidden = !select.value;
        moveControls.get(key).button.textContent = recipeById.get(select.value)?.name || '';
        document.querySelector('#menu-feedback').hidden = true;
        saveState();
        renderShopping();
      });
      field.append(label, select);
      addMoveControls(field, key, index, category, labelText);
      fields.append(field);
    });
    card.append(heading, fields);
    week.append(card);
  });
}

function closeMovePanels() {
  stopDishDrag();
  activeMoveKey = null;
  for (const {button, title, card} of moveTargets.values()) {
    button.hidden = true;
    title.hidden = false;
    card.classList.remove('move-source', 'move-destination', 'drag-over');
  }
  for (const {button, panel} of moveControls.values()) {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }
}

// Создаёт новое меню, не меняя исходное: обмен или явно выбранная замена.
function createMovedMenu(menu, sourceKey, targetDay, mode = 'swap') {
  if (mode !== 'swap' && mode !== 'replace') return null;
  const source = /^([0-6])-(first|main|salad|dessert)$/.exec(sourceKey);
  if (!source || !Number.isInteger(targetDay) || targetDay < 0 || targetDay > 6 || Number(source[1]) === targetDay) return null;
  const sourceId = menu[sourceKey];
  const sourceRecipe = recipeById.get(sourceId);
  if (!sourceRecipe || sourceRecipe.category !== source[2]) return null;
  const targetKey = `${targetDay}-${source[2]}`;
  const targetId = menu[targetKey];
  if (targetId && recipeById.get(targetId)?.category !== source[2]) return null;
  const next = {...menu, [targetKey]:sourceId};
  if (targetId && mode === 'swap') next[sourceKey] = targetId;
  else delete next[sourceKey];
  return next;
}

function addMoveControls(field, key, sourceDay, category, labelText) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'move-button';
  button.textContent = recipeById.get(state.menu[key])?.name || '';
  button.title = 'Зажми блюдо и перетащи на другой день. Или нажми и выбери день кнопкой.';
  button.hidden = !state.menu[key];
  button.setAttribute('aria-label', `Перетащить блюдо: ${DAYS[sourceDay]}, ${labelText.toLowerCase()}`);
  button.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('div');
  panel.id = `move-panel-${key}`;
  panel.className = 'move-panel';
  panel.hidden = true;
  button.setAttribute('aria-controls', panel.id);
  const preview = document.createElement('p');
  preview.className = 'move-preview';
  preview.setAttribute('role', 'status');
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = 'button-primary';
  confirm.textContent = 'Обменять местами';
  confirm.hidden = true;
  const replace = document.createElement('button');
  replace.type = 'button';
  replace.textContent = 'Заменить';
  replace.hidden = true;
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Отмена';
  const actions = document.createElement('div');
  actions.className = 'move-actions';
  actions.append(replace, confirm, cancel);
  panel.append(preview, actions);
  field.append(button, panel);
  moveControls.set(key, {button, panel, chooseDay, startMove});
  let expected = null;

  function chooseDay(day) {
    if (activeMoveKey !== key) return;
    const next = createMovedMenu(state.menu, key, day);
    if (!next) return;
    const targetKey = `${day}-${category}`;
    expected = {sourceId:state.menu[key], targetId:state.menu[targetKey], targetKey, day};
    if (!expected.targetId) {
      finishMove();
      return;
    }
    preview.textContent = `${DAYS[sourceDay]}: «${recipeById.get(expected.sourceId).name}». ${DAYS[day]}: «${recipeById.get(expected.targetId).name}». Выбери: заменить блюдо в целевом дне или обменять блюда местами. При замене исходное место очистится, прежнее блюдо целевого дня уйдёт из меню, закупка пересчитается.`;
    panel.hidden = false;
    confirm.hidden = false;
    replace.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    confirm.focus();
  }

  function finishMove(mode = 'swap') {
    if (activeMoveKey !== key || !expected) return;
    if (state.menu[key] !== expected.sourceId || state.menu[expected.targetKey] !== expected.targetId) {
      chooseDay(expected.day);
      return;
    }
    const next = createMovedMenu(state.menu, key, expected.day, mode);
    if (!next) return;
    state.menu = next;
    const saved = saveState();
    const replaced = Boolean(expected.targetId) && mode === 'replace';
    const text = replaced ? `Блюдо заменено: ${DAYS[sourceDay]} → ${DAYS[expected.day]}. Исходное место очищено.` : expected.targetId ? `Блюда поменялись местами: ${DAYS[sourceDay]} ↔ ${DAYS[expected.day]}.` : `Блюдо перенесено: ${DAYS[sourceDay]} → ${DAYS[expected.day]}.`;
    const targetKey = expected.targetKey;
    buildWeek();
    renderShopping();
    const feedback = document.querySelector('#menu-feedback');
    feedback.textContent = `${text} ${replaced ? 'Закупка на неделю пересчитана.' : 'Закупка на неделю не изменилась.'}${saved ? '' : ' Изменение действует только в текущем окне: сохранить его в браузере не удалось.'}`;
    feedback.hidden = false;
    document.getElementById(targetKey)?.focus();
  }

  function startMove(dragging = false) {
    closeMovePanels();
    activeMoveKey = key;
    expected = null;
    confirm.hidden = true;
    replace.hidden = true;
    preview.textContent = 'Нажми на нужный день. Если место занято, выбери замену или обмен.';
    panel.hidden = dragging;
    button.setAttribute('aria-expanded', String(!dragging));
    for (const [day, target] of moveTargets) {
      target.button.hidden = dragging || day === sourceDay;
      target.title.hidden = !dragging && day !== sourceDay;
      target.card.classList.add(day === sourceDay ? 'move-source' : 'move-destination');
    }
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
      startX:event.clientX, startY:event.clientY, started:false, day:null, frame:null};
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

function stopDishDrag() {
  if (!dishDrag) return;
  const drag = dishDrag;
  dishDrag = null;
  if (drag.frame !== null) cancelAnimationFrame(drag.frame);
  if (drag.button.hasPointerCapture(drag.pointerId)) drag.button.releasePointerCapture(drag.pointerId);
  drag.button.classList.remove('dragging');
  for (const {card} of moveTargets.values()) card.classList.remove('drag-over');
}

function updateDragTarget() {
  const drag = dishDrag;
  if (!drag?.started) return;
  const card = document.elementFromPoint(drag.x, drag.y)?.closest('.day');
  const day = card ? Number(card.dataset.day) : null;
  drag.day = day !== null && day !== Number(drag.key.split('-')[0]) ? day : null;
  for (const [index, target] of moveTargets) target.card.classList.toggle('drag-over', index === drag.day);
}

function scrollWhileDragging() {
  const drag = dishDrag;
  if (!drag?.started) return;
  const edge = 70;
  const step = drag.y < edge ? -12 : drag.y > window.innerHeight - edge ? 12 : 0;
  if (step) window.scrollBy(0, step);
  updateDragTarget();
  drag.frame = requestAnimationFrame(scrollWhileDragging);
}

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
  const day = drag.day;
  ignoreMoveClickUntil = Date.now() + 400;
  stopDishDrag();
  if (day === null || event.type === 'pointercancel') closeMovePanels();
  else moveControls.get(drag.key)?.chooseDay(day);
}

function calculateShopping(menu, people) {
  const totals = {};
  for (const id of Object.values(menu)) {
    const recipe = recipeById.get(id);
    if (!recipe) continue;
    for (const [product, grams] of Object.entries(recipe.ingredients)) {
      totals[product] = (totals[product] || 0) + grams * people;
    }
  }
  return totals;
}

// Отметка относится к полному весу продукта, а не только к его названию.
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

function updateShoppingCount(totals) {
  const total = Object.keys(totals).length;
  const have = Object.entries(totals).filter(([id, grams]) => state.haveProducts[id] === grams).length;
  const counter = document.querySelector('#shopping-count');
  counter.hidden = total === 0 || !peopleValid;
  counter.textContent = total && have === total ? 'Всё есть — можно готовить' : `Осталось купить: ${total - have} из ${total} продуктов`;
  document.querySelector('#shopping-status').textContent = `${counter.textContent}. Количество людей: ${state.people}.`;
}

function showEmpty(message) {
  const box = document.createElement('div');
  box.className = 'empty-state';
  const icon = document.createElement('span');
  icon.className = 'empty-icon';
  icon.textContent = '◇';
  icon.setAttribute('aria-hidden', 'true');
  const text = document.createElement('p');
  text.textContent = message;
  box.append(icon, text);
  shoppingList.append(box);
  document.querySelector('#shopping-status').textContent = message;
}

function renderShopping() {
  const count = Object.keys(state.menu).length;
  document.querySelector('#meal-count').textContent = `Выбрано блюд: ${count} из 28`;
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
  grid.className = 'shopping-grid';
  GROUP_ORDER.forEach(groupIndex => {
    const group = GROUPS[groupIndex];
    const entries = Object.entries(totals).filter(([id]) => PRODUCTS[id][1] === groupIndex).sort(([a], [b]) => PRODUCTS[a][0].localeCompare(PRODUCTS[b][0], 'ru'));
    if (!entries.length) return;
    const section = document.createElement('section');
    section.className = 'product-group';
    const title = document.createElement('h3');
    title.textContent = group;
    const list = document.createElement('ul');
    entries.forEach(([id, grams]) => {
      const item = document.createElement('li');
      item.dataset.product = id;
      const label = document.createElement('label');
      label.className = 'product-check';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = state.haveProducts[id] === grams;
      checkbox.setAttribute('aria-label', `Уже есть: ${PRODUCTS[id][0]}`);
      const copy = document.createElement('span');
      copy.className = 'product-copy';
      const name = document.createElement('span');
      name.className = 'product-name';
      name.textContent = PRODUCTS[id][0];
      const status = document.createElement('span');
      status.className = 'product-have-status';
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
      weight.className = 'product-weight';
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

function setFieldError(input, message) {
  input.setAttribute('aria-invalid', String(Boolean(message)));
  const error = document.getElementById(`${input.id}-error`);
  error.textContent = message;
  error.hidden = !message;
}

function createRecipeField(labelText, input, wrapper) {
  const field = document.createElement('div');
  field.className = 'recipe-field';
  const label = document.createElement('label');
  label.htmlFor = input.id;
  label.textContent = labelText;
  const error = document.createElement('p');
  error.id = `${input.id}-error`;
  error.className = 'error';
  error.hidden = true;
  input.setAttribute('aria-describedby', error.id);
  field.append(label, input, error);
  wrapper.append(field);
  return field;
}

function addIngredientRow() {
  const index = ++ingredientSequence;
  const row = document.createElement('div');
  row.className = 'ingredient-row';
  const fields = document.createElement('div');
  fields.className = 'ingredient-fields';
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
  productMode.className = 'product-mode';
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
  remove.className = 'remove-ingredient';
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
    setFieldError(name, '');
  });
  group.addEventListener('change', () => setFieldError(group, ''));
  grams.addEventListener('input', () => setFieldError(grams, ''));
  fields.append(remove);
  row.append(fields);
  document.querySelector('#ingredient-rows').append(row);
  return name;
}

function refreshProducts() {
  const options = document.querySelector('#product-options');
  options.replaceChildren();
  Object.values(PRODUCTS).sort((a, b) => a[0].localeCompare(b[0], 'ru')).forEach(([name]) => {
    const option = document.createElement('option');
    option.value = name;
    options.append(option);
  });
}

function renderCustomRecipes() {
  const list = document.querySelector('#custom-recipe-list');
  list.replaceChildren();
  if (!state.customRecipes.length) {
    const empty = document.createElement('p');
    empty.className = 'no-custom-recipes';
    empty.textContent = 'Здесь будут твои рецепты. Пока можно выбрать блюда из готового набора ниже.';
    list.append(empty);
    return;
  }
  state.customRecipes.forEach(recipe => {
    const card = document.createElement('article');
    card.className = 'custom-recipe-card';
    const title = document.createElement('h3');
    title.textContent = recipe.name;
    const meta = document.createElement('p');
    meta.className = 'recipe-meta';
    meta.textContent = `${CATEGORIES.find(([id]) => id === recipe.category)[1]} · на 1 порцию`;
    const ingredients = document.createElement('p');
    ingredients.textContent = Object.entries(recipe.ingredients).map(([id, grams]) => `${PRODUCTS[id][0]} — ${grams.toLocaleString('ru-RU')} г`).join('; ') + '.';
    card.append(title, meta, ingredients);
    list.append(card);
  });
}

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
  feedback.textContent = saved ? `Рецепт «${result.recipe.name}» сохранён. Выбери его в меню в категории «${CATEGORIES.find(([id]) => id === result.recipe.category)[1]}».` : `Рецепт «${result.recipe.name}» добавлен только в текущее окно. Браузер не дал сохранить его после обновления страницы.`;
  feedback.hidden = false;
  document.querySelector('#recipe-name').focus();
}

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

loadState();
peopleInput.value = state.people;
buildWeek();
buildRecipeReference();
renderShopping();
refreshProducts();
renderCustomRecipes();
addIngredientRow();
document.querySelector('#add-ingredient').addEventListener('click', () => addIngredientRow().focus());
document.querySelector('#recipe-form').addEventListener('submit', submitCustomRecipe);
