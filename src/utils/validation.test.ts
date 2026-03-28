import { validateLocationInput } from './validation';

describe('validateLocationInput', () => {
  describe('valid inputs', () => {
    it.each([
      'Berlin',
      'New York',
      'London, UK',
      'São Paulo',
      'München',
      'Los Angeles',
      'AB', // minimum length
    ])('accepts "%s"', input => {
      expect(validateLocationInput(input).isValid).toBe(true);
    });
  });

  describe('invalid inputs', () => {
    it('rejects empty string', () => {
      const result = validateLocationInput('');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toBeDefined();
    });

    it('rejects whitespace-only string', () => {
      const result = validateLocationInput('   ');
      expect(result.isValid).toBe(false);
    });

    it('rejects single character', () => {
      const result = validateLocationInput('A');
      expect(result.isValid).toBe(false);
    });

    it('rejects string longer than 100 characters', () => {
      const long = 'A'.repeat(101);
      const result = validateLocationInput(long);
      expect(result.isValid).toBe(false);
    });

    it('accepts exactly 100 characters', () => {
      const max = 'A'.repeat(100);
      expect(validateLocationInput(max).isValid).toBe(true);
    });

    it('rejects numeric-only input', () => {
      const result = validateLocationInput('12345');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('city name');
    });

    it('rejects special-characters-only input', () => {
      const result = validateLocationInput('!@#$%');
      expect(result.isValid).toBe(false);
    });
  });

  describe('trims whitespace before validation', () => {
    it('treats "  Berlin  " as valid', () => {
      expect(validateLocationInput('  Berlin  ').isValid).toBe(true);
    });

    it('treats "  A  " as too short after trimming', () => {
      expect(validateLocationInput('  A  ').isValid).toBe(false);
    });
  });
});
