console.log("script.js подключен");

// ===== Мой проект =====
// Название: ✎
// API: ✎ (адрес из README)
const API = "https://www.themealdb.com/api/json/v1/1/lookup.php";

// ===== Элементы =====
const view = document.querySelector("#view");
const nav = document.querySelector("#nav");

// ===== Помощники вывода — готово =====
// el('p', 'note', 'Текст') — новый элемент с классом и текстом
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

// show('Заголовок', узел1, узел2…) — заменить экран целиком
function show(title, ...nodes) {
  view.innerHTML = "";
  view.append(el("h2", "view-title", title), ...nodes);
}

function message(text, kind) {
  return el("p", `message ${kind || ""}`, text);
}

// Кнопка «Повторить» — заново открывает текущий экран
function retryButton() {
  const btn = el("button", "btn", "Повторить");
  btn.addEventListener("click", () => router());
  return btn;
}

// Подсветить пункт меню: data-page у ссылки совпадает с экраном
function setActive(page) {
  let current = page;
  if (page === "city") {
    current = "cities"; // город — часть раздела «Города»
  }
  for (const a of nav.querySelectorAll("a")) {
    a.classList.toggle("is-active", a.dataset.page === current);
  }
}

// ===== Шаг 1. Адрес после #: parseHash() =====
// ✎ как parseHash на уроке 52
function parseHash() {
  const hash = location.hash.slice(2);
  const parts = hash.split("/");

  return {
    page: parts[0] || "home",
    param: parts[1] || "",
    params: parts.slice(1),
  };
}

window.addEventListener("hashchange", () => {
  const route = parseHash();
  console.log(`адрес: ${location.hash}, экран: ${route.page}`);
});
// ===== Шаг 2. Экраны и роутер: ROUTES, router(), «не найдено» =====
// ✎ showHome, showAbout, showNotFound, ROUTES, router, hashchange
function showHome() {
  show("SMOKEHOUSE", message("Брискет и мясо в смокере"));
}

function showAbout() {
  show("О проекте", message("Каталог рецептов приготовления мяса в смокере."));
}

function showNotFound() {
  show("Страница не найдена", message("Такого маршрута нет.", "error"));
}

const ROUTES = {
  home: showHome,
  about: showAbout,
};

function router() {
  const route = parseHash();
  const screen = ROUTES[route.page];

  if (screen === undefined) {
    showNotFound();
  } else {
    screen(...route.params);
  }
}

window.addEventListener("hashchange", router);
// ===== Шаг 3. Экран-список: ссылки на #/item/id =====
// ✎
const ITEMS = [
  { id: "52927", name: "Копчёный брискет по-монреальски" },
  { id: "52812", name: "Томлёная говяжья грудинка" },
  { id: "53105", name: "Курица на барбекю с дымком" },
];

function showCatalog() {
  const list = el("ul", "item-list");

  for (const item of ITEMS) {
    const link = el("a", "item-link", item.name);
    link.href = `#/item/${item.id}`;

    const li = el("li");
    li.append(link);
    list.append(li);
  }

  show("Каталог", list);
}

ROUTES.catalog = showCatalog;
// ===== Шаг 4. Запрос: fetch, проверка response.ok, response.json() =====
// ✎

async function getItem(id) {
  const url = `${API}?i=${id}`;

  const data = await getJson(url);

  return data.meals === null ? undefined : data.meals[0];
}
// ===== Шаг 5. Экран элемента: загрузка, данные, ошибка =====
// ✎
async function showItem(id, active) {
  const myHash = location.hash;
  const base = `#/item/${id}`;

  show("Рецепт", tabs(base, active), message("Загружаем рецепт…", "loading"));

  try {
    const item = await getItem(id);

    if (location.hash !== myHash) {
      return;
    }

    if (item === undefined) {
      showNotFound();
      return;
    }

    if (active === "ingredients") {
      const list = toIngredients(item);

      show(item.strMeal, tabs(base, active, item), ingredientsTable(list));

      return;
    }

    const img = el("img", "recipe-img");
    img.src = item.strMealThumb;
    img.alt = item.strMeal;

    const category = el("p", "meta", `Категория: ${item.strCategory}`);
    const country = el("p", "meta", `Кухня: ${item.strArea}`);

    show(
      item.strMeal,
      tabs(base, active, item),
      img,
      category,
      country,
      el("h3", "", "Приготовление"),
      el("p", "instructions", item.strInstructions),
    );
  } catch (error) {
    if (location.hash !== myHash) {
      return;
    }

    const btn = el("button", "btn", "Повторить");
    btn.addEventListener("click", () => router());

    show("Ошибка", tabs(base, active, item), message(error.message, "error"), btn);
  }
}

function searchForm(value = "") {
  const form = el("form", "search");
  const input = el("input", "search-input");

  input.name = "q";
  input.placeholder = "Например: brisket";
  input.autocomplete = "off";
  input.value = value;

  const btn = el("button", "btn", "Найти");
  btn.type = "submit";

  const hints = el("ul", "hints");

  form.append(input, btn, hints);

  let hintTimer = null;

  input.addEventListener("input", () => {
    clearTimeout(hintTimer);

    hints.innerHTML = "";

    hintTimer = setTimeout(() => showHints(input, hints), 400);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(hintTimer);

    const query = input.value.trim();

    if (query === "") {
      return;
    }

    console.log(`поиск: ${query}`);
    location.hash = `#/search/${encodeURIComponent(query)}`;
  });

  return form;
}

async function showSearch(text) {
  const query = decodeURIComponent(text || "");
  const form = searchForm(query);

  if (query === "") {
    show("Поиск рецептов", form, message("Введите название блюда."));
    return;
  }

  if (query.length < 2) {
    show("Поиск рецептов", form, message("Нужно хотя бы 2 буквы.", "error"));
    return;
  }

  const myHash = location.hash;

  show("Поиск рецептов", form, message(`Ищем «${query}»…`, "loading"));

  try {
    const items = await searchItems(query);

    if (location.hash !== myHash) {
      return;
    }

    console.log(`найдено: ${items.length}`);

    if (items.length === 0) {
      show("Поиск рецептов", form, message("Ничего не найдено."));
      return;
    }

    const list = el("ul", "item-list");

    for (const item of items) {
      const link = el("a", "item-link", item.strMeal);
      link.href = `#/item/${item.idMeal}`;

      const li = el("li");
      li.append(link);
      list.append(li);
    }

    show("Поиск рецептов", form, list);
  } catch (error) {
    if (location.hash !== myHash) {
      return;
    }

    const btn = el("button", "btn", "Повторить");
    btn.addEventListener("click", () => router());

    show("Поиск рецептов", form, message(error.message, "error"), btn);
  }
}

ROUTES.search = showSearch;

const SEARCH_API = "https://www.themealdb.com/api/json/v1/1/search.php";

async function searchItems(text) {
  const params = new URLSearchParams({
    s: text,
  });

  const url = `${SEARCH_API}?${params}`;

  const data = await getJson(url);

  return data.meals ?? [];
}
// shag 5
async function showHints(input, box) {
  const query = input.value.trim();

  box.innerHTML = "";

  if (query.length < 3) {
    return;
  }

  console.log(`подсказки: ${query}`);

  try {
    const items = await searchItems(query);

    if (input.value.trim() !== query) {
      return;
    }

    for (const item of items.slice(0, 3)) {
      const link = el("a", "item-link", item.strMeal);
      link.href = `#/item/${item.idMeal}`;

      const li = el("li");
      li.append(link);
      box.append(li);
    }
  } catch (error) {
    console.log(`подсказки не загрузились: ${error.message}`);
  }
}
function tabs(base, active, item) {
  const box = el("nav", "tabs");

  const recipe = el("a", "tab", "Рецепт");
  recipe.href = base;

  const ingredients = el("a", "tab", "Ингредиенты");
  ingredients.href = `${base}/ingredients`;

  if (active === "ingredients") {
    ingredients.classList.add("is-active");
  } else {
    recipe.classList.add("is-active");
  }

  box.append(recipe, ingredients);

  if (item !== undefined) {
    box.append(favButton(item));
  }

  return box;
}

function showItemTab(id, view) {
  if (view === "ingredients") {
    showItem(id, "ingredients");
  } else {
    showItem(id, "recipe");
  }
}

ROUTES.item = showItemTab;

function toIngredients(item) {
  const list = [];

  for (let i = 1; i <= 20; i++) {
    const name = item[`strIngredient${i}`];
    const measure = item[`strMeasure${i}`];

    if (name && name.trim() !== "") {
      list.push({
        name: name.trim(),
        measure: measure?.trim() ?? "",
      });
    }
  }

  return list;
}
function ingredientsTable(list) {
  if (list.length === 0) {
    return message("Нет данных об ингредиентах.");
  }

  const table = el("table", "ingredients-table");

  const head = el("tr");

  head.append(el("th", "", "Ингредиент"), el("th", "", "Количество"));

  table.append(head);

  for (const item of list) {
    const row = el("tr");

    row.append(el("td", "", item.name), el("td", "", item.measure || "—"));

    table.append(row);
  }

  return table;
}

const TEN_MINUTES = 10 * 60 * 1000;
const TIMEOUT = 5000;
const cache = new Map();

async function getJson(url) {
  const saved = cache.get(url);

  if (saved !== undefined && Date.now() - saved.time < TEN_MINUTES) {
    console.log(`из кэша: ${url}`);
    return saved.data;
  }

  console.log(`запрос: ${url}`);

  const controller = new AbortController();

  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`сервер ответил ${response.status}`);
    }

    const data = await response.json();

    cache.set(url, {
      data: data,
      time: Date.now(),
    });

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Сервер не ответил за 5 секунд");
    }

    if (error.name === "TypeError") {
      throw new Error("Нет связи с сервером — проверьте интернет");
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}
const FAV_KEY = "smokerhouse-favorites";

function loadFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem(FAV_KEY));

    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list));

  console.log(`в избранном: ${list.length}`);
}

function isFavorite(id) {
  return loadFavorites().some((f) => f.id === id);
}

function favButton(item) {
  const btn = el("button", "fav-btn");
  const id = item.idMeal;

  btn.type = "button";

  function paint() {
    const on = isFavorite(id);

    btn.textContent = on ? "★ В избранном" : "☆ В избранное";
    btn.setAttribute("aria-pressed", String(on));
  }

  btn.addEventListener("click", () => {
    let list = loadFavorites();

    if (isFavorite(id)) {
      list = list.filter((f) => f.id !== id);
    } else {
      list.push({
        id: id,
        name: item.strMeal,
        area: item.strArea,
        image: item.strMealThumb,
      });
    }

    saveFavorites(list);
    paint();
  });

  paint();

  return btn;
}

function showFavorites() {
  const list = loadFavorites();

  if (list.length === 0) {
    show("Избранное", message("Пока пусто. Откройте рецепт и нажмите ☆."));
    return;
  }

  const ul = el("ul", "item-list");

  for (const item of list) {
    const link = el("a", "item-link");
    link.href = `#/item/${item.id}`;

    const img = el("img", "fav-img");
    img.src = item.image;
    img.alt = item.name;

    link.append(img, el("p", "", item.name), el("span", "meta", item.area));

    const li = el("li");
    li.append(link);
    ul.append(li);
  }

  show("Избранное", ul);
}

ROUTES.favorites = showFavorites;

const OFFLINE_TEXT = "Нет интернета — новые данные не загрузятся";
const offline = el("p", "offline", OFFLINE_TEXT);

offline.hidden = navigator.onLine;

document.body.prepend(offline);

window.addEventListener("offline", () => {
  offline.hidden = false;
  console.log("сеть: нет");
});

window.addEventListener("online", () => {
  offline.hidden = true;
  console.log("сеть: есть");
  router();
});
// ===== Запуск =====
router();
