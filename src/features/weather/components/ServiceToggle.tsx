import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { useWeatherStore } from '@/store/weatherStore';
import type { WeatherServiceId } from '@/types/weather';
import { openMeteoTheme, openWeatherMapTheme } from '@/theme/themes';

const SERVICES: Array<{ id: WeatherServiceId; label: string }> = [
  { id: 'open-meteo', label: openMeteoTheme.displayName },
  { id: 'openweathermap', label: openWeatherMapTheme.displayName },
];

export function ServiceToggle(): React.JSX.Element {
  const theme = useTheme();
  const activeServiceId = useWeatherStore(s => s.activeServiceId);
  const setActiveService = useWeatherStore(s => s.setActiveService);

  const activeIndex = SERVICES.findIndex(s => s.id === activeServiceId);
  const slideAnim = useRef(new Animated.Value(activeIndex)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: activeIndex,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [activeIndex, slideAnim]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.cardBackgroundColor }]}
      testID="service-toggle"
    >
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: theme.toggleActiveColor,
            left: slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['2%', '52%'],
            }),
          },
        ]}
      />
      {SERVICES.map(service => {
        const isActive = service.id === activeServiceId;
        return (
          <TouchableOpacity
            key={service.id}
            style={styles.option}
            onPress={() => setActiveService(service.id)}
            testID={`toggle-${service.id}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.label,
                isActive ? styles.labelActive : styles.labelInactive,
                {
                  color: isActive ? theme.backgroundColor : theme.textSecondary,
                },
              ]}
            >
              {service.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 4,
    position: 'relative',
    height: 44,
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    width: '46%',
    borderRadius: 7,
  },
  option: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  label: {
    fontSize: 13,
  },
  labelActive: {
    fontWeight: '600',
  },
  labelInactive: {
    fontWeight: '400',
  },
});
