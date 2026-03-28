export interface AppTheme {
  /** Service identifier for debugging */
  serviceId: string;
  /** Human-readable service name shown in UI */
  displayName: string;

  // Palette
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  cardBackgroundColor: string;
  textPrimary: string;
  textSecondary: string;
  inputBorderColor: string;
  inputBorderFocusColor: string;
  toggleActiveColor: string;
  errorColor: string;

  // Status bar
  statusBarStyle: 'light-content' | 'dark-content';
}
