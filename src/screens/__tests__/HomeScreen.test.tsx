import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react-native';
import { rest } from 'msw';
import { server } from '@/__mocks__/server';
import HomeScreen from '../HomeScreen';
import { ThemeProvider } from '@/theme/ThemeContext';
import { useWeatherStore } from '@/store/weatherStore';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const mockWeatherResult = {
  latitude: 48.85,
  longitude: 2.35,
  current: {
    time: '2024-01-01T12:00',
    interval: 900,
    temperature_2m: 10,
    apparent_temperature: 8,
    relative_humidity_2m: 75,
    wind_speed_10m: 12,
    weather_code: 2,
  },
};

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

beforeEach(() => {
  useWeatherStore.getState().reset();
});

describe('HomeScreen', () => {
  it('renders the service toggle and location input', () => {
    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );
    expect(screen.getByTestId('service-toggle')).toBeTruthy();
    expect(screen.getByTestId('location-input')).toBeTruthy();
  });

  it('does not show weather card on initial render', () => {
    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );
    expect(screen.queryByTestId('weather-card')).toBeNull();
    expect(screen.queryByTestId('error-message')).toBeNull();
  });

  it('shows weather card after location is selected', async () => {
    server.use(
      rest.get(GEOCODING_URL, (_req, res, ctx) =>
        res(
          ctx.json({
            results: [
              {
                id: 1,
                name: 'Paris',
                latitude: 48.85,
                longitude: 2.35,
                country: 'France',
                country_code: 'FR',
              },
            ],
          }),
        ),
      ),
      rest.get(WEATHER_URL, (_req, res, ctx) =>
        res(ctx.json(mockWeatherResult)),
      ),
    );

    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );

    // Directly set location via store to bypass debounce in this integration test
    useWeatherStore.getState().setLocation({
      name: 'Paris',
      country: 'France',
      latitude: 48.85,
      longitude: 2.35,
    });

    await waitFor(() => {
      expect(screen.getByTestId('weather-card')).toBeTruthy();
    });
  });

  it('shows error message when fetch fails', async () => {
    server.use(rest.get(WEATHER_URL, (_req, res, ctx) => res(ctx.status(503))));

    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );

    useWeatherStore.getState().setLocation({
      name: 'Berlin',
      country: 'Germany',
      latitude: 52.52,
      longitude: 13.41,
    });

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
    });
  });

  it('pressing retry button triggers a refetch', async () => {
    let callCount = 0;
    server.use(
      rest.get(WEATHER_URL, (_req, res, ctx) => {
        callCount += 1;
        return res(ctx.status(500));
      }),
    );

    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );

    useWeatherStore.getState().setLocation({
      name: 'Berlin',
      country: 'Germany',
      latitude: 52.52,
      longitude: 13.41,
    });

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('error-retry-button'));

    await waitFor(() => {
      expect(callCount).toBeGreaterThanOrEqual(2);
    });
  });

  it('switching service toggles the theme (background color changes)', async () => {
    render(
      <Wrapper>
        <HomeScreen />
      </Wrapper>,
    );

    const before = screen.getByTestId('home-screen').props.style;

    fireEvent.press(screen.getByTestId('toggle-openweathermap'));

    const after = screen.getByTestId('home-screen').props.style;

    // Background color must differ between services
    expect(before).not.toEqual(after);
  });
});
