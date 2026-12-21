# Мой проект — SPA на своем API

Личный проект Проекта 3: SPA на чистом JavaScript с внешним API. Защита — 22 декабря.

## Как запустить

1. Откройте папку в VS Code.
2. index.html — правый клик → Open with Live Server.
3. Код — в script.js по шагам урока 52. Помощники el, show, message, retryButton и setActive уже готовы.

## Выберите API

Все API ниже бесплатные и без ключа. Перед работой откройте пример адреса в браузере и посмотрите ответ JSON.

| API                      | Что внутри                              | Пример: список                                                                                     | Пример: один элемент                                                           |
| ------------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| REST Countries           | страны: флаги, столицы, население       | https://restcountries.com/v3.1/all?fields=name,flags,capital,region,cca3                           | https://restcountries.com/v3.1/alpha/KAZ                                       |
| TheMealDB                | рецепты: блюда, категории, ингредиенты  | https://www.themealdb.com/api/json/v1/1/search.php?s=chicken                                       | https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772                     |
| Rick and Morty           | персонажи и эпизоды, страницы и фильтры | https://rickandmortyapi.com/api/character?page=1                                                   | https://rickandmortyapi.com/api/character/1                                    |
| PokeAPI                  | покемоны: характеристики и картинки     | https://pokeapi.co/api/v2/pokemon?limit=20                                                         | https://pokeapi.co/api/v2/pokemon/pikachu                                      |
| Open Library             | книги: поиск, авторы, обложки           | https://openlibrary.org/search.json?q=abai                                                         | https://openlibrary.org/works/OL45804W.json                                    |
| Art Institute of Chicago | картины музея с изображениями           | https://api.artic.edu/api/v1/artworks?limit=12&fields=id,title,artist_display,image_id             | https://api.artic.edu/api/v1/artworks/27992                                    |
| Dog CEO                  | породы собак и фото                     | https://dog.ceo/api/breeds/list/all                                                                | https://dog.ceo/api/breed/husky/images/random/3                                |
| Open-Meteo               | своя версия погоды: прогноз, воздух     | https://air-quality-api.open-meteo.com/v1/air-quality?latitude=43.25&longitude=76.92&current=pm2_5 | https://geocoding-api.open-meteo.com/v1/search?name=Almaty&count=5&language=ru |

Можно взять другой API, если он бесплатный, без ключа и открывается в браузере, — покажите преподавателю.

## Заполните про свой проект

# SMOKEHOUSE

SPA-приложение с рецептами приготовления мяса в смокере.

## Возможности

- Главная страница
- Каталог рецептов
- Просмотр отдельного рецепта
- Загрузка данных через API
- Обработка ошибок
- Повторный запрос

## API

TheMealDB API
https://www.themealdb.com/api.php

Используемые поля:

- idMeal — идентификатор рецепта
- strMeal — название блюда
- strMealThumb — фотография
- strCategory — категория
- strArea — кухня
- strIngredient1–20 — ингредиенты
- strMeasure1–20 — количество
- strInstructions — приготовление

## Маршруты

- #/home — главная
- #/catalog — каталог
- #/item/52927 — рецепт
- #/about — о проекте

## Технологии

HTML, CSS, JavaScript, SPA, Fetch API, Async/Await.

## Поиск рецептов

Поиск выполняется по названию блюда через TheMealDB API.

Адрес запроса:
https://www.themealdb.com/api/json/v1/1/search.php?s=brisket

Если рецепты не найдены, API возвращает {"meals": null}.
Для обработки пустого результата используется data.meals ?? [].

Результаты отображаются списком со ссылками на рецепты.

При вводе от трех символов появляются до трех подсказок
с задержкой 400 мс (debounce).

Маршрут поиска: #/search/{text}

## Вкладки

- Рецепт — фотография и описание приготовления.
- Ингредиенты — список продуктов и их количество.

## Вкладки

Страница рецепта имеет две вкладки:

- Рецепт — фотография и описание приготовления.
- Ингредиенты — таблица продуктов и их количества.

Маршруты:

- #/item/52927 — рецепт.
- #/item/52927/ingredients — ингредиенты.

Активная вкладка выделяется цветом.
При обновлении страницы и переходе назад вкладка сохраняется.

Поля strIngredient1–20 и strMeasure1–20 преобразуются
в массив объектов с помощью функции toIngredients().

## Кэширование

Все запросы к API выполняются через функцию getJson().

Ответы сохраняются в Map на 10 минут.
Повторные запросы по тому же адресу берутся из кэша.
После истечения 10 минут данные запрашиваются заново.
При обновлении страницы кэш очищается.

## Избранное и ошибки

Рецепты можно добавлять в избранное и удалять
с помощью кнопки-звёздочки.

Избранное сохраняется в localStorage под ключом
smokerhouse-favorites.

Для каждого рецепта сохраняются:

- ID
- Название
- Кухня
- Фотография

Маршрут избранного: #/favorites.

Ошибки сети обрабатываются через try/catch.
Таймаут запроса составляет 5 секунд.
Для отмены запроса используется AbortController.
Таймер очищается в finally.

При отключении интернета появляется предупреждение.
При восстановлении соединения экран загружается повторно.

## Адаптивность

Мобильная версия реализована через media-запрос
при ширине экрана до 600px.

Для телефона адаптированы меню, поиск, вкладки,
фотографии, таблица ингредиентов и каталог.
