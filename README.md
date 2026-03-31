# WeatherApp

A React Native weather app built as a senior fullstack engineer hiring test for osapiens.

Supports two weather providers with per-service theming, auto-refresh on toggle, debounced geocoding, input validation, and 70+ unit/integration tests.

---

## Prerequisites

Install all tools before proceeding. Missing any of these is the most common cause of setup failures.

### All platforms

| Tool | Version | How to check |
|---|---|---|
| Node.js | 18 LTS or 22 LTS | `node --version` |
| npm | bundled with Node | `npm --version` |

### iOS (macOS only)

| Tool | Version | Notes |
|---|---|---|
| Xcode | 15 or later | Install from Mac App Store |
| Xcode Command Line Tools | same as Xcode | `xcode-select --install` |
| Ruby | 2.7+ (system Ruby works) | `ruby --version` |
| Bundler | any | `gem install bundler` |
| CocoaPods | ≥ 1.13 (installed via Bundler) | see step 4 below |

> **Do not install CocoaPods globally with `sudo gem install cocoapods`.** The project uses Bundler to pin CocoaPods ≥ 1.13 — use `bundle exec pod` as shown in the steps below.

After installing Xcode, accept the license and set the active developer directory:
```bash
sudo xcodebuild -license accept
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

### Android

| Tool | Version | Notes |
|---|---|---|
| Android Studio | latest | [Download](https://developer.android.com/studio) — includes SDK and JDK |
| Java (JDK) | 17 | Bundled with Android Studio; set `JAVA_HOME` (see below) |
| Android SDK | API 34+ | Install via Android Studio → SDK Manager |

After installing Android Studio, add to your `~/.zshrc` (or `~/.bashrc`):
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export JAVA_HOME=/Applications/Android\ Studio.app/Contents/jbr/Contents/Home
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```
Then reload: `source ~/.zshrc`

---

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd WeatherApp
```

### 2. Install JS dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your OpenWeatherMap API key. A free key can be obtained at [openweathermap.org/appid](https://openweathermap.org/appid) — email registration only, no credit card required. Keys activate within 10 minutes.

```
OPENWEATHERMAP_API_KEY=your_key_here
```

> **Open-Meteo (Service 1) requires no API key** and works immediately out of the box.

### 4. iOS — install CocoaPods dependencies

```bash
bundle install          # installs CocoaPods 1.15.x into ./vendor/bundle
bundle exec pod install --project-directory=ios
```

This installs ~75 native iOS dependencies. Takes 1–3 minutes on first run.

### 5. Run the app

Open **two separate terminal windows** — Metro (the JS bundler) must run alongside the native build tool.

**Terminal 1 — start Metro:**
```bash
npm start
```

Wait until you see `Metro waiting on...` before proceeding.

**Terminal 2 — launch the app:**

iOS simulator:
```bash
npx react-native run-ios
```

iOS specific simulator:
```bash
npx react-native run-ios --simulator="iPhone 16"
```

Android emulator (start the emulator in Android Studio first):
```bash
npx react-native run-android
```

Android physical device (enable USB Debugging in Developer Options):
```bash
npx react-native run-android
```

---

## Available scripts

```bash
npm start               # start Metro bundler
npm test                # run Jest test suite
npm run test:coverage   # run tests with coverage report
npm run type-check      # TypeScript check (no emit)
npm run lint            # ESLint on src/
```

---

## Architecture

### Service layer — Strategy Pattern

Each weather provider is an independent implementation of a single interface:

```
IWeatherService
    ├── OpenMeteoService      → Zod schema → mapper → WeatherData
    └── OpenWeatherMapService → Zod schema → mapper → WeatherData

WeatherServiceFactory
    Record<WeatherServiceId, () => IWeatherService>
    └─ createWeatherService(id) → IWeatherService
```

The UI has zero knowledge of any concrete service. Swapping services — at runtime or in code — requires no UI changes.

### Runtime API validation — Zod

Every API response is validated by a Zod schema at the service boundary before being mapped to the internal `WeatherData` type. Silent API shape changes throw immediately instead of propagating corrupted data through the UI.

### State management

| Concern | Tool | Reason |
|---|---|---|
| Weather data, location, status | Zustand | Selector-based re-renders, no provider boilerplate |
| Active theme | React Context | Infrequent global UI config — the textbook Context use case |

### Per-service theming

Switching between services changes the entire visual theme:
- **Open-Meteo** → cool blue/teal palette (scientific, data-forward)
- **OpenWeatherMap** → warm orange/amber palette (consumer weather app)

`ThemeProvider` subscribes to `activeServiceId` in the Zustand store and derives the active `AppTheme` via `useMemo`.

---

## Adding a new weather service (3 steps)

**Step 1** — Create `src/services/weather/<name>/` with three files:
- `<Name>Service.ts` — implements `IWeatherService` (`geocode` + `fetchWeather`)
- `<name>.schema.ts` — Zod schemas for the raw API responses
- `<name>.mapper.ts` — pure function: raw response → `WeatherData`

**Step 2** — Register in `WeatherServiceFactory.ts`:
```ts
const registry: Record<WeatherServiceId, () => IWeatherService> = {
  'open-meteo':     () => new OpenMeteoService(),
  openweathermap:   () => new OpenWeatherMapService(),
  'new-service':    () => new NewService(),   // ← add this line
};
```

**Step 3** — Add a theme in `src/theme/themes.ts`:
```ts
export const newServiceTheme: AppTheme = { ... };
```

No hooks, store, or UI components need to change.

---

## Project structure

```
src/
├── features/weather/
│   ├── components/         # LocationInput, ServiceToggle, WeatherCard, WeatherIcon, ErrorMessage
│   ├── hooks/              # useWeather (auto-refresh), useLocationSearch (debounced geocoding)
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

---

## CI

GitHub Actions runs on every push and pull request to `main`/`master`:

1. Type-check (`tsc --noEmit`)
2. Lint (`eslint src/`)
3. Tests with coverage (`jest --coverage`)

Coverage report is uploaded as a workflow artifact (7-day retention). No secrets are required — `react-native-config` is mocked in Jest.
