import type { AppTheme } from './types';

/**
 * Open-Meteo theme: cool blue/teal, scientific/minimalist aesthetic.
 */
export const openMeteoTheme: AppTheme = {
  serviceId: 'open-meteo',
  displayName: 'Open-Meteo',
  primaryColor: '#1E3A5F',
  secondaryColor: '#2E6DA4',
  accentColor: '#4DB8FF',
  backgroundColor: '#0D1F33',
  cardBackgroundColor: '#1A3050',
  textPrimary: '#E8F4FD',
  textSecondary: '#8BB8D4',
  inputBorderColor: '#2E6DA4',
  inputBorderFocusColor: '#4DB8FF',
  toggleActiveColor: '#4DB8FF',
  errorColor: '#FF6B6B',
  statusBarStyle: 'light-content',
};

/**
 * OpenWeatherMap theme: warm orange/amber, consumer-friendly aesthetic.
 */
export const openWeatherMapTheme: AppTheme = {
  serviceId: 'openweathermap',
  displayName: 'OpenWeatherMap',
  primaryColor: '#7B2D00',
  secondaryColor: '#C94B00',
  accentColor: '#FF8C42',
  backgroundColor: '#1A0A00',
  cardBackgroundColor: '#2D1200',
  textPrimary: '#FFF3E8',
  textSecondary: '#D4956B',
  inputBorderColor: '#C94B00',
  inputBorderFocusColor: '#FF8C42',
  toggleActiveColor: '#FF8C42',
  errorColor: '#FF4444',
  statusBarStyle: 'light-content',
};
