import React, { createContext, useContext } from 'react';

// Full implementation in commit 4.
export type AppTheme = Record<string, never>;

const ThemeContext = createContext<AppTheme>({});

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <ThemeContext.Provider value={{}}>{children}</ThemeContext.Provider>;
}

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}
