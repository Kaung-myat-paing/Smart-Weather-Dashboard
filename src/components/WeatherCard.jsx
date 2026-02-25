import { owmIconUrl } from '../api/weather';
import { titleCase, msToKph, msToMph } from '../utils/weatherTheme';

/**
 * WeatherCard — displays current conditions for a city.
 *
 * Defensive programming notes:
 *  - All API fields are accessed with nullish coalescing / optional chaining
 *    so a partial API response never crashes the render tree.
 *  - visibility can be absent (API only sends it for some locations).
 *  - wind.gust is optional per OWM spec.
 */
export default function WeatherCard({ data, unit, theme }) {
    const { current, geo } = data;

    const isMetric = unit === 'metric';
    const unitLabel = isMetric ? '°C' : '°F';

    // current.wind may not have .speed on some edge-case responses
    const rawWindMs = current.wind?.speed ?? 0;
    const windSpeed = isMetric
        ? `${msToKph(rawWindMs)} km/h`
        : `${msToMph(rawWindMs)} mph`;

    // visibility is optional (not always present in the API response)
    const visibilityKm = current.visibility != null
        ? `${(current.visibility / 1000).toFixed(1)} km`
        : 'N/A';

    const condition = current.weather?.[0] ?? {};

    return (
        <div
            className="glass-card pulse-glow fade-in-up"
            role="region"
            aria-label={`Current weather for ${geo.name}`}
            style={{
                borderRadius: 28,
                padding: '36px 40px',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Decorative blobs — aria-hidden so screen readers skip them */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute', top: -60, right: -60,
                    width: 200, height: 200, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.06)', pointerEvents: 'none',
                }}
            />
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute', bottom: -40, left: -40,
                    width: 150, height: 150, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
                }}
            />

            {/* ─── Header: city + icon ──────────────────────────────── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1
                        style={{
                            margin: 0,
                            fontSize: 'clamp(26px, 5vw, 42px)',
                            fontWeight: 800,
                            color: '#fff',
                            letterSpacing: -0.5,
                            lineHeight: 1.1,
                        }}
                    >
                        {geo.name}
                    </h1>
                    <p
                        style={{
                            margin: '4px 0 0',
                            fontSize: 14,
                            color: 'rgba(255,255,255,0.65)',
                            fontWeight: 500,
                            letterSpacing: 0.5,
                        }}
                    >
                        {geo.state ? `${geo.state}, ` : ''}{geo.country}
                    </p>

                    {/* Temperature */}
                    <div style={{ marginTop: 20, display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                        <span
                            aria-label={`${Math.round(current.main?.temp ?? 0)} degrees ${isMetric ? 'Celsius' : 'Fahrenheit'}`}
                            style={{
                                fontSize: 'clamp(64px, 10vw, 96px)',
                                fontWeight: 800,
                                color: '#fff',
                                lineHeight: 1,
                                letterSpacing: -2,
                            }}
                        >
                            {Math.round(current.main?.temp ?? 0)}
                        </span>
                        <span
                            aria-hidden="true"
                            style={{
                                fontSize: 'clamp(28px, 4vw, 40px)',
                                fontWeight: 300,
                                color: 'rgba(255,255,255,0.85)',
                                paddingBottom: 8,
                            }}
                        >
                            {unitLabel}
                        </span>
                    </div>

                    {/* Description */}
                    <p
                        style={{
                            margin: '8px 0 0',
                            fontSize: 18,
                            fontWeight: 500,
                            color: 'rgba(255,255,255,0.90)',
                            letterSpacing: 0.3,
                        }}
                    >
                        {titleCase(condition.description || '')}
                    </p>
                </div>

                {/* Weather icon — loading="lazy" prevents blocking LCP */}
                <div className="icon-float" style={{ flexShrink: 0 }}>
                    <img
                        src={owmIconUrl(condition.icon)}
                        alt={titleCase(condition.description || 'Weather icon')}
                        loading="lazy"
                        width="130"
                        height="130"
                        style={{
                            width: 'clamp(80px, 12vw, 130px)',
                            height: 'clamp(80px, 12vw, 130px)',
                            filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))',
                        }}
                    />
                </div>
            </div>

            {/* Divider */}
            <div
                aria-hidden="true"
                style={{
                    margin: '28px 0 24px',
                    height: 1,
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
                }}
            />

            {/* ─── Metric pills ─────────────────────────────────────── */}
            <div className="metrics-grid" role="list" aria-label="Weather details">
                <StatPill role="listitem" icon="🌡️" label="Feels Like" value={`${Math.round(current.main?.feels_like ?? 0)}${unitLabel}`} delay="delay-100" />
                <StatPill role="listitem" icon="💧" label="Humidity" value={`${current.main?.humidity ?? 'N/A'}%`} delay="delay-200" />
                <StatPill role="listitem" icon="💨" label="Wind Speed" value={windSpeed} delay="delay-300" />
                <StatPill role="listitem" icon="🔵" label="Pressure" value={`${current.main?.pressure ?? 'N/A'} hPa`} delay="delay-400" />
                <StatPill role="listitem" icon="👁️" label="Visibility" value={visibilityKm} delay="delay-100" />
                <StatPill role="listitem" icon="☁️" label="Cloud Cover" value={`${current.clouds?.all ?? 'N/A'}%`} delay="delay-200" />
                <StatPill role="listitem" icon="🌅" label="Sunrise" value={formatTime(current.sys?.sunrise, current.timezone)} delay="delay-300" />
                <StatPill role="listitem" icon="🌇" label="Sunset" value={formatTime(current.sys?.sunset, current.timezone)} delay="delay-400" />
            </div>
        </div>
    );
}

function StatPill({ icon, label, value, delay = '', role }) {
    return (
        <div
            role={role}
            className={`stat-pill fade-in-up ${delay}`}
            style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span aria-hidden="true" style={{ fontSize: 16 }}>{icon}</span>
                <span
                    style={{
                        fontSize: 11, fontWeight: 600,
                        color: 'rgba(255,255,255,0.55)', letterSpacing: 0.8, textTransform: 'uppercase',
                    }}
                >
                    {label}
                </span>
            </div>
            <span
                aria-label={`${label}: ${value}`}
                style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: -0.3 }}
            >
                {value}
            </span>
        </div>
    );
}

/**
 * Format a UNIX timestamp pair (sunrise/sunset) to HH:MM using the city's
 * UTC offset. Both arguments are validated so partial API responses don't NaN.
 */
function formatTime(unixTs, timezoneOffset) {
    if (unixTs == null || timezoneOffset == null) return 'N/A';
    const date = new Date((unixTs + timezoneOffset) * 1000);
    const h = date.getUTCHours().toString().padStart(2, '0');
    const m = date.getUTCMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
}
