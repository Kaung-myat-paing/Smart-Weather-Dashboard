import { useState, useCallback, useRef } from 'react';
import SearchBar from './components/SearchBar';
import UnitToggle from './components/UnitToggle';
import WeatherCard from './components/WeatherCard';
import ForecastStrip from './components/ForecastStrip';
import LoadingSkeleton from './components/LoadingSkeleton';
import Toast from './components/Toast';
import Particles from './components/Particles';
import { fetchWeatherByCity } from './api/weather';
import { getWeatherTheme } from './utils/weatherTheme';

const POPULAR_CITIES = [
  'London', 'New York', 'Tokyo', 'Dubai', 'Paris',
  'Singapore', 'Sydney', 'Bangkok', 'Istanbul',
];

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('metric'); // 'metric' | 'imperial'
  const [theme, setTheme] = useState(getWeatherTheme(''));

  // Keep last queried city for re-fetching on unit toggle
  const lastCityRef = useRef('');

  const search = useCallback(async (city, selectedUnit = unit) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchWeatherByCity(city, selectedUnit);
      setWeatherData(data);
      lastCityRef.current = city;

      const main = data.current.weather[0]?.main || '';
      setTheme(getWeatherTheme(main));
    } catch (err) {
      if (err.message === 'CITY_NOT_FOUND' || err.response?.status === 404) {
        setError(`"${city}" could not be found. Please check the spelling and try again.`);
      } else if (err.message?.includes('Missing API key')) {
        setError('API key not configured. Please add VITE_OWM_API_KEY to your .env file.');
      } else {
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [unit]);

  const handleUnitChange = useCallback((newUnit) => {
    setUnit(newUnit);
    if (lastCityRef.current) {
      search(lastCityRef.current, newUnit);
    }
  }, [search]);

  return (
    <div
      className={`app-container ${theme.bgClass}`}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* Floating particles */}
      <Particles count={14} />

      {/* Toast notifications */}
      <Toast message={error} type="error" onClose={() => setError('')} />

      {/* ── Content ── */}
      <div className="content-wrapper">

        {/* Header */}
        <header
          className="fade-in-up"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 32 }}>🌤️</span>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(22px, 4vw, 32px)',
                fontWeight: 800,
                color: '#fff',
                letterSpacing: -0.5,
                textShadow: '0 2px 12px rgba(0,0,0,0.25)',
              }}
            >
              Smart Weather
            </h1>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: 'rgba(255,255,255,0.65)',
              fontWeight: 400,
              letterSpacing: 0.3,
            }}
          >
            Real-time forecasts, beautifully delivered
          </p>
        </header>

        {/* Search + Unit toggle */}
        <div
          className="fade-in-up delay-100"
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <SearchBar onSearch={search} loading={loading} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Popular city chips */}
            <div
              style={{
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                flex: 1,
              }}
            >
              {POPULAR_CITIES.slice(0, 5).map((city) => (
                <button
                  key={city}
                  onClick={() => search(city)}
                  disabled={loading}
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    borderRadius: 20,
                    padding: '4px 12px',
                    fontSize: 12,
                    fontWeight: 500,
                    color: 'rgba(255,255,255,0.85)',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                    transition: 'all 0.2s ease',
                    backdropFilter: 'blur(8px)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.22)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {city}
                </button>
              ))}
            </div>

            <UnitToggle unit={unit} onChange={handleUnitChange} />
          </div>
        </div>

        {/* Weather content */}
        {loading && <LoadingSkeleton />}

        {!loading && weatherData && (
          <div
            key={`${weatherData.geo.name}-${unit}`}
            style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
          >
            <WeatherCard data={weatherData} unit={unit} theme={theme} />
            <ForecastStrip forecastData={weatherData.forecast} unit={unit} />
          </div>
        )}

        {!loading && !weatherData && (
          <EmptyState theme={theme} onCityClick={search} />
        )}
      </div>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          paddingTop: 32,
          textAlign: 'center',
          color: 'rgba(255,255,255,0.35)',
          fontSize: 11,
          letterSpacing: 0.3,
        }}
      >
        Powered by OpenWeatherMap · Built with React + Vite
      </footer>
    </div>
  );
}

function EmptyState({ theme, onCityClick }) {
  const popularCities = [
    { city: 'New York', emoji: '🗽' },
    { city: 'London', emoji: '🎡' },
    { city: 'Tokyo', emoji: '⛩️' },
    { city: 'Dubai', emoji: '🏙️' },
    { city: 'Paris', emoji: '🗼' },
    { city: 'Sydney', emoji: '🦘' },
  ];

  return (
    <div
      className="glass-card fade-in-up delay-200"
      style={{
        borderRadius: 28,
        padding: '48px 40px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 72, marginBottom: 16 }}>🌍</div>
      <h2
        style={{
          margin: '0 0 8px',
          fontSize: 24,
          fontWeight: 700,
          color: '#fff',
        }}
      >
        Discover the Weather
      </h2>
      <p
        style={{
          margin: '0 0 32px',
          fontSize: 15,
          color: 'rgba(255,255,255,0.60)',
          lineHeight: 1.6,
        }}
      >
        Search any city above, or tap a popular destination below
      </p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          justifyContent: 'center',
        }}
      >
        {popularCities.map(({ city, emoji }, i) => (
          <button
            key={city}
            onClick={() => onCityClick(city)}
            className="stat-pill"
            style={{
              border: 'none',
              cursor: 'pointer',
              padding: '14px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'inherit',
              animation: `fadeInUp 0.5s ${i * 80}ms cubic-bezier(0.4,0,0.2,1) forwards`,
              opacity: 0,
            }}
          >
            <span style={{ fontSize: 28 }}>{emoji}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{city}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
