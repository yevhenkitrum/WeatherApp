import { rest } from 'msw';
import { server } from '@/__mocks__/server';
import { OpenWeatherMapService } from '../openWeatherMap/OpenWeatherMapService';

const GEOCODING_URL = 'https://api.openweathermap.org/geo/1.0/direct';
const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';

const mockGeoResult = [
  { name: 'London', lat: 51.5074, lon: -0.1278, country: 'GB' },
];

const mockWeatherResult = {
  name: 'London',
  main: { temp: 12.3, feels_like: 10.1, humidity: 80 },
  wind: { speed: 4.5 }, // m/s → 16 km/h
  weather: [{ id: 804, description: 'overcast clouds' }],
  dt: 1700000000,
};

const londonLocation = {
  name: 'London',
  country: 'GB',
  latitude: 51.5074,
  longitude: -0.1278,
};

describe('OpenWeatherMapService', () => {
  const service = new OpenWeatherMapService();

  describe('geocode', () => {
    it('returns locations for a valid query', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) =>
          res(ctx.json(mockGeoResult)),
        ),
      );
      const results = await service.geocode('London');
      expect(results).toHaveLength(1);
      expect(results[0]).toEqual({
        name: 'London',
        country: 'GB',
        latitude: 51.5074,
        longitude: -0.1278,
      });
    });

    it('returns empty array when no results', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) => res(ctx.json([]))),
      );
      const results = await service.geocode('xyznonexistent');
      expect(results).toHaveLength(0);
    });

    it('throws when geocoding API returns an error', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) => res(ctx.status(401))),
      );
      await expect(service.geocode('London')).rejects.toThrow(
        'Geocoding failed: 401',
      );
    });

    it('throws on malformed geocoding response', async () => {
      server.use(
        rest.get(GEOCODING_URL, (_req, res, ctx) =>
          res(ctx.json({ not: 'an array' })),
        ),
      );
      await expect(service.geocode('London')).rejects.toThrow();
    });
  });

  describe('fetchWeather', () => {
    it('maps a valid response to WeatherData', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) =>
          res(ctx.json(mockWeatherResult)),
        ),
      );
      const data = await service.fetchWeather(londonLocation);
      expect(data.serviceId).toBe('openweathermap');
      expect(data.temperature).toBe(12);
      expect(data.feelsLike).toBe(10);
      expect(data.humidity).toBe(80);
      expect(data.windSpeed).toBe(16); // 4.5 m/s * 3.6
      expect(data.conditionCode).toBe(804);
      expect(data.conditionLabel).toBe('Overcast clouds');
      expect(data.locationName).toBe('London');
    });

    it('throws when weather API returns an error', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) => res(ctx.status(429))),
      );
      await expect(service.fetchWeather(londonLocation)).rejects.toThrow(
        'Weather fetch failed: 429',
      );
    });

    it('throws on malformed weather response (Zod validation)', async () => {
      server.use(
        rest.get(WEATHER_URL, (_req, res, ctx) =>
          res(ctx.json({ broken: 'response' })),
        ),
      );
      await expect(service.fetchWeather(londonLocation)).rejects.toThrow();
    });
  });
});
