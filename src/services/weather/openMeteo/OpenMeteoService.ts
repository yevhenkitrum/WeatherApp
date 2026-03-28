import type { IWeatherService } from '../IWeatherService';
import type { Location, WeatherData } from '@/types/weather';
import {
  GeocodingResponseSchema,
  WeatherResponseSchema,
} from './openMeteo.schema';
import { mapOpenMeteoResponse } from './openMeteo.mapper';

const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1';
const WEATHER_BASE = 'https://api.open-meteo.com/v1';

export class OpenMeteoService implements IWeatherService {
  readonly id = 'open-meteo' as const;
  readonly displayName = 'Open-Meteo';

  async geocode(query: string): Promise<Location[]> {
    const url = `${GEOCODING_BASE}/search?name=${encodeURIComponent(
      query,
    )}&count=5&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.status}`);
    }
    const json = await response.json();
    const parsed = GeocodingResponseSchema.parse(json);
    return parsed.results.map(r => ({
      name: r.name,
      country: r.country,
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  }

  async fetchWeather(location: Location): Promise<WeatherData> {
    const params = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
      wind_speed_unit: 'kmh',
      timezone: 'auto',
    });
    const url = `${WEATHER_BASE}/forecast?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather fetch failed: ${response.status}`);
    }
    const json = await response.json();
    const parsed = WeatherResponseSchema.parse(json);
    return mapOpenMeteoResponse(parsed, location.name);
  }
}
