import React, {useEffect, useState} from 'react';
import {Dimensions, StatusBar, View, DeviceEventEmitter, I18nManager} from 'react-native';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import Menu from './Menu';
import {Provider} from '@ant-design/react-native';
import {useData, ThemeProvider, TranslationProvider} from '../hooks';
import {useSelector} from 'react-redux';
import AnimatedRadioSplash from '../components/AnimatedRadioSplash';
import {useDispatch} from 'react-redux';
import {setUnauthorizedHandler} from '../redux/services/api';
import * as types from '../redux/types/types';
import {navigationRef} from './navigationRef';
import SessionBanner from '../components/SessionBanner';

export default () => {
  const {isDark, theme, setTheme} = useData();
  const dispatch = useDispatch();

  const appLanguage = useSelector(
    (state: any) => state?.languageReducer?.language,
  );
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);

  useEffect(() => {
    const updateLayout = () => {
      const {width, height} = Dimensions.get('window');
      StatusBar.setHidden(!(width < height));
      StatusBar.setTranslucent(true);
    };
    updateLayout();
    Dimensions.addEventListener('change', updateLayout);
  }, []);

  useEffect(() => {
    const loadFonts = async () => {
      try {
        await Promise.all([
          SplashScreen.preventAutoHideAsync(),
          Font.loadAsync({
            'OpenSans-Light': theme.assets.OpenSansLight,
            'OpenSans-Regular': theme.assets.OpenSansRegular,
            'OpenSans-SemiBold': theme.assets.OpenSansSemiBold,
            'OpenSans-ExtraBold': theme.assets.OpenSansExtraBold,
            'OpenSans-Bold': theme.assets.OpenSansBold,
          }),
        ]);
      } finally {
        setFontsLoaded(true);
      }
    };

    loadFonts();
  }, [theme.assets]);

  useEffect(() => {
    if (!fontsLoaded) return;
    SplashScreen.hideAsync().catch(() => null);
  }, [fontsLoaded]);

  useEffect(() => {
    // Force RTL when language is Arabic
    const isRTL = appLanguage === 'ar';

    try {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(isRTL);
    } catch (_) {
      // Ignore; keep app working even if platform doesn't support RTL toggle at runtime
    }
  }, [appLanguage]);

  useEffect(() => {
    return setUnauthorizedHandler(() => {
      dispatch({
        type: types.LOGOUT,
        logout: true,
      });
      // Do not aggressively redirect. Show lightweight animated banner.
      DeviceEventEmitter.emit('show_session_expired');
    });
  }, [dispatch]);

  if (!fontsLoaded) {
    return <View style={{flex: 1}} />;
  }

  if (showAnimatedSplash) {
    return <AnimatedRadioSplash onFinish={() => setShowAnimatedSplash(false)} />;
  }

  const navigationTheme = {
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      border: 'rgba(0,0,0,0)',
      text: String(theme.colors.text),
      card: String(theme.colors.card),
      primary: String(theme.colors.primary),
      notification: String(theme.colors.primary),
      background: String(theme.colors.background),
    },
  };

  return (
    <TranslationProvider>
      <Provider>
        <ThemeProvider theme={theme} setTheme={setTheme}>
          <NavigationContainer
            ref={navigationRef}
            theme={navigationTheme}>
            <StatusBar
              barStyle={isDark ? 'light-content' : 'dark-content'}
              translucent
              backgroundColor="rgba(0,0,0,0)"
            />
            <Menu />
            <SessionBanner />
          </NavigationContainer>
        </ThemeProvider>
      </Provider>
    </TranslationProvider>
  );
};
