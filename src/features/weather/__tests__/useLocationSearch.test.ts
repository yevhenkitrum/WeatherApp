import { renderHook, act, waitFor } from '@testing-library/react-native';
import { rest } from 'msw';
import { server } from '@/__mocks__/server';
import { useLocationSearch } from '../hooks/useLocationSearch';
import { useWeatherStore } from '@/store/weatherStore';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const mockResults = {
  results: [
    {
      id: 1,
      name: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
      country: 'France',
      country_code: 'FR',
    },
  ],
};

beforeEach(() => {
  useWeatherStore.getState().reset();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useLocationSearch', () => {
  it('starts with empty results', () => {
    const { result } = renderHook(() => useLocationSearch());
    expect(result.current.results).toHaveLength(0);
    expect(result.current.isSearching).toBe(false);
  });

  it('does not search for queries shorter than 2 chars', () => {
    const { result } = renderHook(() => useLocationSearch());
    act(() => {
      result.current.setQuery('P');
    });
    act(() => {
      jest.runAllTimers();
    });
    expect(result.current.results).toHaveLength(0);
  });

  it('populates results after debounce', async () => {
    server.use(
      rest.get(GEOCODING_URL, (_req, res, ctx) => res(ctx.json(mockResults))),
    );

    const { result } = renderHook(() => useLocationSearch());

    act(() => {
      result.current.setQuery('Paris');
    });

    act(() => {
      jest.runAllTimers();
    });

    await waitFor(() => {
      expect(result.current.results).toHaveLength(1);
    });

    expect(result.current.results[0].name).toBe('Paris');
  });

  it('sets searchError on geocoding failure', async () => {
    server.use(
      rest.get(GEOCODING_URL, (_req, res, ctx) => res(ctx.status(500))),
    );

    const { result } = renderHook(() => useLocationSearch());

    act(() => {
      result.current.setQuery('Paris');
    });

    act(() => {
      jest.runAllTimers();
    });

    await waitFor(() => {
      expect(result.current.searchError).not.toBeNull();
    });

    expect(result.current.results).toHaveLength(0);
  });
});
