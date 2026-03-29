import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { WeatherIcon } from './WeatherIcon';
import type { WeatherData } from '@/types/weather';

interface Props {
  data: WeatherData | null;
  isLoading: boolean;
}

export function WeatherCard({
  data,
  isLoading,
}: Props): React.JSX.Element | null {
  const theme = useTheme();

  if (isLoading) {
    return (
      <View
        style={[styles.card, { backgroundColor: theme.cardBackgroundColor }]}
        testID="weather-card-loading"
      >
        <ActivityIndicator color={theme.accentColor} size="large" />
      </View>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <View
      style={[styles.card, { backgroundColor: theme.cardBackgroundColor }]}
      testID="weather-card"
    >
      <Text style={[styles.location, { color: theme.textPrimary }]}>
        {data.locationName}
      </Text>

      <WeatherIcon
        conditionCode={data.conditionCode}
        serviceId={data.serviceId}
        size={72}
      />

      <Text style={[styles.temperature, { color: theme.accentColor }]}>
        {data.temperature}°C
      </Text>

      <Text style={[styles.condition, { color: theme.textSecondary }]}>
        {data.conditionLabel}
      </Text>

      <View style={styles.details}>
        <DetailRow
          label="Feels like"
          value={`${data.feelsLike}°C`}
          color={theme.textSecondary}
        />
        <DetailRow
          label="Humidity"
          value={`${data.humidity}%`}
          color={theme.textSecondary}
        />
        <DetailRow
          label="Wind"
          value={`${data.windSpeed} km/h`}
          color={theme.textSecondary}
        />
      </View>

      <Text style={[styles.source, { color: theme.textSecondary }]}>
        via {data.serviceId === 'open-meteo' ? 'Open-Meteo' : 'OpenWeatherMap'}
      </Text>
    </View>
  );
}

function DetailRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color }]}>{label}</Text>
      <Text style={[styles.detailValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginVertical: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  location: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
  },
  temperature: {
    fontSize: 64,
    fontWeight: '300',
    marginVertical: 8,
  },
  condition: {
    fontSize: 18,
    marginBottom: 20,
  },
  details: {
    width: '100%',
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  source: {
    fontSize: 11,
    marginTop: 16,
    opacity: 0.6,
  },
});
