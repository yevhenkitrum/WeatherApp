import React from 'react';
import { View, ScrollView, StyleSheet, StatusBar, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useWeather } from '@/features/weather/hooks/useWeather';
import { ServiceToggle } from '@/features/weather/components/ServiceToggle';
import { LocationInput } from '@/features/weather/components/LocationInput';
import { WeatherCard } from '@/features/weather/components/WeatherCard';
import { ErrorMessage } from '@/features/weather/components/ErrorMessage';

export default function HomeScreen(): React.JSX.Element {
  const theme = useTheme();
  const { status, weatherData, error, refetch } = useWeather();

  const isLoading = status === 'loading';

  return (
    <View
      style={[styles.root, { backgroundColor: theme.backgroundColor }]}
      testID="home-screen"
    >
      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.backgroundColor}
      />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Weather
          </Text>

          <ServiceToggle />

          <View style={styles.inputContainer}>
            <LocationInput />
          </View>

          {status === 'error' && error != null && (
            <ErrorMessage message={error} onRetry={refetch} />
          )}

          <WeatherCard data={weatherData} isLoading={isLoading} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 16,
    flexGrow: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputContainer: {
    zIndex: 10,
  },
});
