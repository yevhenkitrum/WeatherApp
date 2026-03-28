import type { WeatherServiceId } from '@/types/weather';
import type { IWeatherService } from './IWeatherService';
import { OpenMeteoService } from './openMeteo/OpenMeteoService';
import { OpenWeatherMapService } from './openWeatherMap/OpenWeatherMapService';

/**
 * Registry of available weather services.
 *
 * To add a third service:
 *   1. Implement IWeatherService in src/services/weather/<name>/
 *   2. Add an entry here → done. No other files need changing.
 */
const registry: Record<WeatherServiceId, () => IWeatherService> = {
  'open-meteo': () => new OpenMeteoService(),
  openweathermap: () => new OpenWeatherMapService(),
};

export function createWeatherService(id: WeatherServiceId): IWeatherService {
  const factory = registry[id];
  if (!factory) {
    throw new Error(`Unknown weather service: "${id}"`);
  }
  return factory();
}
