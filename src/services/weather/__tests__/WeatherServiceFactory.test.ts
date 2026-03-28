import { createWeatherService } from '../WeatherServiceFactory';
import { OpenMeteoService } from '../openMeteo/OpenMeteoService';
import { OpenWeatherMapService } from '../openWeatherMap/OpenWeatherMapService';

describe('WeatherServiceFactory', () => {
  it('returns an OpenMeteoService for "open-meteo"', () => {
    expect(createWeatherService('open-meteo')).toBeInstanceOf(OpenMeteoService);
  });

  it('returns an OpenWeatherMapService for "openweathermap"', () => {
    expect(createWeatherService('openweathermap')).toBeInstanceOf(
      OpenWeatherMapService,
    );
  });

  it('returns a fresh instance on each call', () => {
    const a = createWeatherService('open-meteo');
    const b = createWeatherService('open-meteo');
    expect(a).not.toBe(b);
  });
});
