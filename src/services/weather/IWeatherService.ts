import type { Location, WeatherData, WeatherServiceId } from '@/types/weather';

/**
 * Strategy interface for weather providers.
 *
 * To add a new weather service:
 *  1. Create a folder under src/services/weather/<name>/ with schema, mapper, and service.
 *  2. Implement this interface in the service class.
 *  3. Register it in WeatherServiceFactory.
 *  4. Add a theme entry in src/theme/themes.ts.
 */
export interface IWeatherService {
  readonly id: WeatherServiceId;
  readonly displayName: string;
  geocode(query: string): Promise<Location[]>;
  fetchWeather(location: Location): Promise<WeatherData>;
}
