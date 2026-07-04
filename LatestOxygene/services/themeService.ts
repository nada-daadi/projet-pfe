import { Appearance } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';

export const getSystemTheme = (): 'light' | 'dark' => {
  const scheme = Appearance.getColorScheme();
  return scheme === 'dark' ? 'dark' : 'light';
};

export const getActiveTheme = (mode: ThemeMode): 'light' | 'dark' => {
  if (mode === 'system') {
    return getSystemTheme();
  }
  return mode;
};
