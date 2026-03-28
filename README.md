# WeatherApp

A React Native weather app built as a senior fullstack engineer hiring test.

## Features

- Search weather by location
- Toggle between two weather services (Open-Meteo and OpenWeatherMap)
- Auto-refresh when toggling services with a location already set
- Per-service theming (colors, imagery)
- Input validation
- Unit tested service layer, hooks, and components
- CI via GitHub Actions

## Tech Stack

- React Native 0.84 + TypeScript (strict)
- Zustand (async state) + React Context (theme)
- Zod (API response validation)
- Jest + React Native Testing Library + MSW

## Setup

```bash
git clone <repo>
cd WeatherApp
npm install
cp .env.example .env
# Add your OpenWeatherMap API key to .env
# (free signup at https://openweathermap.org/appid — no credit card required)
# Open-Meteo (Service 1) requires no key.
```

### iOS

```bash
bundle exec pod install --project-directory=ios
npx react-native run-ios
```

### Android

```bash
npx react-native run-android
```

## Scripts

```bash
npm run type-check    # TypeScript check (no emit)
npm run lint          # ESLint
npm run test          # Jest
npm run test:coverage # Jest with coverage report
```

## Architecture

The weather service layer is built on the **Strategy Pattern**:
- `IWeatherService` — the interface all services implement
- `WeatherServiceFactory` — registry that returns the right concrete service
- Each service owns its Zod schemas and mapper (raw API → `WeatherData`)

### Adding a third weather service (3 steps)

1. Create `src/services/weather/<NewService>/` with schema, mapper, and service class implementing `IWeatherService`
2. Register it in `WeatherServiceFactory` — one line
3. Add a theme entry in `src/theme/themes.ts` — one object

No changes to the UI layer required.
