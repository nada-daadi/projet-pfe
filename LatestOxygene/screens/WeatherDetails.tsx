import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import { useTheme, useTranslation } from '../hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import Block from '../components/Block';
import Text from '../components/Text';
import BackButton from '../components/BackButton';
import { FontAwesome5, Feather, MaterialCommunityIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const WeatherDetails = () => {
  const { t } = useTranslation();
  const { sizes, colors } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [weatherData, setWeatherData] = useState<any>(null);
  const [backgroundImage, setBackgroundImage] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  const isNight = useCallback(() => {
    const now = new Date();
    const hours = now.getHours();
    return hours < 6 || hours >= 18;
  }, []);

  const getWeatherBackground = useCallback(
    (conditionText: string, isNightTime: boolean) => {
      const backgrounds = {
        night: require('../assets/images/Weather/night.jpg'),
        rain: require('../assets/images/Weather/rainny.jpg'),
        storm: require('../assets/images/Weather/stormy.jpg'),
        fog: require('../assets/images/Weather/foggy.jpg'),
        cloudy: require('../assets/images/Weather/cloudy.jpg'),
        sunny: require('../assets/images/Weather/sunny.jpg'),
      };

      if (isNightTime) {
        if (conditionText?.includes('rain')) return backgrounds.rain;
        if (
          conditionText?.includes('storm') ||
          conditionText?.includes('thunder')
        )
          return backgrounds.storm;
        return backgrounds.night;
      } else {
        if (conditionText?.includes('mist') || conditionText?.includes('fog'))
          return backgrounds.fog;
        if (conditionText?.includes('rain')) return backgrounds.rain;
        if (
          conditionText?.includes('cloudy') ||
          conditionText?.includes('partly cloudy')
        )
          return backgrounds.cloudy;
        if (conditionText?.includes('sun') || conditionText?.includes('clear'))
          return backgrounds.sunny;
      }
      return backgrounds.cloudy;
    },
    [],
  );

  const fetchWeatherData = useCallback(
    async (forceRefresh = false) => {
      try {
        const storedData = await AsyncStorage.getItem('weatherValues');
        const currentDateTime = moment(new Date()).format('DD/MM/YYYY HH');
        const parsedStoredData = storedData ? JSON.parse(storedData) : undefined;

        if (!forceRefresh && parsedStoredData && parsedStoredData.dateTime === currentDateTime) {
          setWeatherData(parsedStoredData.weather);
          const conditionText =
            parsedStoredData.weather.current.condition.text.toLowerCase();
          setBackgroundImage(getWeatherBackground(conditionText, isNight()));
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
          const conditionText =
            response.data.current.condition.text.toLowerCase();
          setBackgroundImage(getWeatherBackground(conditionText, isNight()));
        }
      } catch (error) {
        console.error('Error fetching weather data:', error);
      }
    },
    [getWeatherBackground, isNight],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchWeatherData(true);
    setRefreshing(false);
  }, [fetchWeatherData]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  const WeatherMetricCard = ({
    icon,
    iconFamily = 'feather',
    label,
    value,
    unit = '',
  }: {
    icon: string;
    iconFamily?: 'feather' | 'fontawesome5' | 'material';
    label: string;
    value: string | number;
    unit?: string;
  }) => {
    const IconComponent =
      iconFamily === 'fontawesome5'
        ? FontAwesome5
        : iconFamily === 'material'
          ? MaterialCommunityIcons
          : Feather;

    return (
      <Block
        style={styles.metricCard}
        padding={sizes.sm}
        radius={16}
        align="center">
        <IconComponent name={icon as any} size={28} color="white" />
        <Text
          white
          semibold
          size={16}
          marginTop={sizes.s}
          style={styles.metricValue}>
          {value}
          {unit}
        </Text>
        <Text white size={12} style={styles.metricLabel}>
          {label}
        </Text>
      </Block>
    );
  };

  if (!weatherData) {
    return (
      <Block flex={1} center justify="center" color={colors.card}>
        <Text h4>{t('common.loading')}</Text>
      </Block>
    );
  }

  const { current, location } = weatherData;

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.backgroundImage}
      resizeMode="cover">
      <View style={styles.overlay}>
        <BackButton variant="dark" />
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="white"
              colors={['white']}
            />
          }>
          {/* Header Section */}
          <Block padding={sizes.padding} marginTop={sizes.xl}>
            <Text h1 white bold center marginBottom={sizes.s}>
              {location.name}
            </Text>
            <Text h5 white center opacity={0.8} marginBottom={sizes.xl}>
              {location.region}, {location.country}
            </Text>

            {/* Main Temperature Display */}
            <Block center marginBottom={sizes.sm}>
              <Text style={styles.temperature}>{Math.round(current.temp_c)}°</Text>
              <Text h3 white bold marginTop={sizes.s}>
                {current.condition.text}
              </Text>
              <Text h5 white opacity={0.9} marginTop={sizes.s}>
                {t('weather.FeelsLike')}: {Math.round(current.feelslike_c)}°C
              </Text>
            </Block>

            {/* Last Updated */}
            <Text white center opacity={0.7} size={12} marginBottom={sizes.xl}>
              {t('weather.LastUpdated')}: {moment(current.last_updated).format('HH:mm')}
            </Text>
          </Block>

          {/* Weather Metrics Grid */}
          <Block padding={sizes.padding}>
            {/* First Row */}
            <Block row justify="space-between" marginBottom={sizes.sm}>
              <WeatherMetricCard
                icon="droplet"
                iconFamily="feather"
                label={t('weather.Humidity')}
                value={current.humidity}
                unit="%"
              />
              <WeatherMetricCard
                icon="wind"
                iconFamily="feather"
                label={t('weather.Wind')}
                value={current.wind_kph}
                unit=" km/h"
              />
            </Block>

            {/* Second Row */}
            <Block row justify="space-between" marginBottom={sizes.sm}>
              <WeatherMetricCard
                icon="thermometer"
                iconFamily="feather"
                label={t('weather.Pressure')}
                value={current.pressure_mb}
                unit=" mb"
              />
              <WeatherMetricCard
                icon="eye"
                iconFamily="feather"
                label={t('weather.Visibility')}
                value={current.vis_km}
                unit=" km"
              />
            </Block>

            {/* Third Row */}
            <Block row justify="space-between" marginBottom={sizes.sm}>
              <WeatherMetricCard
                icon="sun"
                iconFamily="feather"
                label={t('weather.UV')}
                value={current.uv}
              />
              <WeatherMetricCard
                icon="cloud"
                iconFamily="feather"
                label={t('weather.Cloud')}
                value={current.cloud}
                unit="%"
              />
            </Block>

            {/* Fourth Row */}
            <Block row justify="space-between" marginBottom={sizes.sm}>
              <WeatherMetricCard
                icon="compass"
                iconFamily="feather"
                label={t('weather.WindDirection')}
                value={current.wind_dir}
              />
              <WeatherMetricCard
                icon="wind"
                iconFamily="fontawesome5"
                label={t('weather.WindGust')}
                value={current.gust_kph}
                unit=" km/h"
              />
            </Block>

            {/* Air Quality Section */}
            {current.air_quality && (
              <Block
                style={styles.aqiCard}
                padding={sizes.padding}
                radius={16}
                marginTop={sizes.sm}>
                <Text h4 white bold center marginBottom={sizes.sm}>
                  {t('weather.AirQuality')}
                </Text>
                <Block row justify="space-between" wrap="wrap">
                  <Block
                    style={styles.aqiItem}
                    padding={sizes.s}
                    marginBottom={sizes.s}>
                    <Text white size={12} opacity={0.8}>
                      PM2.5
                    </Text>
                    <Text white bold size={16}>
                      {current.air_quality.pm2_5?.toFixed(1) || 'N/A'}
                    </Text>
                  </Block>
                  <Block
                    style={styles.aqiItem}
                    padding={sizes.s}
                    marginBottom={sizes.s}>
                    <Text white size={12} opacity={0.8}>
                      PM10
                    </Text>
                    <Text white bold size={16}>
                      {current.air_quality.pm10?.toFixed(1) || 'N/A'}
                    </Text>
                  </Block>
                  <Block
                    style={styles.aqiItem}
                    padding={sizes.s}
                    marginBottom={sizes.s}>
                    <Text white size={12} opacity={0.8}>
                      O3
                    </Text>
                    <Text white bold size={16}>
                      {current.air_quality.o3?.toFixed(1) || 'N/A'}
                    </Text>
                  </Block>
                  <Block
                    style={styles.aqiItem}
                    padding={sizes.s}
                    marginBottom={sizes.s}>
                    <Text white size={12} opacity={0.8}>
                      NO2
                    </Text>
                    <Text white bold size={16}>
                      {current.air_quality.no2?.toFixed(1) || 'N/A'}
                    </Text>
                  </Block>
                </Block>
              </Block>
            )}
          </Block>

          {/* Bottom Padding */}
          <Block height={sizes.xxl} />
        </ScrollView>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    width: width,
    height: height,
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  temperature: {
    fontSize: 96,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  metricCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: (width - 48) / 2 - 8,
    minHeight: 120,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  metricValue: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  metricLabel: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    opacity: 0.9,
  },
  aqiCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  aqiItem: {
    width: (width - 80) / 4 - 8,
    alignItems: 'center',
  },
});

export default WeatherDetails;
