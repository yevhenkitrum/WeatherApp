import { z } from 'zod';

export const GeocodingResultSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  country: z.string().default(''),
});

export const GeocodingResponseSchema = z.array(GeocodingResultSchema);

export const WeatherResponseSchema = z.object({
  name: z.string(),
  main: z.object({
    temp: z.number(),
    feels_like: z.number(),
    humidity: z.number(),
  }),
  wind: z.object({
    speed: z.number(), // m/s
  }),
  weather: z
    .array(
      z.object({
        id: z.number(),
        description: z.string(),
      }),
    )
    .min(1),
  dt: z.number(),
});

export type GeocodingResponse = z.infer<typeof GeocodingResponseSchema>;
export type WeatherResponse = z.infer<typeof WeatherResponseSchema>;
