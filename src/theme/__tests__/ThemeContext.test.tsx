import React from 'react';
import { renderHook } from '@testing-library/react-native';
import { act } from '@testing-library/react-native';
import { ThemeProvider, useTheme } from '../ThemeContext';
import { useWeatherStore } from '@/store/weatherStore';
import { openMeteoTheme, openWeatherMapTheme } from '../themes';

function wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

beforeEach(() => {
  useWeatherStore.getState().reset();
});

describe('ThemeContext', () => {
  it('provides the Open-Meteo theme by default', () => {
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.serviceId).toBe('open-meteo');
    expect(result.current.primaryColor).toBe(openMeteoTheme.primaryColor);
  });

  it('switches to OpenWeatherMap theme when service changes', () => {
    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => {
      useWeatherStore.getState().setActiveService('openweathermap');
    });

    expect(result.current.serviceId).toBe('openweathermap');
    expect(result.current.primaryColor).toBe(openWeatherMapTheme.primaryColor);
    expect(result.current.accentColor).toBe(openWeatherMapTheme.accentColor);
  });

  it('switches back to Open-Meteo theme', () => {
    act(() => {
      useWeatherStore.getState().setActiveService('openweathermap');
    });

    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => {
      useWeatherStore.getState().setActiveService('open-meteo');
    });

    expect(result.current.serviceId).toBe('open-meteo');
  });

  it('themes have different colors (visual distinction guaranteed)', () => {
    expect(openMeteoTheme.backgroundColor).not.toBe(
      openWeatherMapTheme.backgroundColor,
    );
    expect(openMeteoTheme.accentColor).not.toBe(
      openWeatherMapTheme.accentColor,
    );
  });
});
