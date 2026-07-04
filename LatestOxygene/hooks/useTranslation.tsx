import i18n from 'i18n-js';
import * as Localization from 'expo-localization';
import Storage from '@react-native-async-storage/async-storage';
import React, {useCallback, useContext, useEffect, useState} from 'react';

import translations from '../constants/translations/';
import {ITranslate} from '../constants/types';
import {useSelector} from 'react-redux';

// Detect the device's primary language, defaulting to 'en' if unsupported
const SUPPORTED = ['en', 'fr', 'ar', 'al', 'sp', 'pt', 'it', 'rs'];
const getDeviceLocale = (): string => {
  try {
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
      const code = locales[0].languageCode;
      if (code && SUPPORTED.includes(code)) return code;
    }
  } catch (_) {}
  return 'en';
};

const safeT = () => '';
export const TranslationContext = React.createContext({
  t: safeT,
  translate: safeT,
  locale: 'en',
  setLocale: (_: string) => {},
});

export const TranslationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // Start from the device locale so first render is already correct
  const [locale, setLocale] = useState(getDeviceLocale());
  const language = useSelector((state) => state.languageReducer);
  // Set the locale once at the beginning of your app.
  i18n.locale = locale;
  // Set the key-value pairs for the different languages you want to support.
  i18n.translations = translations;
  // When a value is missing from a language it'll fallback to another language with the key present.
  i18n.fallbacks = true;

  const t = useCallback(
    (scope: i18n.Scope, options?: i18n.TranslateOptions) => {
      try {
        const result = i18n.t(scope, {...options, locale});
        // i18n-js returns a string like '[missing "en.foo" translation]' instead of throwing
        if (typeof result === 'string' && result.startsWith('[missing')) {
          // Return empty string so the UI can use its fallback (|| 'hardcoded default')
          return '';
        }
        return result;
      } catch {
        return '';
      }
    },
    [locale],
  );

  // get locale from storage
  const getLocale = useCallback(async () => {
    const localeJSON = await Storage.getItem('locale');
    // Only override if the user has previously chosen a language explicitly
    if (localeJSON !== null) {
      setLocale(localeJSON);
    }
    // else keep the device locale detected at init
  }, [setLocale]);

  useEffect(() => {
    getLocale();
  }, [getLocale]);

  useEffect(() => {
    // save preferance to storage
    Storage.setItem('locale', locale);
  }, [locale]);
  useEffect(() => {
    switch (language.language) {
      case 'en':
        setLocale('en');
        break;
      case 'al':
        setLocale('al');
        break;
      case 'sp':
        setLocale('sp');
        break;
      case 'pt':
        setLocale('pt');
        break;
      case 'it':
        setLocale('it');
        break;
      case 'fr':
        setLocale('fr');
        break;
      case 'rs':
        setLocale('rs');
        break;
      case 'ar':
        setLocale('ar');
        break;
      default:
        setLocale('en');
        break;
    }
    // save preferance to storage
  }, [language.language]);

  const contextValue = {
    t,
    locale,
    setLocale,
    translate: t,
  };

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};

/*
 * useTranslation hook based on i18n-js
 * Source: https://github.com/fnando/i18n-js
 */
export const useTranslation = () =>
  useContext(TranslationContext) as ITranslate;
