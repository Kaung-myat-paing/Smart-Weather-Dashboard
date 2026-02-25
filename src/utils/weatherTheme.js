/**
 * Maps OpenWeatherMap weather condition codes → visual theme.
 * https://openweathermap.org/weather-conditions
 *
 * The THEMES map is frozen at module level (computed once, never mutated).
 */

const THEMES = Object.freeze({
    clear: Object.freeze({
        bgClass: 'bg-weather-clear',
        emoji: '☀️',
        label: 'Sunny',
        accent: '#ffd200',
        textAccent: '#fff6cc',
    }),
    clouds: Object.freeze({
        bgClass: 'bg-weather-clouds',
        emoji: '⛅',
        label: 'Cloudy',
        accent: '#b0bec5',
        textAccent: '#e3eaed',
    }),
    rain: Object.freeze({
        bgClass: 'bg-weather-rain',
        emoji: '🌧️',
        label: 'Rainy',
        accent: '#4fc3f7',
        textAccent: '#b3e5fc',
    }),
    drizzle: Object.freeze({
        bgClass: 'bg-weather-drizzle',
        emoji: '🌦️',
        label: 'Drizzle',
        accent: '#80cbc4',
        textAccent: '#b2dfdb',
    }),
    thunderstorm: Object.freeze({
        bgClass: 'bg-weather-thunderstorm',
        emoji: '⛈️',
        label: 'Thunderstorm',
        accent: '#ce93d8',
        textAccent: '#e1bee7',
    }),
    snow: Object.freeze({
        bgClass: 'bg-weather-snow',
        emoji: '❄️',
        label: 'Snowy',
        accent: '#b3e5fc',
        textAccent: '#1a237e',
    }),
    mist: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '🌫️',
        label: 'Misty',
        accent: '#b0bec5',
        textAccent: '#eceff1',
    }),
    smoke: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '💨',
        label: 'Smoky',
        accent: '#9e9e9e',
        textAccent: '#f5f5f5',
    }),
    haze: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '🌁',
        label: 'Hazy',
        accent: '#9e9e9e',
        textAccent: '#f5f5f5',
    }),
    dust: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '🌪️',
        label: 'Dusty',
        accent: '#d7ccc8',
        textAccent: '#efebe9',
    }),
    fog: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '🌫️',
        label: 'Foggy',
        accent: '#90a4ae',
        textAccent: '#eceff1',
    }),
    sand: Object.freeze({
        bgClass: 'bg-weather-mist',
        emoji: '🌪️',
        label: 'Sandy',
        accent: '#d7ccc8',
        textAccent: '#efebe9',
    }),
    ash: Object.freeze({
        bgClass: 'bg-weather-thunderstorm',
        emoji: '🌋',
        label: 'Volcanic Ash',
        accent: '#9e9e9e',
        textAccent: '#f5f5f5',
    }),
    squall: Object.freeze({
        bgClass: 'bg-weather-rain',
        emoji: '💨',
        label: 'Squall',
        accent: '#4fc3f7',
        textAccent: '#b3e5fc',
    }),
    tornado: Object.freeze({
        bgClass: 'bg-weather-thunderstorm',
        emoji: '🌪️',
        label: 'Tornado',
        accent: '#ce93d8',
        textAccent: '#e1bee7',
    }),
});

const DEFAULT_THEME = Object.freeze({
    bgClass: 'bg-weather-default',
    emoji: '🌡️',
    accent: '#90caf9',
    textAccent: '#e3f2fd',
});

export function getWeatherTheme(weatherMain) {
    // Defensive: tolerate null / undefined / non-string inputs
    if (!weatherMain || typeof weatherMain !== 'string') return { ...DEFAULT_THEME, label: '' };
    const key = weatherMain.toLowerCase().trim();
    return THEMES[key] ?? { ...DEFAULT_THEME, label: weatherMain };
}

/** Format a UNIX timestamp to a short weekday string in the city's local timezone */
export function formatDay(unixTs, timezoneOffset = 0) {
    if (typeof unixTs !== 'number' || typeof timezoneOffset !== 'number') return '---';
    const date = new Date((unixTs + timezoneOffset) * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

/** Capitalise first letter of each word; safe against null */
export function titleCase(str = '') {
    if (!str || typeof str !== 'string') return '';
    return str.replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.slice(1));
}

/** Convert m/s → km/h */
export function msToKph(ms) {
    if (typeof ms !== 'number' || isNaN(ms)) return 0;
    return Math.round(ms * 3.6);
}

/** Convert m/s → mph */
export function msToMph(ms) {
    if (typeof ms !== 'number' || isNaN(ms)) return 0;
    return Math.round(ms * 2.237);
}

/** UV index severity label */
export function uvLabel(index) {
    if (typeof index !== 'number' || index < 0) return { text: 'Unknown', color: '#9e9e9e' };
    if (index <= 2) return { text: 'Low', color: '#66bb6a' };
    if (index <= 5) return { text: 'Moderate', color: '#ffa726' };
    if (index <= 7) return { text: 'High', color: '#ef5350' };
    if (index <= 10) return { text: 'Very High', color: '#ab47bc' };
    return { text: 'Extreme', color: '#f44336' };
}
