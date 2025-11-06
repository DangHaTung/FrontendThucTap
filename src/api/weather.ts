export type WeatherNow = {
  temperatureC: number;
  description: string;
  iconUrl: string;
};

const OPEN_WEATHER_BASE = 'https://api.openweathermap.org/data/2.5/weather';

function getApiKey(): string | undefined {
  // Vite exposes env vars as import.meta.env
  const key = (import.meta as any).env?.VITE_WEATHER_API_KEY as string | undefined;
  const trimmed = typeof key === 'string' ? key.trim() : undefined;
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function buildIconUrl(iconCode: string): string {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

function mapWeather(data: any): WeatherNow {
  const temperatureC = typeof data?.main?.temp === 'number' ? Math.round(data.main.temp) : 0;
  const weather0 = Array.isArray(data?.weather) && data.weather.length > 0 ? data.weather[0] : undefined;
  const description = weather0?.description ?? '';
  const iconUrl = weather0?.icon ? buildIconUrl(weather0.icon) : '';
  return { temperatureC, description, iconUrl };
}

// --- Open-Meteo Fallback (no API key required) ---
// Weather code mapping (simplified)
const WMO_CODE_TO_TEXT: Record<number, string> = {
  0: 'Trời quang',
  1: 'Ít mây',
  2: 'Có mây',
  3: 'Nhiều mây',
  45: 'Sương mù',
  48: 'Sương mù đóng băng',
  51: 'Mưa phùn nhẹ',
  53: 'Mưa phùn',
  55: 'Mưa phùn nặng hạt',
  61: 'Mưa nhẹ',
  63: 'Mưa vừa',
  65: 'Mưa to',
  66: 'Mưa lạnh nhẹ',
  67: 'Mưa lạnh nặng',
  71: 'Tuyết nhẹ',
  73: 'Tuyết vừa',
  75: 'Tuyết to',
  80: 'Mưa rào nhẹ',
  81: 'Mưa rào vừa',
  82: 'Mưa rào to',
  95: 'Dông',
  96: 'Dông có mưa đá nhẹ',
  99: 'Dông có mưa đá mạnh'
};

function wmoToIcon(code: number): string {
  // Simple emoji data URL as icon to avoid bundling assets
  // Sun, cloud, rain, thunder
  const emoji = code === 0 ? '☀️' :
    (code >= 1 && code <= 3) ? '⛅' :
    (code >= 51 && code <= 67) || (code >= 80 && code <= 82) ? '🌧️' :
    (code >= 71 && code <= 75) ? '❄️' :
    (code >= 95) ? '⛈️' : '☁️';
  // Create a simple SVG data URL with the emoji
  const svg = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='48'>${emoji}</text></svg>`);
  return `data:image/svg+xml;charset=utf-8,${svg}`;
}

async function fetchOpenMeteoByCoords(lat: number, lon: number): Promise<WeatherNow> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const json = await res.json();
  const t = Math.round(json?.current_weather?.temperature ?? 0);
  const code = Number(json?.current_weather?.weathercode ?? 0);
  const description = WMO_CODE_TO_TEXT[code] ?? 'Thời tiết';
  const iconUrl = wmoToIcon(code);
  return { temperatureC: t, description, iconUrl };
}

async function fetchOpenMeteoByCity(city: string): Promise<WeatherNow> {
  // Geocode to coords first
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=vi`; 
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) throw new Error(`Open-Meteo geocoding HTTP ${geoRes.status}`);
  const geo = await geoRes.json();
  const place = Array.isArray(geo?.results) && geo.results.length > 0 ? geo.results[0] : null;
  if (!place) throw new Error('Không tìm thấy vị trí');
  return fetchOpenMeteoByCoords(place.latitude, place.longitude);
}

export async function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherNow> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return fetchOpenMeteoByCoords(lat, lon);
  }
  try {
    const url = `${OPEN_WEATHER_BASE}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);
    const json = await res.json();
    return mapWeather(json);
  } catch (err: any) {
    // Fallback if key invalid or other error
    return fetchOpenMeteoByCoords(lat, lon);
  }
}

export async function fetchWeatherByCity(city: string): Promise<WeatherNow> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return fetchOpenMeteoByCity(city);
  }
  try {
    const url = `${OPEN_WEATHER_BASE}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=vi`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);
    const json = await res.json();
    return mapWeather(json);
  } catch (err: any) {
    // Fallback if key invalid or other error
    return fetchOpenMeteoByCity(city);
  }
}


