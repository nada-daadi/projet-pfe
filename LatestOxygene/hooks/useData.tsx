import React, {useCallback, useContext, useEffect, useState} from 'react';
import Storage from '@react-native-async-storage/async-storage';

import {
  IArticle,
  ICategory,
  IProduct,
  IUser,
  IUseData,
  ITheme,
} from '../constants/types';

import {
  USERS,
  FOLLOWING,
  TRENDING,
  ANNOUNCERS,
  CATEGORIES,
  ARTICLES,
  PEOPLE,
} from '../constants/mocks';
import {light, dark} from '../constants';
import {useDispatch} from 'react-redux';
import * as languageActions from '../redux/actions/Language/index';
import {ThemeMode} from '../services/themeService';
import {LanguageMode} from '../services/languageService';
import {useSystemSettings} from './useSystemSettings';

export const DataContext = React.createContext({});

export const DataProvider = ({children}: {children: React.ReactNode}) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [languageMode, setLanguageMode] = useState<LanguageMode>('system');

  const { actualTheme, actualLanguage } = useSystemSettings(themeMode, languageMode);

  const isDark = actualTheme === 'dark';
  const language = actualLanguage;

  const [theme, setTheme] = useState<ITheme>(light);
  const [user, setUser] = useState<IUser>(USERS[0]);
  const [users, setUsers] = useState<IUser[]>(USERS);
  const [following, setFollowing] = useState<IProduct[]>(FOLLOWING);
  const [trending, setTrending] = useState<IProduct[]>(TRENDING);
  const [announcers, setAnnouncers] = useState<IProduct[]>(ANNOUNCERS);
  const [peoples, setPeople] = useState<IProduct[]>(PEOPLE);

  const [categories, setCategories] = useState<ICategory[]>(CATEGORIES);
  const [articles, setArticles] = useState<IArticle[]>(ARTICLES);
  const [article, setArticle] = useState<IArticle>({});
  const dispatch = useDispatch();
  // get theme mode from storage
  const getThemeMode = useCallback(async () => {
    const themeModeJSON = await Storage.getItem('themeMode');
    if (themeModeJSON !== null) {
      setThemeMode(JSON.parse(themeModeJSON) as ThemeMode);
    }
  }, []);

  // handle theme mode
  const handleThemeMode = useCallback(
    (payload: ThemeMode) => {
      setThemeMode(payload);
      Storage.setItem('themeMode', JSON.stringify(payload));
    },
    [],
  );

  // keep handleIsDark for legacy support
  const handleIsDark = useCallback(
    (payload: boolean) => {
      const newMode = payload ? 'dark' : 'light';
      handleThemeMode(newMode);
    },
    [handleThemeMode],
  );

  const getLanguageMode = useCallback(async () => {
    const languageModeJSON = await Storage.getItem('languageMode');
    if (languageModeJSON !== null) {
      setLanguageMode(JSON.parse(languageModeJSON) as LanguageMode);
    }
  }, []);

  const handleLanguageMode = useCallback(
    (payload: LanguageMode) => {
      setLanguageMode(payload);
      Storage.setItem('languageMode', JSON.stringify(payload));
    },
    [],
  );

  // keep handleLanguage for legacy support
  const handleLanguage = useCallback(
    (payload: string) => {
      handleLanguageMode(payload as LanguageMode);
    },
    [handleLanguageMode],
  );

  // handle users / profiles
  const handleUsers = useCallback(
    (payload: IUser[]) => {
      // set users / compare if has updated
      if (JSON.stringify(payload) !== JSON.stringify(users)) {
        setUsers({...users, ...payload});
      }
    },
    [users, setUsers],
  );

  // handle user
  const handleUser = useCallback(
    (payload: IUser) => {
      // set user / compare if has updated
      if (JSON.stringify(payload) !== JSON.stringify(user)) {
        setUser(payload);
      }
    },
    [user, setUser],
  );

  // handle Article
  const handleArticle = useCallback(
    (payload: IArticle) => {
      // set article / compare if has updated
      if (JSON.stringify(payload) !== JSON.stringify(article)) {
        setArticle(payload);
      }
    },
    [article, setArticle],
  );

  // get initial data for: themeMode & languageMode
  useEffect(() => {
    getThemeMode();
  }, [getThemeMode]);

  useEffect(() => {
    getLanguageMode();
  }, [getLanguageMode]);

  // change theme based on isDark updates
  useEffect(() => {
    setTheme(isDark ? dark : light);
  }, [isDark]);

  useEffect(() => {
    dispatch(languageActions.language(language));
    //setTheme(isDark ? dark : light);
  }, [language]);

  const contextValue = {
    isDark,
    handleIsDark,
    themeMode,
    handleThemeMode,
    languageMode,
    handleLanguageMode,
    theme,
    setTheme,
    user,
    users,
    handleUsers,
    handleUser,
    following,
    setFollowing,
    trending,
    setTrending,
    announcers,
    setAnnouncers,
    categories,
    setCategories,
    articles,
    setArticles,
    article,
    handleArticle,
    language,
    handleLanguage,
    peoples,
    setPeople,
  };

  return (
    <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext) as IUseData;
