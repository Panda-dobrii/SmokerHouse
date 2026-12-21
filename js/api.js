const API = "https://www.themealdb.com/api/json/v1/1/lookup.php";
const SEARCH_API = "https://www.themealdb.com/api/json/v1/1/search.php";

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

export async function getItem(id) {
  const url = `${API}?i=${id}`;
  const data = await getJson(url);

  return data.meals === null ? undefined : data.meals[0];
}

export async function searchItems(text) {
  const params = new URLSearchParams({
    s: text,
  });

  const url = `${SEARCH_API}?${params}`;
  const data = await getJson(url);

  return data.meals ?? [];
}
