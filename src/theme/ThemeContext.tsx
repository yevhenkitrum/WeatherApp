import React, { createContext, useContext, useMemo } from 'react';
import { useWeatherStore } from '@/store/weatherStore';
import { openMeteoTheme, openWeatherMapTheme } from './themes';
import type { AppTheme } from './types';
import type { WeatherServiceId } from '@/types/weather';

// Re-export AppTheme so consumers import from a single path
export type { AppTheme };

const themeMap: Record<WeatherServiceId, AppTheme> = {
  'open-meteo': openMeteoTheme,
  openweathermap: openWeatherMapTheme,
};

const ThemeContext = createContext<AppTheme>(openMeteoTheme);

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const activeServiceId = useWeatherStore(s => s.activeServiceId);
  const theme = useMemo(
    () => themeMap[activeServiceId] ?? openMeteoTheme,
    [activeServiceId],
  );

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}
