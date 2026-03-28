import { useEffect, useCallback } from 'react';
import { useWeatherStore } from '@/store/weatherStore';
import { createWeatherService } from '@/services/weather/WeatherServiceFactory';

/**
 * Orchestrates weather fetching.
 *
 * Triggers automatically when activeServiceId or location changes,
 * so toggling the service with a location already set auto-refreshes.
 */
export function useWeather() {
  const { activeServiceId, location, status, weatherData, error } =
    useWeatherStore();
  const { setWeatherData, setStatus, setError } = useWeatherStore();

  const fetchWeather = useCallback(async () => {
    if (!location) {
      return;
    }
    setStatus('loading');
    try {
      const service = createWeatherService(activeServiceId);
      const data = await service.fetchWeather(location);
      setWeatherData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unexpected error occurred.',
      );
    }
  }, [activeServiceId, location, setStatus, setWeatherData, setError]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  return { status, weatherData, error, refetch: fetchWeather };
}
