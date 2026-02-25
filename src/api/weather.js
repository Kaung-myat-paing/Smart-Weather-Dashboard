import axios from 'axios';

const API_KEY = import.meta.env.VITE_OWM_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

// ── SECURITY: allowlist of valid units values ──────────────────────
const VALID_UNITS = new Set(['metric', 'imperial', 'standard']);

// ── SECURITY: icon code allowlist (OWM format: 2 digits + "d"|"n") ─
const ICON_CODE_RE = /^[0-9]{2}[dn]$/;

/**
 * Sanitise a city name before sending to the API:
 *  - Must be a non-empty string
 *  - Max 100 characters (prevents abuse / unexpectedly large URLs)
 *  - Strip leading/trailing whitespace
 *  - Block characters that have no place in a city name
 */
function sanitizeCity(raw) {
    if (typeof raw !== 'string') throw new Error('INVALID_INPUT');
    const trimmed = raw.trim();
    if (!trimmed) throw new Error('EMPTY_INPUT');
    if (trimmed.length > 100) throw new Error('INPUT_TOO_LONG');
    // Allow: letters (inc. unicode/accented), spaces, hyphens, commas, apostrophes, dots
    // Reject script-injection attempts: <, >, &, ", ', backtick, semicolon etc.
    if (/[<>&"`;{}()\[\]\\=+*%$#@!^|]/.test(trimmed)) throw new Error('INVALID_CHARS');
    return trimmed;
}

/**
 * Fetch current weather + 5-day forecast for a city name.
 * Returns { current, forecast, geo } or throws a typed error.
 */
export async function fetchWeatherByCity(city, units = 'metric') {
    // Guard: API key
    if (!API_KEY || API_KEY === 'your_openweathermap_api_key_here') {
        throw new Error('Missing API key. Add VITE_OWM_API_KEY to your .env file.');
    }

    // Guard: units allowlist (prevents parameter injection)
    if (!VALID_UNITS.has(units)) {
        throw new Error('INVALID_UNITS');
    }

    // Guard: city input sanitization
    const safeCity = sanitizeCity(city);

    // 1. Geocoding: city name → lat/lon
    const geoRes = await axios.get(`${GEO_URL}/direct`, {
        params: { q: safeCity, limit: 1, appid: API_KEY },
        timeout: 8000,
    });

    if (!geoRes.data || geoRes.data.length === 0) {
        throw new Error('CITY_NOT_FOUND');
    }

    const { lat, lon, name, country, state } = geoRes.data[0];

    // 2. Current weather + forecast in parallel
    const [currentRes, forecastRes] = await Promise.all([
        axios.get(`${BASE_URL}/weather`, {
            params: { lat, lon, units, appid: API_KEY },
            timeout: 8000,
        }),
        axios.get(`${BASE_URL}/forecast`, {
            params: { lat, lon, units, cnt: 40, appid: API_KEY },
            timeout: 8000,
        }),
    ]);

    return {
        geo: { name, country, state: state ?? null, lat, lon },
        current: currentRes.data,
        forecast: forecastRes.data,
    };
}

/**
 * Build the OpenWeatherMap icon URL from an icon code.
 * Validates the icon code against an allowlist before use
 * to prevent open-redirect / URL-injection via API data.
 */
export function owmIconUrl(iconCode) {
    if (typeof iconCode !== 'string' || !ICON_CODE_RE.test(iconCode)) {
        // Return a safe, known-good fallback icon rather than crashing
        return 'https://openweathermap.org/img/wn/01d@2x.png';
    }
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

/**
 * Extract one representative entry per day from forecast list.
 * First entry of each calendar day (in city-local time) is chosen.
 * Returns at most 5 days.
 */
export function parseDailyForecast(forecastList = [], timezoneOffset = 0) {
    if (!Array.isArray(forecastList)) return [];

    const seen = new Set();
    const result = [];

    for (const item of forecastList) {
        // Derive the city-local calendar date in UTC representation
        const localDate = new Date((item.dt + timezoneOffset) * 1000);
        const dayKey = localDate.toISOString().slice(0, 10); // YYYY-MM-DD

        if (!seen.has(dayKey) && result.length < 5) {
            seen.add(dayKey);
            result.push(item);
        }
    }

    return result;
}

// Export sanitizeCity for testing purposes
export { sanitizeCity };
