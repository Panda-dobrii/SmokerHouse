console.log("geo.js подключен");

// shag 2
const GEO_TEXT = {
  1: "Вы не разрешили доступ к местоположению",
  2: "Не удалось определить место — проверьте GPS или Wi-Fi",
  3: "Место определялось слишком долго — попробуйте ещё раз",
};

export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Браузер не умеет определять место"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(toPlace(pos)),
      (error) => reject(new Error(GEO_TEXT[error.code] || error.message)),
      { timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

function toPlace(pos) {
  return {
    lat: Number(pos.coords.latitude.toFixed(2)),
    lon: Number(pos.coords.longitude.toFixed(2)),
    accuracy: Math.round(pos.coords.accuracy),
  };
}
export function distanceKm(a, b) {
  const R = 6371;
  const rad = (deg) => (deg * Math.PI) / 180;
  const sq = (x) => x * x;

  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);

  const h =
    sq(Math.sin(dLat / 2)) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * sq(Math.sin(dLon / 2));

  return 2 * R * Math.asin(Math.sqrt(h));
}
export async function permissionState() {
  if (!navigator.permissions) {
    return "prompt";
  }

  const status = await navigator.permissions.query({
    name: "geolocation",
  });

  return status.state;
}
