console.log("main.js подключен");

import { getItem, searchItems } from "./api.js";
import { el, show, message, retryButton } from "./ui.js";
import { loadFavorites, saveFavorites, isFavorite } from "./storage.js";
import { getPosition, distanceKm, permissionState } from "./geo.js";
// ===== Мой проект =====
// Название: ✎

const CAPITALS = [
  { name: "Астана", lat: 51.17, lon: 71.43 },
  { name: "Ташкент", lat: 41.31, lon: 69.28 },
  { name: "Бишкек", lat: 42.87, lon: 74.59 },
  { name: "Душанбе", lat: 38.56, lon: 68.77 },
  { name: "Ашхабад", lat: 37.95, lon: 58.38 },
];

const nav = document.querySelector("#nav");

// Подсветить пункт меню: data-page у ссылки совпадает с экраном
function setActive(page) {
  let current = page;

  if (page === "item") {
    current = "catalog";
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
  show("SmokerHouse", message("Брискет и мясо в смокере"));
}
async function showHere() {
  const myHash = location.hash;
  const state = await permissionState();

  if (location.hash !== myHash) {
    return;
  }
  const btn = el("button", "btn", "📍 Где я?");
  const result = el("div", "result");

  async function locate() {
    try {
      const pos = await getPosition();

      result.innerHTML = "";

      const coords = el("p", "message", `Координаты: ${pos.lat.toFixed(2)}, ${pos.lon.toFixed(2)}`);

      const accuracy = el("p", "message", `Точность: ±${pos.accuracy} м`);

      const link = el("a", "btn", "Открыть на карте");

      link.href = `https://www.openstreetmap.org/?mlat=${pos.lat}&mlon=${pos.lon}#map=15/${pos.lat}/${pos.lon}`;

      result.append(coords, accuracy, link);
      const distances = CAPITALS.map((city) => {
        return {
          name: city.name,
          km: distanceKm(pos, city),
        };
      });

      distances.sort((a, b) => a.km - b.km);

      const nearest = distances[0];

      const title = el(
        "h3",
        "",
        `Ближайшая столица: ${nearest.name} — ${Math.round(nearest.km)} км`,
      );

      const list = el("ul", "item-list");

      for (const city of distances.slice(1)) {
        const li = el("li", "message", `${city.name} — ${Math.round(city.km)} км`);

        list.append(li);
      }

      result.append(title, list);
    } catch (error) {
      result.textContent = error.message;
    }
  }
  if (state === "granted") {
    show("Моё местоположение", result);
    locate();
    return;
  }

  if (state === "denied") {
    const text = message(
      "Нажмите на значок слева от адреса → Местоположение → Разрешить и обновите страницу.",
      "error",
    );

    show("Моё местоположение", text);
    return;
  }

  btn.addEventListener("click", locate);

  show("Моё местоположение", btn, result);
}
function showAbout() {
  show("О проекте", message("Каталог рецептов приготовления мяса в смокере."));
}

function showNotFound() {
  show("Страница не найдена", message("Такого маршрута нет.", "error"));
}

const ROUTES = {
  home: showHome,
  here: showHere,
  about: showAbout,
};

function router() {
  const route = parseHash();
  const screen = ROUTES[route.page];

  if (typeof screen !== "function") {
    showNotFound();
  } else {
    screen(...route.params);
  }

  setActive(route.page);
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

    const btn = retryButton();

    show("Ошибка", tabs(base, active), message(error.message, "error"), btn);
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

    const btn = retryButton();

    show("Поиск рецептов", form, message(error.message, "error"), btn);
  }
}

ROUTES.search = showSearch;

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
