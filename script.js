'use strict';

const STORAGE_KEY = 'menu-doma-v1';
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const CATEGORIES = [['first', 'Первое'], ['main', 'Второе'], ['salad', 'Салат'], ['dessert', 'Десерт']];
const GROUPS = ['Молочка', 'Крупы', 'Мясо/рыба/птица', 'Другое'];
const PRODUCTS = {
  potato: ['Картофель', 3], carrot: ['Морковь', 3], onion: ['Лук репчатый', 3],
  cabbage: ['Капуста', 3], beet: ['Свёкла', 3], tomatoPaste: ['Томатная паста', 3],
  chicken: ['Куриное филе', 2], beef: ['Говядина', 2], fish: ['Филе минтая', 2],
  rice: ['Рис', 1], buckwheat: ['Гречка', 1], pasta: ['Макароны', 1],
  cucumber: ['Огурцы', 3], tomato: ['Помидоры', 3], greens: ['Зелень', 3],
  oil: ['Растительное масло', 3], salt: ['Соль', 3], sugar: ['Сахар', 3],
  curd: ['Творог', 0], milk: ['Молоко', 0], butter: ['Сливочное масло', 0], sourCream: ['Сметана', 0],
  egg: ['Яйца (вес со скорлупой)', 3], flour: ['Пшеничная мука', 3], apple: ['Яблоки', 3],
  raisins: ['Изюм', 3], honey: ['Мёд', 3]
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
const peopleInput = document.querySelector('#people');
const peopleError = document.querySelector('#people-error');
const shoppingList = document.querySelector('#shopping-list');
const storageMessage = document.querySelector('#storage-message');
let state = {people:1, menu:{}};
let peopleValid = true;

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
    if (!saved || !validPeople(saved.people) || !saved.menu || typeof saved.menu !== 'object' || Array.isArray(saved.menu)) throw new Error('Invalid state');
    const menu = {};
    for (const [key, id] of Object.entries(saved.menu)) {
      const match = /^([0-6])-(first|main|salad|dessert)$/.exec(key);
      const recipe = recipeById.get(id);
      if (!match || !recipe || recipe.category !== match[2]) throw new Error('Invalid selection');
      menu[key] = id;
    }
    state = {people:saved.people, menu};
  } catch {
    notifyStorage('Не удалось восстановить меню. Можно составить новое; оно сохранится, если хранилище браузера доступно.');
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageMessage.hidden = true;
  } catch {
    notifyStorage('Браузер не даёт сохранить меню. Расчёт работает, но после закрытия или обновления страницы изменения могут пропасть.');
  }
}

function buildWeek() {
  const week = document.querySelector('#week');
  DAYS.forEach((day, index) => {
    const card = document.createElement('article');
    card.className = `day${index >= 5 ? ' weekend' : ''}`;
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
    heading.append(title, number);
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
        if (select.value) state.menu[key] = select.value;
        else delete state.menu[key];
        select.classList.toggle('chosen', Boolean(select.value));
        saveState();
        renderShopping();
      });
      field.append(label, select);
      fields.append(field);
    });
    card.append(heading, fields);
    week.append(card);
  });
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
  if (!peopleValid) {
    showEmpty('Введи корректное количество людей, чтобы рассчитать закупку.');
    return;
  }
  if (!count) {
    showEmpty('Выбери блюда — здесь появится список покупок');
    return;
  }
  const totals = calculateShopping(state.menu, state.people);
  const grid = document.createElement('div');
  grid.className = 'shopping-grid';
  GROUPS.forEach((group, groupIndex) => {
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
      const name = document.createElement('span');
      name.textContent = PRODUCTS[id][0];
      const weight = document.createElement('span');
      weight.className = 'product-weight';
      weight.textContent = `${grams.toLocaleString('ru-RU')} г`;
      item.append(name, weight);
      list.append(item);
    });
    section.append(title, list);
    grid.append(section);
  });
  shoppingList.append(grid);
  document.querySelector('#shopping-status').textContent = `Список обновлён. Продуктов: ${Object.keys(totals).length}. Количество людей: ${state.people}.`;
}

function buildRecipeReference() {
  const reference = document.querySelector('#recipe-reference');
  RECIPES.forEach(recipe => {
    const title = document.createElement('h3');
    title.textContent = `${recipe.name} · на 1 порцию`;
    const ingredients = document.createElement('p');
    ingredients.textContent = Object.entries(recipe.ingredients).map(([id, grams]) => `${PRODUCTS[id][0]} — ${grams} г`).join('; ') + '.';
    reference.append(title, ingredients);
  });
}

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
