import type { WeatherData } from '@/types/weather';
import type { WeatherResponse } from './openWeatherMap.schema';

/** Converts m/s → km/h */
function msToKmh(ms: number): number {
  return Math.round(ms * 3.6);
}

export function mapOpenWeatherMapResponse(raw: WeatherResponse): WeatherData {
  const condition = raw.weather[0];
  return {
    temperature: Math.round(raw.main.temp),
    feelsLike: Math.round(raw.main.feels_like),
    humidity: raw.main.humidity,
    windSpeed: msToKmh(raw.wind.speed),
    conditionCode: condition.id,
    conditionLabel: capitalise(condition.description),
    serviceId: 'openweathermap',
    locationName: raw.name,
    fetchedAt: raw.dt * 1000,
  };
}

function capitalise(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
