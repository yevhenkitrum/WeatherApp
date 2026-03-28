export interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
}

const MIN_LENGTH = 2;
const MAX_LENGTH = 100;

/**
 * Validates a location search string.
 * Returns { isValid: true } when valid, or { isValid: false, errorMessage } when not.
 */
export function validateLocationInput(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, errorMessage: 'Please enter a location.' };
  }

  if (trimmed.length < MIN_LENGTH) {
    return {
      isValid: false,
      errorMessage: `Location must be at least ${MIN_LENGTH} characters.`,
    };
  }

  if (trimmed.length > MAX_LENGTH) {
    return {
      isValid: false,
      errorMessage: `Location must be at most ${MAX_LENGTH} characters.`,
    };
  }

  if (/^\d+$/.test(trimmed)) {
    return {
      isValid: false,
      errorMessage: 'Please enter a city name, not a number.',
    };
  }

  if (/^[^a-zA-Z\u00C0-\u024F]+$/.test(trimmed)) {
    return {
      isValid: false,
      errorMessage: 'Location must contain at least one letter.',
    };
  }

  return { isValid: true };
}
