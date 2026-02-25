# Smart Weather Dashboard

Real-time weather forecasts, beautifully delivered.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your API key (see Configuration section below)
# 3. Start the dev server
npm run dev
```

## Configuration

Create / edit `.env` and add your [OpenWeatherMap](https://home.openweathermap.org/api_keys) key:

```env
VITE_OWM_API_KEY=your_key_here
```

> ⚠️ **Never commit your real API key** — `.env` is listed in `.gitignore`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server (hot-reload) |
| `npm run build` | Production bundle |
| `npm run test:run` | Run all unit tests once |
| `npm run test` | Watch mode tests |
| `npm run test:coverage` | Coverage report (lcov + text) |

## Tech Stack

- **React 19** + **Vite 7**
- **Tailwind CSS v4** (via `@tailwindcss/vite` plugin)
- **Axios** — HTTP requests with 8s timeouts
- **OpenWeatherMap API** — Geocoding, Current Weather, 5-Day Forecast
- **Vitest** + **@testing-library/react** — Unit & component tests

## Project Structure

```
src/
├── api/
│   └── weather.js          # Fetch layer (sanitizeCity, owmIconUrl, parseDailyForecast)
├── utils/
│   └── weatherTheme.js     # Theme map, day/time formatters, unit converters
├── components/
│   ├── SearchBar.jsx        # Hardened city search input
│   ├── UnitToggle.jsx       # °C / °F switch
│   ├── WeatherCard.jsx      # Current conditions card
│   ├── ForecastStrip.jsx    # 5-day forecast row
│   ├── LoadingSkeleton.jsx  # Shimmer placeholders
│   ├── Toast.jsx            # Error notification
│   └── Particles.jsx        # Decorative ambient particles
├── tests/
│   ├── setup.js                      # @testing-library/jest-dom global setup
│   ├── weather.api.test.js           # API layer (sanitization, icon allow-list, forecast parser)
│   ├── weatherTheme.utils.test.js    # Utility functions
│   └── components.test.jsx           # SearchBar, Toast, UnitToggle component tests
└── App.jsx                 # Root — state, search callback, theme switching
```

---


