# WeatherApp

A React Native weather app — senior fullstack engineer hiring test.

![CI](https://github.com/<your-username>/WeatherApp/actions/workflows/ci.yml/badge.svg)

## Features

- Search weather by city name with input validation
- Toggle between two weather services — **Open-Meteo** and **OpenWeatherMap**
- Auto-refresh when switching services if a location is already selected
- Per-service theming: cool blue (Open-Meteo) / warm orange (OpenWeatherMap)
- 70+ unit and integration tests

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React Native 0.84 + TypeScript (strict) |
| Async state | Zustand |
| Theme / DI | React Context |
| API validation | Zod (runtime schema checks at service boundaries) |
| Env vars | react-native-config |
| Testing | Jest + React Native Testing Library + MSW |
| CI | GitHub Actions (ubuntu-latest, fully free) |
| Lint / format | ESLint + Prettier + Husky + lint-staged |

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd WeatherApp
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and add your OpenWeatherMap API key (free at [openweathermap.org/appid](https://openweathermap.org/appid) — email registration only, no credit card):

```
OPENWEATHERMAP_API_KEY=your_key_here
```

> **Open-Meteo (Service 1) requires no API key.** It works out of the box.

### 3. Run on iOS

```bash
bundle exec pod install --project-directory=ios
npx react-native run-ios
```

### 4. Run on Android

```bash
npx react-native run-android
```

## Scripts

```bash
npm run type-check      # TypeScript check (no emit)
npm run lint            # ESLint on src/
npm run test            # Jest
npm run test:coverage   # Jest with coverage report
```

## Architecture

### Strategy Pattern — weather services

```
IWeatherService (interface)
       ├── OpenMeteoService      → Zod schema → mapper → WeatherData
       └── OpenWeatherMapService → Zod schema → mapper → WeatherData

WeatherServiceFactory
  Record<WeatherServiceId, () => IWeatherService>
  └─ createWeatherService(id) → IWeatherService

useWeather (hook)
  useEffect([activeServiceId, location])
  └─ createWeatherService(activeServiceId).fetchWeather(location)
     └─ writes to Zustand weatherStore
```

The UI layer has **zero knowledge** of concrete service implementations. Swapping services, or toggling at runtime, requires no UI changes.

### Zod at API boundaries

Every external API response is validated with a Zod schema before being mapped to the internal `WeatherData` type. If an API silently changes shape, the Zod parse throws loudly instead of silently corrupting displayed data.

### State

| Store | Tool | Why |
|---|---|---|
| Weather data, location, status | Zustand | Selector-based re-renders; no provider boilerplate |
| Active theme | React Context | Infrequently changing global UI config — the textbook Context use case |

### Adding a third weather service (3 steps)

**Step 1** — Create `src/services/weather/<name>/` with:
- `<Name>Service.ts` implementing `IWeatherService`
- `<name>.schema.ts` (Zod schemas for the API responses)
- `<name>.mapper.ts` (pure function: raw response → `WeatherData`)

**Step 2** — Register in `WeatherServiceFactory`:
```ts
// src/services/weather/WeatherServiceFactory.ts
const registry: Record<WeatherServiceId, () => IWeatherService> = {
  'open-meteo': () => new OpenMeteoService(),
  openweathermap: () => new OpenWeatherMapService(),
  'new-service': () => new NewService(), // ← add this line
};
```

**Step 3** — Add a theme in `src/theme/themes.ts`:
```ts
export const newServiceTheme: AppTheme = { ... };
```

No hooks, store, or UI components need to change.

## Project structure

```
src/
├── features/weather/
│   ├── components/       # LocationInput, ServiceToggle, WeatherCard, WeatherIcon, ErrorMessage
│   ├── hooks/            # useWeather (auto-refresh), useLocationSearch (debounced geocoding)
│   └── __tests__/
├── services/weather/
│   ├── IWeatherService.ts          # Strategy interface
│   ├── WeatherServiceFactory.ts    # Registry + factory
│   ├── openMeteo/                  # Schema + mapper + service
│   └── openWeatherMap/             # Schema + mapper + service
├── store/
│   └── weatherStore.ts             # Zustand store
├── theme/
│   ├── ThemeContext.tsx             # Provider + useTheme()
│   └── themes.ts                   # openMeteoTheme, openWeatherMapTheme
├── types/
│   └── weather.ts                  # WeatherData, Location, WeatherServiceId
└── utils/
    └── validation.ts               # validateLocationInput
```
