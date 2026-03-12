// ─── 날씨 코드 → 한국어 설명 ──────────────────────────────────────────────────
const WEATHER_DESCRIPTIONS = {
  0: "맑음", 1: "대체로 맑음", 2: "부분 흐림", 3: "흐림",
  45: "안개", 48: "안개",
  51: "약한 이슬비", 53: "이슬비", 55: "강한 이슬비",
  61: "약한 비", 63: "비", 65: "강한 비",
  71: "약한 눈", 73: "눈", 75: "강한 눈",
  80: "소나기", 81: "소나기", 82: "강한 소나기",
  95: "뇌우", 96: "우박 동반 뇌우", 99: "우박 동반 뇌우",
};

const WEATHER_ICONS = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌧️",
  61: "🌧️", 63: "🌧️", 65: "🌧️",
  71: "🌨️", 73: "❄️", 75: "❄️",
  80: "🌦️", 81: "🌧️", 82: "⛈️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

// ─── 미세먼지 등급 ─────────────────────────────────────────────────────────────
function getDustGrade(pm10, pm25) {
  const grade = (value, thresholds) => {
    if (value <= thresholds[0]) return { label: "좋음", cls: "good" };
    if (value <= thresholds[1]) return { label: "보통", cls: "normal" };
    if (value <= thresholds[2]) return { label: "나쁨", cls: "bad" };
    return { label: "매우나쁨", cls: "very-bad" };
  };
  return {
    pm10: grade(pm10, [30, 80, 150]),
    pm25: grade(pm25, [15, 35, 75]),
  };
}

// ─── Open-Meteo 날씨 API ───────────────────────────────────────────────────────
async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    timezone: "Asia/Seoul",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("날씨 데이터를 가져오지 못했습니다.");
  return res.json();
}

// ─── 에어코리아 미세먼지 API ───────────────────────────────────────────────────
async function fetchAirQuality(sidoName) {
  const params = new URLSearchParams({
    serviceKey: CONFIG.AIR_KOREA_API_KEY,
    returnType: "json",
    numOfRows: "10",
    pageNo: "1",
    sidoName: sidoName,
    ver: "1.0",
  });
  const url = `https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("미세먼지 데이터를 가져오지 못했습니다.");
  const data = await res.json();
  const items = data?.response?.body?.items;
  if (!items || items.length === 0) throw new Error("측정 데이터가 없습니다.");
  return items[0]; // 가장 가까운 측정소 데이터
}

// ─── 위도/경도 → 시도명 변환 (간이) ──────────────────────────────────────────
function getSidoFromCoords(lat, lon) {
  // 주요 시도 좌표 범위 (간략 매핑)
  if (lat >= 37.4 && lat <= 37.7 && lon >= 126.7 && lon <= 127.3) return "서울";
  if (lat >= 37.3 && lat <= 37.7 && lon >= 126.5 && lon <= 127.0) return "인천";
  if (lat >= 37.2 && lat <= 37.9 && lon >= 126.8 && lon <= 127.8) return "경기";
  if (lat >= 35.0 && lat <= 35.3 && lon >= 128.8 && lon <= 129.3) return "부산";
  if (lat >= 35.7 && lat <= 36.1 && lon >= 128.4 && lon <= 128.7) return "대구";
  if (lat >= 35.4 && lat <= 35.7 && lon >= 126.7 && lon <= 127.2) return "광주";
  if (lat >= 36.2 && lat <= 36.6 && lon >= 127.2 && lon <= 127.6) return "대전";
  if (lat >= 35.5 && lat <= 35.6 && lon >= 129.2 && lon <= 129.4) return "울산";
  return "서울"; // 기본값
}

// ─── UI 렌더링 ─────────────────────────────────────────────────────────────────
function renderWeather(data) {
  const c = data.current;
  const code = c.weather_code;
  document.getElementById("weather-icon").textContent = WEATHER_ICONS[code] ?? "🌡️";
  document.getElementById("weather-desc").textContent = WEATHER_DESCRIPTIONS[code] ?? "알 수 없음";
  document.getElementById("temperature").textContent = `${Math.round(c.temperature_2m)}°C`;
  document.getElementById("feels-like").textContent = `체감 ${Math.round(c.apparent_temperature)}°C`;
  document.getElementById("humidity").textContent = `습도 ${c.relative_humidity_2m}%`;
  document.getElementById("wind").textContent = `바람 ${c.wind_speed_10m} km/h`;
  document.getElementById("precipitation").textContent = `강수 ${c.precipitation} mm`;
}

function renderAirQuality(item) {
  const pm10 = Number(item.pm10Value);
  const pm25 = Number(item.pm25Value);
  const grades = getDustGrade(pm10, pm25);

  const pm10El = document.getElementById("pm10");
  pm10El.textContent = `미세먼지 (PM10) ${pm10} ㎍/㎥ · ${grades.pm10.label}`;
  pm10El.className = `dust-card ${grades.pm10.cls}`;

  const pm25El = document.getElementById("pm25");
  pm25El.textContent = `초미세먼지 (PM2.5) ${pm25} ㎍/㎥ · ${grades.pm25.label}`;
  pm25El.className = `dust-card ${grades.pm25.cls}`;

  document.getElementById("station-name").textContent = `📍 ${item.stationName} 측정소`;
}

function setStatus(msg, isError = false) {
  const el = document.getElementById("status");
  el.textContent = msg;
  el.className = isError ? "status error" : "status";
}

// ─── 메인 실행 ─────────────────────────────────────────────────────────────────
async function loadData() {
  setStatus("위치 정보를 가져오는 중...");
  document.getElementById("refresh-btn").disabled = true;

  try {
    const pos = await new Promise((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
    );
    const { latitude: lat, longitude: lon } = pos.coords;
    const sido = getSidoFromCoords(lat, lon);

    setStatus("날씨 및 미세먼지 데이터 로딩 중...");

    const [weatherData, airData] = await Promise.all([
      fetchWeather(lat, lon),
      fetchAirQuality(sido),
    ]);

    renderWeather(weatherData);
    renderAirQuality(airData);

    const now = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
    setStatus(`마지막 업데이트: ${now}`);
  } catch (err) {
    if (err.code === 1) {
      setStatus("위치 권한이 거부되었습니다. 브라우저 설정에서 위치 허용 후 새로고침하세요.", true);
    } else {
      setStatus(`오류: ${err.message}`, true);
    }
  } finally {
    document.getElementById("refresh-btn").disabled = false;
  }
}

document.getElementById("refresh-btn").addEventListener("click", loadData);
loadData();
