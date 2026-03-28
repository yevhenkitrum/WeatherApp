import type { WeatherData } from '@/types/weather';
import type { WeatherResponse } from './openMeteo.schema';

const WMO_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Icy fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
};

export function mapOpenMeteoResponse(
  raw: WeatherResponse,
  locationName: string,
): WeatherData {
  const c = raw.current;
  return {
    temperature: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    humidity: c.relative_humidity_2m,
    windSpeed: Math.round(c.wind_speed_10m),
    conditionCode: c.weather_code,
    conditionLabel: WMO_LABELS[c.weather_code] ?? `Code ${c.weather_code}`,
    serviceId: 'open-meteo',
    locationName,
    fetchedAt: Date.now(),
  };
}
