/**
 * weather.api.test.js
 *
 * Tests for src/api/weather.js
 * Covers: sanitizeCity, owmIconUrl, parseDailyForecast
 * The actual HTTP calls are NOT tested here (network layer is mocked at integration level).
 */
import { describe, it, expect } from 'vitest';
import { sanitizeCity, owmIconUrl, parseDailyForecast } from '../api/weather';

// ────────────────────────────────────────────────────────────────
//  sanitizeCity
// ────────────────────────────────────────────────────────────────
describe('sanitizeCity', () => {
    it('returns the trimmed city name for a valid input', () => {
        expect(sanitizeCity('  London  ')).toBe('London');
    });

    it('accepts city names with hyphens', () => {
        expect(sanitizeCity('Stratford-upon-Avon')).toBe('Stratford-upon-Avon');
    });

    it('accepts city names with commas (country qualifier)', () => {
        expect(sanitizeCity('Paris, FR')).toBe('Paris, FR');
    });

    it('accepts unicode / accented characters', () => {
        expect(sanitizeCity('São Paulo')).toBe('São Paulo');
    });

    it('accepts city names with apostrophes', () => {
        expect(sanitizeCity("N'Djamena")).toBe("N'Djamena");
    });

    it('throws EMPTY_INPUT for an all-whitespace string', () => {
        expect(() => sanitizeCity('   ')).toThrow('EMPTY_INPUT');
    });

    it('throws INVALID_INPUT when given a non-string', () => {
        expect(() => sanitizeCity(42)).toThrow('INVALID_INPUT');
        expect(() => sanitizeCity(null)).toThrow('INVALID_INPUT');
        expect(() => sanitizeCity(undefined)).toThrow('INVALID_INPUT');
    });

    it('throws INPUT_TOO_LONG when > 100 characters', () => {
        expect(() => sanitizeCity('A'.repeat(101))).toThrow('INPUT_TOO_LONG');
    });

    // ── Security: XSS / injection attempts ──────────────────────────
    it('throws INVALID_CHARS for a script tag', () => {
        expect(() => sanitizeCity('<script>alert(1)</script>')).toThrow('INVALID_CHARS');
    });

    it('throws INVALID_CHARS for an HTML entity injection', () => {
        expect(() => sanitizeCity('London&evil=1')).toThrow('INVALID_CHARS');
    });

    it('throws INVALID_CHARS for a SQL-style injection attempt', () => {
        expect(() => sanitizeCity("'; DROP TABLE cities; --")).toThrow('INVALID_CHARS');
    });

    it('throws INVALID_CHARS for a URL-parameter injection attempt', () => {
        expect(() => sanitizeCity('London&appid=hacked')).toThrow('INVALID_CHARS');
    });

    it('throws INVALID_CHARS for backtick injection', () => {
        expect(() => sanitizeCity('London`rm -rf /`')).toThrow('INVALID_CHARS');
    });

    it('accepts exactly 100 characters (boundary)', () => {
        const boundary = 'A'.repeat(100);
        expect(sanitizeCity(boundary)).toBe(boundary);
    });
});

// ────────────────────────────────────────────────────────────────
//  owmIconUrl
// ────────────────────────────────────────────────────────────────
describe('owmIconUrl', () => {
    it('returns the correct URL for a valid daytime icon', () => {
        expect(owmIconUrl('01d')).toBe('https://openweathermap.org/img/wn/01d@2x.png');
    });

    it('returns the correct URL for a valid nighttime icon', () => {
        expect(owmIconUrl('10n')).toBe('https://openweathermap.org/img/wn/10n@2x.png');
    });

    it('returns fallback URL for an empty string (avoid broken image)', () => {
        const url = owmIconUrl('');
        expect(url).toMatch(/^https:\/\/openweathermap\.org\/img\/wn\//);
    });

    it('returns fallback URL for undefined', () => {
        const url = owmIconUrl(undefined);
        expect(url).toMatch(/^https:\/\/openweathermap\.org\/img\/wn\//);
    });

    // ── Security: open-redirect / path-traversal via icon code ──────
    it('returns fallback for a path-traversal attempt in icon code', () => {
        const url = owmIconUrl('../../etc/passwd');
        expect(url).not.toContain('..');
        expect(url).toMatch(/^https:\/\/openweathermap\.org\/img\/wn\//);
    });

    it('returns fallback for a script-injection attempt in icon code', () => {
        const url = owmIconUrl('<script>evil()</script>');
        expect(url).not.toContain('<script>');
    });

    it('returns fallback for an icon code that does not match the allowlist', () => {
        // '01d-extra-junk' does not match /^[0-9]{2}[dn]$/ so fallback is returned
        const url = owmIconUrl('01d-extra-junk');
        expect(url).not.toContain('01d-extra-junk');
        expect(url).toMatch(/^https:\/\/openweathermap\.org\/img\/wn\/[0-9]{2}[dn]@2x\.png$/);
    });
});

// ────────────────────────────────────────────────────────────────
//  parseDailyForecast
// ────────────────────────────────────────────────────────────────
describe('parseDailyForecast', () => {
    /** Build a stub forecast item with a given UNIX timestamp */
    const makeItem = (dt, extra = {}) => ({
        dt,
        main: { temp: 20, humidity: 60, feels_like: 18, pressure: 1013 },
        weather: [{ description: 'clear sky', icon: '01d' }],
        ...extra,
    });

    it('returns an empty array for an empty list', () => {
        expect(parseDailyForecast([])).toEqual([]);
    });

    it('returns an empty array for a non-array', () => {
        expect(parseDailyForecast(null)).toEqual([]);
        expect(parseDailyForecast(undefined)).toEqual([]);
    });

    it('returns at most 5 entries', () => {
        // 40 items across 10 days
        const list = Array.from({ length: 40 }, (_, i) => makeItem(i * 10800)); // 3-hr intervals
        const result = parseDailyForecast(list);
        expect(result.length).toBeLessThanOrEqual(5);
    });

    it('returns one entry per calendar day', () => {
        // 8 entries on 2026-01-01, 8 on 2026-01-02 (3-hr intervals, UTC)
        const midnight_1 = Date.UTC(2026, 0, 1, 0, 0, 0) / 1000;
        const midnight_2 = Date.UTC(2026, 0, 2, 0, 0, 0) / 1000;
        const list = [
            ...Array.from({ length: 8 }, (_, i) => makeItem(midnight_1 + i * 3600)),
            ...Array.from({ length: 8 }, (_, i) => makeItem(midnight_2 + i * 3600)),
        ];
        const result = parseDailyForecast(list);
        expect(result.length).toBe(2);
    });

    it('respects timezone offset when grouping days', () => {
        // UTC 23:00 on 2026-01-01 is the same as 2026-01-02 07:00 in +8 tz
        const utc_23 = Date.UTC(2026, 0, 1, 23, 0, 0) / 1000;
        const utc_00 = Date.UTC(2026, 0, 2, 0, 0, 0) / 1000;
        const tzOffset = 8 * 3600; // UTC+8

        const list = [makeItem(utc_23), makeItem(utc_00)];
        // With UTC+8, both timestamps are on 2026-01-02 → should become 1 day
        const result = parseDailyForecast(list, tzOffset);
        expect(result.length).toBe(1);
    });

    it('returns the first item of each day (not the last)', () => {
        const midnight = Date.UTC(2026, 0, 1, 0, 0, 0) / 1000;
        const list = [
            makeItem(midnight, { main: { temp: 5, humidity: 60, feels_like: 3, pressure: 1000 } }),
            makeItem(midnight + 3600, { main: { temp: 10, humidity: 70, feels_like: 8, pressure: 1010 } }),
            makeItem(midnight + 7200, { main: { temp: 15, humidity: 80, feels_like: 12, pressure: 1020 } }),
        ];
        const result = parseDailyForecast(list);
        expect(result[0].main.temp).toBe(5);
    });
});
