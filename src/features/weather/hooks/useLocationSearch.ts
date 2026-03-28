import { useState, useEffect, useRef } from 'react';
import { createWeatherService } from '@/services/weather/WeatherServiceFactory';
import { useWeatherStore } from '@/store/weatherStore';
import type { Location } from '@/types/weather';

const DEBOUNCE_MS = 350;

export function useLocationSearch() {
  const activeServiceId = useWeatherStore(s => s.activeServiceId);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const service = createWeatherService(activeServiceId);
        const locations = await service.geocode(trimmed);
        setResults(locations);
      } catch (err) {
        setSearchError(
          err instanceof Error ? err.message : 'Location search failed.',
        );
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, activeServiceId]);

  return { query, setQuery, results, isSearching, searchError };
}
