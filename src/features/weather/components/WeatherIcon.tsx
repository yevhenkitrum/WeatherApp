import React from 'react';
import { Text, StyleSheet } from 'react-native';
import type { WeatherServiceId } from '@/types/weather';

interface Props {
  conditionCode: number;
  serviceId: WeatherServiceId;
  size?: number;
}

// WMO Weather Interpretation Code → emoji
function getWmoEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 55) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '🌨️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 95) return '⛈️';
  return '🌡️';
}

// OpenWeatherMap condition code → emoji
function getOwmEmoji(code: number): string {
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌦️';
  if (code >= 500 && code < 600) return '🌧️';
  if (code >= 600 && code < 700) return '🌨️';
  if (code >= 700 && code < 800) return '🌫️';
  if (code === 800) return '☀️';
  if (code > 800) return '☁️';
  return '🌡️';
}

export function WeatherIcon({
  conditionCode,
  serviceId,
  size = 64,
}: Props): React.JSX.Element {
  const emoji =
    serviceId === 'open-meteo'
      ? getWmoEmoji(conditionCode)
      : getOwmEmoji(conditionCode);

  return (
    <Text style={[styles.icon, { fontSize: size }]} testID="weather-icon">
      {emoji}
    </Text>
  );
}

const styles = StyleSheet.create({
  icon: {
    textAlign: 'center',
  },
});
