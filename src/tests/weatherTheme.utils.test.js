/**
 * weatherTheme.utils.test.js
 *
 * Tests for src/utils/weatherTheme.js
 */
import { describe, it, expect } from 'vitest';
import {
    getWeatherTheme,
    formatDay,
    titleCase,
    msToKph,
    msToMph,
    uvLabel,
} from '../utils/weatherTheme';

// ────────────────────────────────────────────────────────────────
//  getWeatherTheme
// ────────────────────────────────────────────────────────────────
describe('getWeatherTheme', () => {
    it('returns the correct theme for "Clear" (case-insensitive)', () => {
        const t = getWeatherTheme('Clear');
        expect(t.bgClass).toBe('bg-weather-clear');
        expect(t.emoji).toBe('☀️');
    });

    it('is case-insensitive', () => {
        expect(getWeatherTheme('RAIN').bgClass).toBe('bg-weather-rain');
        expect(getWeatherTheme('rain').bgClass).toBe('bg-weather-rain');
        expect(getWeatherTheme('Rain').bgClass).toBe('bg-weather-rain');
    });

    it('handles all 15 known OWM weather condition strings', () => {
        const knownKeys = [
            'clear', 'clouds', 'rain', 'drizzle', 'thunderstorm',
            'snow', 'mist', 'smoke', 'haze', 'dust', 'fog', 'sand', 'ash', 'squall', 'tornado',
        ];
        for (const key of knownKeys) {
            const t = getWeatherTheme(key);
            expect(t.bgClass).toMatch(/^bg-weather-/);
            expect(t.emoji).toBeTruthy();
        }
    });

    it('returns the default theme for an unknown weather string', () => {
        const t = getWeatherTheme('HailStorm');
        expect(t.bgClass).toBe('bg-weather-default');
    });

    it('returns the default theme for an empty string', () => {
        const t = getWeatherTheme('');
        expect(t.bgClass).toBe('bg-weather-default');
    });

    it('does not crash for null input', () => {
        expect(() => getWeatherTheme(null)).not.toThrow();
        expect(getWeatherTheme(null).bgClass).toBe('bg-weather-default');
    });

    it('does not crash for undefined input', () => {
        expect(() => getWeatherTheme(undefined)).not.toThrow();
    });

    it('does not crash for numeric input', () => {
        expect(() => getWeatherTheme(800)).not.toThrow();
    });

    it('returns immutable (frozen) objects — mutation throws TypeError in ESM strict mode', () => {
        const t = getWeatherTheme('clear');
        // In ES modules (always strict mode), assigning to a frozen object throws TypeError.
        // This PROVES the Object.freeze is enforced — it is the desired behaviour.
        expect(() => { t.bgClass = 'hacked'; }).toThrow(TypeError);
        // A subsequent lookup still returns the original frozen object.
        const fresh = getWeatherTheme('clear');
        expect(fresh.bgClass).toBe('bg-weather-clear');
    });
});

// ────────────────────────────────────────────────────────────────
//  formatDay
// ────────────────────────────────────────────────────────────────
describe('formatDay', () => {
    it('returns a 3-character weekday abbreviation', () => {
        // 2026-01-05 00:00:00 UTC is a Monday
        const ts = Date.UTC(2026, 0, 5, 0, 0, 0) / 1000;
        expect(formatDay(ts, 0)).toBe('Mon');
    });

    it('respects timezone offset', () => {
        // 2026-01-04 23:00 UTC = 2026-01-05 07:00 UTC+8 → still Monday in UTC+8
        const ts = Date.UTC(2026, 0, 4, 23, 0, 0) / 1000;
        expect(formatDay(ts, 8 * 3600)).toBe('Mon');
    });

    it('returns "---" if unixTs is not a number', () => {
        expect(formatDay(null, 0)).toBe('---');
        expect(formatDay(undefined, 0)).toBe('---');
    });

    it('defaults timezoneOffset to 0', () => {
        const ts = Date.UTC(2026, 0, 5, 0, 0, 0) / 1000;
        const result = formatDay(ts);
        expect(result).toMatch(/^[A-Z][a-z]{2}$/);
    });
});

// ────────────────────────────────────────────────────────────────
//  titleCase
// ────────────────────────────────────────────────────────────────
describe('titleCase', () => {
    it('capitalises each word', () => {
        expect(titleCase('broken clouds')).toBe('Broken Clouds');
    });

    it('handles a single word', () => {
        expect(titleCase('rain')).toBe('Rain');
    });

    it('is idempotent (already-title-cased input)', () => {
        expect(titleCase('Clear Sky')).toBe('Clear Sky');
    });

    it('returns an empty string for empty input', () => {
        expect(titleCase('')).toBe('');
    });

    it('returns an empty string for null', () => {
        expect(titleCase(null)).toBe('');
    });

    it('returns an empty string for undefined', () => {
        expect(titleCase(undefined)).toBe('');
    });
});

// ────────────────────────────────────────────────────────────────
//  msToKph / msToMph
// ────────────────────────────────────────────────────────────────
describe('msToKph', () => {
    it('converts 10 m/s to 36 km/h', () => {
        expect(msToKph(10)).toBe(36);
    });

    it('returns 0 for 0 m/s', () => {
        expect(msToKph(0)).toBe(0);
    });

    it('rounds correctly', () => {
        expect(msToKph(2.5)).toBe(9); // 2.5 * 3.6 = 9
    });

    it('returns 0 for NaN', () => {
        expect(msToKph(NaN)).toBe(0);
    });

    it('returns 0 for a non-number', () => {
        expect(msToKph('fast')).toBe(0);
    });
});

describe('msToMph', () => {
    it('converts 10 m/s to approximately 22 mph', () => {
        expect(msToMph(10)).toBe(22);
    });

    it('returns 0 for 0 m/s', () => {
        expect(msToMph(0)).toBe(0);
    });

    it('returns 0 for NaN', () => {
        expect(msToMph(NaN)).toBe(0);
    });
});

// ────────────────────────────────────────────────────────────────
//  uvLabel
// ────────────────────────────────────────────────────────────────
describe('uvLabel', () => {
    const cases = [
        [0, 'Low'],
        [2, 'Low'],
        [3, 'Moderate'],
        [5, 'Moderate'],
        [6, 'High'],
        [7, 'High'],
        [8, 'Very High'],
        [10, 'Very High'],
        [11, 'Extreme'],
        [20, 'Extreme'],
    ];

    it.each(cases)('UV index %i → "%s"', (index, expectedText) => {
        expect(uvLabel(index).text).toBe(expectedText);
    });

    it('returns "Unknown" for a negative UV index', () => {
        expect(uvLabel(-1).text).toBe('Unknown');
    });

    it('returns "Unknown" for a non-number', () => {
        expect(uvLabel(null).text).toBe('Unknown');
        expect(uvLabel('high').text).toBe('Unknown');
    });
});
