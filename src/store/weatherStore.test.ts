import { useWeatherStore } from './weatherStore';

const berlinLocation = {
  name: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.41,
};

beforeEach(() => {
  useWeatherStore.getState().reset();
});

describe('weatherStore', () => {
  it('initialises with default state', () => {
    const state = useWeatherStore.getState();
    expect(state.activeServiceId).toBe('open-meteo');
    expect(state.location).toBeNull();
    expect(state.weatherData).toBeNull();
    expect(state.status).toBe('idle');
    expect(state.error).toBeNull();
  });

  it('setActiveService updates the service id', () => {
    useWeatherStore.getState().setActiveService('openweathermap');
    expect(useWeatherStore.getState().activeServiceId).toBe('openweathermap');
  });

  it('setLocation updates location', () => {
    useWeatherStore.getState().setLocation(berlinLocation);
    expect(useWeatherStore.getState().location).toEqual(berlinLocation);
  });

  it('setLocation accepts null (clear)', () => {
    useWeatherStore.getState().setLocation(berlinLocation);
    useWeatherStore.getState().setLocation(null);
    expect(useWeatherStore.getState().location).toBeNull();
  });

  it('setWeatherData stores data and sets status to success', () => {
    const mockData = {
      temperature: 10,
      feelsLike: 8,
      humidity: 70,
      windSpeed: 15,
      conditionCode: 0,
      conditionLabel: 'Clear sky',
      serviceId: 'open-meteo' as const,
      locationName: 'Berlin',
      fetchedAt: Date.now(),
    };
    useWeatherStore.getState().setWeatherData(mockData);
    const state = useWeatherStore.getState();
    expect(state.weatherData).toEqual(mockData);
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
  });

  it('setError stores the message and sets status to error', () => {
    useWeatherStore.getState().setError('Network error');
    const state = useWeatherStore.getState();
    expect(state.error).toBe('Network error');
    expect(state.status).toBe('error');
  });

  it('setStatus updates status independently', () => {
    useWeatherStore.getState().setStatus('loading');
    expect(useWeatherStore.getState().status).toBe('loading');
  });

  it('reset restores initial state', () => {
    useWeatherStore.getState().setLocation(berlinLocation);
    useWeatherStore.getState().setActiveService('openweathermap');
    useWeatherStore.getState().reset();
    const state = useWeatherStore.getState();
    expect(state.location).toBeNull();
    expect(state.activeServiceId).toBe('open-meteo');
    expect(state.status).toBe('idle');
  });

  it('setActiveService does not clear existing weather data', () => {
    const mockData = {
      temperature: 10,
      feelsLike: 8,
      humidity: 70,
      windSpeed: 15,
      conditionCode: 0,
      conditionLabel: 'Clear sky',
      serviceId: 'open-meteo' as const,
      locationName: 'Berlin',
      fetchedAt: Date.now(),
    };
    useWeatherStore.getState().setWeatherData(mockData);
    useWeatherStore.getState().setActiveService('openweathermap');
    // Data is still there; useWeather hook decides when to refetch
    expect(useWeatherStore.getState().weatherData).toEqual(mockData);
  });
});
