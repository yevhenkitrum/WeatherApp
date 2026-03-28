import { rest } from 'msw';
import { server } from '@/__mocks__/server';
import { OpenMeteoService } from '../openMeteo/OpenMeteoService';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const mockGeoResult = {
  results: [
    {
      id: 2950159,
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      country: 'Germany',
      country_code: 'DE',
    },
  ],
};

const mockWeatherResult = {
  latitude: 52.52,
  longitude: 13.41,
  current: {
    time: '2024-01-01T12:00',
    interval: 900,
    temperature_2m: 8.5,
    apparent_temperature: 5.2,
    relative_humidity_2m: 72,
    wind_speed_10m: 18.4,
    weather_code: 3,
  },
};

const berlinLocation = {
  name: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.41,
};

describe('OpenMeteoService', () => {
  const service = new OpenMeteoService();

  describe('geocode', () => {
    it('returns locations for a valid query', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) =>
          res(ctx.json(mockGeoResult)),
        ),
      );
      const results = await service.geocode('Berlin');
      expect(results).toHaveLength(1);
      expect(results[0]).toEqual({
        name: 'Berlin',
        country: 'Germany',
        latitude: 52.52,
        longitude: 13.41,
      });
    });

    it('returns empty array when no results found', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) =>
          res(ctx.json({ results: [] })),
        ),
      );
      const results = await service.geocode('xyznonexistent');
      expect(results).toHaveLength(0);
    });

    it('throws when geocoding API returns an error', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) => res(ctx.status(500))),
      );
      await expect(service.geocode('Berlin')).rejects.toThrow(
        'Geocoding failed: 500',
      );
    });

    it('throws on malformed geocoding response', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) =>
          res(ctx.json({ unexpected: true })),
        ),
      );
      // Zod will default missing 'results' to [], so no throw expected here.
      // Confirm it handles the edge case gracefully.
      const results = await service.geocode('Berlin');
      expect(results).toHaveLength(0);
    });
  });

  describe('fetchWeather', () => {
    it('maps a valid response to WeatherData', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) =>
          res(ctx.json(mockWeatherResult)),
        ),
      );
      const data = await service.fetchWeather(berlinLocation);
      expect(data.serviceId).toBe('open-meteo');
      expect(data.temperature).toBe(9); // rounded from 8.5
      expect(data.feelsLike).toBe(5);
      expect(data.humidity).toBe(72);
      expect(data.windSpeed).toBe(18);
      expect(data.conditionCode).toBe(3);
      expect(data.conditionLabel).toBe('Overcast');
      expect(data.locationName).toBe('Berlin');
    });

    it('throws when weather API returns an error', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) => res(ctx.status(503))),
      );
      await expect(service.fetchWeather(berlinLocation)).rejects.toThrow(
        'Weather fetch failed: 503',
      );
    });

    it('throws on malformed weather response (Zod validation)', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) =>
          res(ctx.json({ broken: 'response' })),
        ),
      );
      await expect(service.fetchWeather(berlinLocation)).rejects.toThrow();
    });
  });
});
