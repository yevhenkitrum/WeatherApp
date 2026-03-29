import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { useWeatherStore } from '@/store/weatherStore';
import { useLocationSearch } from '../hooks/useLocationSearch';
import { validateLocationInput } from '@/utils/validation';
import type { Location } from '@/types/weather';

export function LocationInput(): React.JSX.Element {
  const theme = useTheme();
  const setLocation = useWeatherStore(s => s.setLocation);
  const { query, setQuery, results, isSearching, searchError } =
    useLocationSearch();

  const [isFocused, setIsFocused] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleChangeText = (text: string) => {
    setQuery(text);
    const validation = validateLocationInput(text);
    setValidationError(
      validation.isValid ? null : validation.errorMessage ?? null,
    );
  };

  const handleSelectLocation = (location: Location) => {
    setLocation(location);
    setQuery(location.name);
    setValidationError(null);
  };

  const borderColor = isFocused
    ? theme.inputBorderFocusColor
    : theme.inputBorderColor;

  const errorMessage = validationError ?? searchError;

  return (
    <View style={styles.container}>
      <View style={[styles.inputRow, { borderColor }]}>
        <TextInput
          style={[styles.input, { color: theme.textPrimary }]}
          placeholder="Search city..."
          placeholderTextColor={theme.textSecondary}
          value={query}
          onChangeText={handleChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
          testID="location-input"
          autoCapitalize="words"
          autoCorrect={false}
        />
        {isSearching && (
          <ActivityIndicator
            style={styles.spinner}
            color={theme.accentColor}
            size="small"
            testID="location-input-spinner"
          />
        )}
      </View>

      {errorMessage != null && (
        <Text
          style={[styles.errorText, { color: theme.errorColor }]}
          testID="location-input-error"
        >
          {errorMessage}
        </Text>
      )}

      {results.length > 0 && (
        <FlatList
          style={[
            styles.dropdown,
            { backgroundColor: theme.cardBackgroundColor },
          ]}
          data={results}
          keyExtractor={item => `${item.latitude},${item.longitude}`}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => handleSelectLocation(item)}
              testID={`location-option-${item.name}`}
            >
              <Text
                style={[styles.dropdownItemText, { color: theme.textPrimary }]}
              >
                {item.name}
              </Text>
              {item.country ? (
                <Text
                  style={[
                    styles.dropdownItemCountry,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.country}
                </Text>
              ) : null}
            </TouchableOpacity>
          )}
          keyboardShouldPersistTaps="handled"
          testID="location-dropdown"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  spinner: {
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  dropdown: {
    marginTop: 4,
    borderRadius: 10,
    maxHeight: 200,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
  dropdownItemCountry: {
    fontSize: 13,
  },
});
