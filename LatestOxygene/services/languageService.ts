import * as Localization from 'expo-localization';

export type LanguageMode = 'system' | 'en' | 'fr' | 'ar';

export const SUPPORTED_LANGUAGES = ['en', 'fr', 'ar'];
export const DEFAULT_LANGUAGE = 'en';

export const getSystemLanguage = (): string => {
  const locales = Localization.getLocales();
  if (locales && locales.length > 0) {
    const langCode = locales[0].languageCode;
    // Map system language to supported language
    if (langCode && SUPPORTED_LANGUAGES.includes(langCode)) {
      return langCode;
    }
  }
  return DEFAULT_LANGUAGE;
};

export const getActiveLanguage = (mode: LanguageMode): string => {
  if (mode === 'system') {
    return getSystemLanguage();
  }
  return mode;
};
