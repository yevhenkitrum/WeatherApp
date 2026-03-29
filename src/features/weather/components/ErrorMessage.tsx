import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorMessage({ message, onRetry }: Props): React.JSX.Element {
  const theme = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.cardBackgroundColor }]}
      testID="error-message"
    >
      <Text style={[styles.icon]}>⚠️</Text>
      <Text style={[styles.message, { color: theme.errorColor }]}>
        {message}
      </Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.accentColor }]}
        onPress={onRetry}
        testID="error-retry-button"
      >
        <Text style={[styles.buttonText, { color: theme.backgroundColor }]}>
          Try again
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    fontSize: 40,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
