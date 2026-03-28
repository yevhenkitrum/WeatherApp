import Config from 'react-native-config';
import type { IWeatherService } from '../IWeatherService';
import type { Location, WeatherData } from '@/types/weather';
import {
  GeocodingResponseSchema,
  WeatherResponseSchema,
} from './openWeatherMap.schema';
import { mapOpenWeatherMapResponse } from './openWeatherMap.mapper';

const BASE = 'https://api.openweathermap.org';

export class OpenWeatherMapService implements IWeatherService {
  readonly id = 'openweathermap' as const;
  readonly displayName = 'OpenWeatherMap';

  private get apiKey(): string {
    const key = Config.OPENWEATHERMAP_API_KEY;
    if (!key) {
      throw new Error(
        'OPENWEATHERMAP_API_KEY is not set. Add it to your .env file.',
      );
    }
    return key;
  }

  async geocode(query: string): Promise<Location[]> {
    const url = `${BASE}/geo/1.0/direct?q=${encodeURIComponent(
      query,
    )}&limit=5&appid=${this.apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.status}`);
    }
    const json = await response.json();
    const parsed = GeocodingResponseSchema.parse(json);
    return parsed.map(r => ({
      name: r.name,
      country: r.country,
      latitude: r.lat,
      longitude: r.lon,
    }));
  }

  async fetchWeather(location: Location): Promise<WeatherData> {
    const params = new URLSearchParams({
      lat: String(location.latitude),
      lon: String(location.longitude),
      appid: this.apiKey,
      units: 'metric',
    });
    const url = `${BASE}/data/2.5/weather?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather fetch failed: ${response.status}`);
    }
    const json = await response.json();
    const parsed = WeatherResponseSchema.parse(json);
    return mapOpenWeatherMapResponse(parsed);
  }
}
