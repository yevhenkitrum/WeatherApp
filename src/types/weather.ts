export type WeatherServiceId = 'open-meteo' | 'openweathermap';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Location {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface WeatherData {
  /** Celsius */
  temperature: number;
  /** Celsius */
  feelsLike: number;
  /** Percentage 0–100 */
  humidity: number;
  /** km/h */
  windSpeed: number;
  /** Service-specific condition code (WMO for Open-Meteo, OWM code for OpenWeatherMap) */
  conditionCode: number;
  conditionLabel: string;
  serviceId: WeatherServiceId;
  locationName: string;
  fetchedAt: number; // Unix timestamp ms
}
