import { useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { getActiveTheme, ThemeMode } from '../services/themeService';
import { getActiveLanguage, LanguageMode } from '../services/languageService';

export const useSystemSettings = (themeMode: ThemeMode, languageMode: LanguageMode) => {
  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>(getActiveTheme(themeMode));
  const [actualLanguage, setActualLanguage] = useState<string>(getActiveLanguage(languageMode));

  // Listen to system theme changes
  useEffect(() => {
    if (themeMode === 'system') {
      const subscription = Appearance.addChangeListener(({ colorScheme }) => {
        setActualTheme(colorScheme === 'dark' ? 'dark' : 'light');
      });
      
      // Update initially in case it changed while backgrounded
      setActualTheme(getActiveTheme('system'));

      return () => subscription.remove();
    } else {
      setActualTheme(themeMode);
    }
  }, [themeMode]);

  // Listen to system language changes (if needed, but usually requires app restart)
  useEffect(() => {
    if (languageMode === 'system') {
      setActualLanguage(getActiveLanguage('system'));
      // Note: expo-localization does not have an active listener, but language changes 
      // usually restart the app. If we need to listen, AppState changes could trigger a check.
    } else {
      setActualLanguage(languageMode);
    }
  }, [languageMode]);

  return {
    actualTheme,
    actualLanguage,
  };
};
