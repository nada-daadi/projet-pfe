import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import axios from 'axios';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Text from './Text';
import Image from './Image';
import AppCard from './AppCard';
import { useTheme, useTranslation } from '../hooks';

interface WeatherWidgetProps {
  compact?: boolean;
}

const WeatherWidget = ({ compact }: WeatherWidgetProps) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherIcon, setWeatherIcon] = useState<any>(null);

  const isNight = useCallback(() => {
    const now = new Date();
    const hours = now.getHours();
    return hours < 6 || hours >= 18;
  }, []);

  const getWeatherIcon = useCallback(
    (conditionText: string, isNightTime: boolean) => {
      const icons = {
        night: require('../assets/images/Weather/night.jpg'),
        rain: require('../assets/images/Weather/rainny.jpg'),
        storm: require('../assets/images/Weather/stormy.jpg'),
        fog: require('../assets/images/Weather/foggy.jpg'),
        cloudy: require('../assets/images/Weather/cloudy.jpg'),
        sunny: require('../assets/images/Weather/sunny.jpg'),
      };

      if (isNightTime) {
        if (conditionText?.includes('rain')) return icons.rain;
        if (
          conditionText?.includes('storm') ||
          conditionText?.includes('thunder')
        ) {
          return icons.storm;
        }
        return icons.night;
      }

      if (conditionText?.includes('mist') || conditionText?.includes('fog')) {
        return icons.fog;
      }
      if (conditionText?.includes('rain')) return icons.rain;
      if (
        conditionText?.includes('cloudy') ||
        conditionText?.includes('partly cloudy')
      ) {
        return icons.cloudy;
      }
      if (conditionText?.includes('sun') || conditionText?.includes('clear')) {
        return icons.sunny;
      }

      return icons.cloudy;
    },
    [],
  );

  const fetchWeatherData = useCallback(async () => {
    try {
      const storedData = await AsyncStorage.getItem('weatherValues');
      const currentDateTime = moment(new Date()).format('DD/MM/YYYY HH');
      const parsedStoredData = storedData ? JSON.parse(storedData) : undefined;

      if (parsedStoredData && parsedStoredData.dateTime === currentDateTime) {
        setWeatherData(parsedStoredData.weather);
        const conditionText =
          parsedStoredData.weather.current.condition.text.toLowerCase();
        setWeatherIcon(getWeatherIcon(conditionText, isNight()));
      } else {
        const response = await axios.get(
          'https://api.weatherapi.com/v1/current.json',
          {
            params: {
              key: process.env.EXPO_PUBLIC_WEATHER_API_KEY,
              q: 'Bizerte',
              aqi: 'yes',
            },
          },
        );

        const newWeatherData = {
          dateTime: currentDateTime,
          weather: response.data,
        };
        await AsyncStorage.setItem(
          'weatherValues',
          JSON.stringify(newWeatherData),
        );
        setWeatherData(response.data);
        const conditionText = response.data.current.condition.text.toLowerCase();
        setWeatherIcon(getWeatherIcon(conditionText, isNight()));
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
    }
  }, [getWeatherIcon, isNight]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  const handlePress = () => {
    navigation.navigate('WeatherDetails' as never);
  };

  return (
    <AppCard
      onPress={handlePress}
      radius={24}
      contentStyle={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
          overflow: 'hidden',
          padding: compact ? 0 : 16,
        },
      ]}>

      {compact && weatherIcon && (
        <View style={StyleSheet.absoluteFill}>
          <Image
            source={weatherIcon}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)' }]} />
        </View>
      )}

      <View style={{ padding: compact ? 16 : 0, flex: 1, justifyContent: 'space-between' }}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text semibold size={11} color={compact ? colors.white : colors.secondary} numberOfLines={1}>
              {t('welcome.weather')}
            </Text>
            <Text bold size={14} color={compact ? colors.white : colors.text} numberOfLines={1}>
              Bizerte
            </Text>
          </View>
          {compact ? (
            <View style={[styles.iconButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <FontAwesome name="angle-right" size={16} color={colors.white} />
            </View>
          ) : (
            <View style={[styles.iconButton, { backgroundColor: colors.primary }]}>
              <FontAwesome name="angle-right" size={16} color={colors.white} />
            </View>
          )}
        </View>

        <View style={compact ? styles.weatherBodyCompact : styles.weatherBody}>
          {!compact && (
            <View
              style={[
                styles.iconHalo,
                {
                  backgroundColor: String(colors.primary) + '14',
                  borderColor: colors.light,
                },
              ]}>
              {weatherIcon ? (
                <Image
                  source={weatherIcon}
                  style={styles.weatherIcon}
                  resizeMode="cover"
                  radius={26}
                />
              ) : (
                <FontAwesome name="cloud" size={38} color={colors.primary} />
              )}
            </View>
          )}

          <View style={compact ? styles.temperatureColumnCompact : styles.temperatureColumn}>
            <Text bold size={compact ? 36 : 42} lineHeight={compact ? 42 : 48} color={compact ? colors.white : colors.text}>
              {weatherData ? `${Math.round(weatherData.current.temp_c)}\u00B0` : '--'}
            </Text>
            <Text semibold size={compact ? 12 : 13} color={compact ? 'rgba(255,255,255,0.85)' : colors.secondary} numberOfLines={1}>
              {weatherData?.current?.condition?.text || t('common.loading')}
            </Text>
          </View>
        </View>

        {!compact && weatherData ? (
          <View style={styles.metaRow}>
            <Text size={12} color={colors.secondary}>
              Feels {Math.round(weatherData.current.feelslike_c)}
              {'\u00B0'}
            </Text>
            <View style={[styles.metaDivider, { backgroundColor: colors.light }]} />
            <Text size={12} color={colors.secondary}>
              Wind {Math.round(weatherData.current.wind_kph)} km/h
            </Text>
          </View>
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 156,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  weatherBodyCompact: {
    alignItems: 'flex-start',
    marginTop: 12,
  },
  iconHalo: {
    width: 86,
    height: 86,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconHaloCompact: {
    width: 50,
    height: 50,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  weatherIcon: {
    width: 86,
    height: 86,
  },
  weatherIconCompact: {
    width: 50,
    height: 50,
  },
  temperatureColumn: {
    flex: 1,
    marginLeft: 16,
  },
  temperatureColumnCompact: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  metaDivider: {
    width: 1,
    height: 14,
    marginHorizontal: 10,
  },
});

export default WeatherWidget;
