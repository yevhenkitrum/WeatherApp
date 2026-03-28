import { renderHook, act, waitFor } from '@testing-library/react-native';
import { rest } from 'msw';
import { server } from '@/__mocks__/server';
import { useWeather } from '../hooks/useWeather';
import { useWeatherStore } from '@/store/weatherStore';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const mockWeatherResult = {
  latitude: 52.52,
  longitude: 13.41,
  current: {
    time: '2024-01-01T12:00',
    interval: 900,
    temperature_2m: 5,
    apparent_temperature: 3,
    relative_humidity_2m: 80,
    wind_speed_10m: 20,
    weather_code: 61,
  },
};

const berlinLocation = {
  name: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.41,
};

beforeEach(() => {
  useWeatherStore.getState().reset();
});

describe('useWeather', () => {
  it('stays idle when no location is set', async () => {
    const { result } = renderHook(() => useWeather());
    expect(result.current.status).toBe('idle');
    expect(result.current.weatherData).toBeNull();
  });

  it('fetches weather and transitions to success when location is set', async () => {
    server.use(
      rest.get(WEATHER_URL, (_req, res, ctx) =>
        res(ctx.json(mockWeatherResult)),
      ),
    );

    const { result } = renderHook(() => useWeather());

    act(() => {
      useWeatherStore.getState().setLocation(berlinLocation);
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.weatherData?.locationName).toBe('Berlin');
    expect(result.current.weatherData?.serviceId).toBe('open-meteo');
  });

  it('transitions to error state when fetch fails', async () => {
    server.use(rest.get(WEATHER_URL, (_req, res, ctx) => res(ctx.status(500))));

    const { result } = renderHook(() => useWeather());

    act(() => {
      useWeatherStore.getState().setLocation(berlinLocation);
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toContain('500');
  });

  it('re-fetches automatically when activeServiceId changes', async () => {
    server.use(
      rest.get(WEATHER_URL, (_req, res, ctx) =>
        res(ctx.json(mockWeatherResult)),
      ),
    );

    const { result } = renderHook(() => useWeather());

    act(() => {
      useWeatherStore.getState().setLocation(berlinLocation);
    });

    await waitFor(() => expect(result.current.status).toBe('success'));

    // Switching to OWM — it will fail since no OWM handler is set, but
    // the key assertion is that status transitions away from 'success'.
    server.use(
      rest.get(
        'https://api.openweathermap.org/data/2.5/weather',
        (_req, res, ctx) => res(ctx.status(401)),
      ),
    );

    act(() => {
      useWeatherStore.getState().setActiveService('openweathermap');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
  });
});
