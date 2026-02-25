import { useState, useId } from 'react';

/**
 * SearchBar — glassmorphism city search input.
 *
 * Security & UX hardening:
 *  - maxLength=100 mirrors server-side sanitizeCity limit
 *  - autocomplete="off" prevents browser autofill from injecting stale values
 *  - aria-label on input for screen-reader accessibility
 *  - submit guard prevents firing while a search is already in-flight
 */
export default function SearchBar({ onSearch, loading }) {
    const [city, setCity] = useState('');
    const inputId = useId();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (loading) return; // guard: don't double-fire while in-flight
        const trimmed = city.trim();
        if (trimmed) onSearch(trimmed);
    };

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search for a city"
            style={{ width: '100%', position: 'relative' }}
        >
            <div
                className="glass-input"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: 18,
                    padding: '6px 6px 6px 20px',
                    gap: 10,
                }}
            >
                {/* Search Icon — decorative, hidden from AT */}
                <svg
                    aria-hidden="true"
                    focusable="false"
                    width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="rgba(255,255,255,0.8)" strokeWidth="2.2"
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>

                <label htmlFor={inputId} style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
                    City name
                </label>
                <input
                    id={inputId}
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Search city… e.g. London, Tokyo, New York"
                    maxLength={100}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="words"
                    spellCheck="false"
                    aria-label="City name"
                    aria-busy={loading}
                    disabled={loading}
                    style={{
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        outline: 'none',
                        color: '#fff',
                        fontSize: 16,
                        fontFamily: 'inherit',
                        fontWeight: 400,
                        opacity: loading ? 0.6 : 1,
                        cursor: loading ? 'not-allowed' : 'text',
                    }}
                />

                {/* Loading spinner */}
                {loading && (
                    <div
                        aria-hidden="true"
                        style={{
                            width: 20, height: 20, flexShrink: 0,
                            border: '2px solid rgba(255,255,255,0.3)',
                            borderTopColor: 'rgba(255,255,255,0.9)',
                            borderRadius: '50%',
                            animation: 'spin 0.7s linear infinite',
                        }}
                    />
                )}

                {/* Submit button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="search-btn"
                    aria-label="Search weather"
                    style={{
                        border: 'none',
                        borderRadius: 13,
                        padding: '10px 22px',
                        fontSize: 14,
                        fontWeight: 700,
                        fontFamily: 'inherit',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        color: '#1a1a2e',
                        opacity: loading ? 0.7 : 1,
                        letterSpacing: 0.3,
                    }}
                >
                    Search
                </button>
            </div>
        </form>
    );
}
