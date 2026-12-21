const FAV_KEY = "smokerhouse-favorites";

export function loadFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem(FAV_KEY));

    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

export function saveFavorites(list) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list));

  console.log(`в избранном: ${list.length}`);
}

export function isFavorite(id) {
  return loadFavorites().some((f) => f.id === id);
}
