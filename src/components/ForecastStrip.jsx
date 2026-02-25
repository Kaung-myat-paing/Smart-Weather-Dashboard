import { parseDailyForecast, owmIconUrl } from '../api/weather';
import { formatDay, titleCase } from '../utils/weatherTheme';

export default function ForecastStrip({ forecastData, unit }) {
    const unitLabel = unit === 'metric' ? '°C' : '°F';
    const dailies = parseDailyForecast(
        forecastData.list,
        forecastData.city.timezone,
    );

    return (
        <div
            className="glass-card fade-in-up delay-300"
            style={{ borderRadius: 24, padding: '24px 28px' }}
        >
            <h2
                style={{
                    margin: '0 0 16px',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.6)',
                    letterSpacing: 1.5,
                    textTransform: 'uppercase',
                }}
            >
                5-Day Forecast
            </h2>

            <div className="forecast-grid">
                {dailies.map((item, i) => (
                    <ForecastDay
                        key={item.dt}
                        item={item}
                        unitLabel={unitLabel}
                        timezoneOffset={forecastData.city.timezone}
                        delay={i * 80}
                    />
                ))}
            </div>
        </div>
    );
}

function ForecastDay({ item, unitLabel, timezoneOffset, delay }) {
    const dayName = formatDay(item.dt, timezoneOffset);
    const temp = Math.round(item.main.temp);
    const desc = titleCase(item.weather[0]?.description || '');
    const icon = item.weather[0]?.icon;

    return (
        <div
            className="stat-pill"
            style={{
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                cursor: 'default',
                animation: `fadeInUp 0.5s ${delay}ms cubic-bezier(0.4,0,0.2,1) forwards`,
                opacity: 0,
            }}
        >
            <span
                style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.65)',
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                }}
            >
                {dayName}
            </span>
            {icon && (
                <img
                    src={owmIconUrl(icon)}
                    alt={desc}
                    title={desc}
                    style={{ width: 44, height: 44, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.3))' }}
                />
            )}
            <span style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>
                {temp}{unitLabel}
            </span>
            <span
                style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.55)',
                    textAlign: 'center',
                    lineHeight: 1.3,
                }}
            >
                {desc}
            </span>
            {/* Humidity mini bar */}
            <div style={{ width: '100%', marginTop: 4 }}>
                <div
                    style={{
                        height: 3,
                        borderRadius: 2,
                        background: 'rgba(255,255,255,0.15)',
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            height: '100%',
                            width: `${item.main.humidity}%`,
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.65)',
                            transition: 'width 0.8s ease',
                        }}
                    />
                </div>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', marginTop: 3, display: 'block', textAlign: 'center' }}>
                    {item.main.humidity}% humidity
                </span>
            </div>
        </div>
    );
}
