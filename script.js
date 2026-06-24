const form = document.getElementById("route-form");
const startInput = document.getElementById("start-input");
const endInput = document.getElementById("end-input");
const resultSection = document.getElementById("result");
const startNameEl = document.getElementById("start-name");
const endNameEl = document.getElementById("end-name");
const distanceEl = document.getElementById("distance");
const mapLink = document.getElementById("map-link");
const messageEl = document.getElementById("message");

const GEOCODE_PROXY = "/.netlify/functions/geocode";

async function geocode(place) {
  const params = new URLSearchParams({ query: place });
  const response = await fetch(`${GEOCODE_PROXY}?${params}`);
  if (!response.ok) {
    throw new Error("위치 조회에 실패했습니다. 잠시 후 다시 시도해주세요.");
  }

  const data = await response.json();
  if (!data || data.length === 0) {
    return null;
  }

  return {
    name: data[0].display_name,
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon),
  };
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.style.color = isError ? "#991b1b" : "#1e3a8a";
  messageEl.style.background = isError ? "#fee2e2" : "#eff6ff";
  messageEl.style.borderColor = isError ? "#fecaca" : "#bfdbfe";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultSection.classList.add("hidden");
  showMessage("검색 중입니다...", false);

  const startQuery = startInput.value.trim();
  const endQuery = endInput.value.trim();

  if (!startQuery || !endQuery) {
    showMessage("출발지와 도착지를 모두 입력해주세요.", true);
    return;
  }

  try {
    const [startLocation, endLocation] = await Promise.all([
      geocode(startQuery),
      geocode(endQuery),
    ]);

    if (!startLocation || !endLocation) {
      showMessage("출발지 또는 도착지를 찾을 수 없습니다. 정확한 명칭으로 다시 시도하세요.", true);
      return;
    }

    const distanceKm = calculateDistance(
      startLocation.lat,
      startLocation.lon,
      endLocation.lat,
      endLocation.lon
    );

    startNameEl.textContent = startLocation.name;
    endNameEl.textContent = endLocation.name;
    distanceEl.textContent = `${distanceKm.toFixed(2)} km`;

    const routeUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${startLocation.lat},${startLocation.lon};${endLocation.lat},${endLocation.lon}`;
    mapLink.href = routeUrl;
    mapLink.textContent = "지도에서 보기";

    showMessage("거리 계산이 완료되었습니다.", false);
    resultSection.classList.remove("hidden");
  } catch (error) {
    console.error(error);
    showMessage(error.message || "알 수 없는 오류가 발생했습니다.", true);
  }
});
