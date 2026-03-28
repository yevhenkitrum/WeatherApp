import { z } from 'zod';

export const GeocodingResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().default(''),
  country_code: z.string().default(''),
});

export const GeocodingResponseSchema = z.object({
  results: z.array(GeocodingResultSchema).optional().default([]),
});

export const CurrentWeatherSchema = z.object({
  time: z.string(),
  interval: z.number(),
  temperature_2m: z.number(),
  apparent_temperature: z.number(),
  relative_humidity_2m: z.number(),
  wind_speed_10m: z.number(),
  weather_code: z.number(),
});

export const WeatherResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  current: CurrentWeatherSchema,
});

export type GeocodingResponse = z.infer<typeof GeocodingResponseSchema>;
export type WeatherResponse = z.infer<typeof WeatherResponseSchema>;
