import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import Text from './Text';
import Block from './Block';
import Image from './Image';
import { useTheme, useTranslation } from '../hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';

const WeatherArticle = () => {
  const { t } = useTranslation();
  const { sizes } = useTheme();
  const CARD_WIDTH = (sizes.width - sizes.padding * 2 - sizes.sm) / 2;
  const [weatherData, setWeatherData] = useState(null);
  const [image, setImage] = useState(
    require('../assets/images/Weather/default.jpg'),
  );

  const isNight = useCallback(() => {
    const now = new Date();
    const hours = now.getHours();
    return hours < 6 || hours >= 18; // Returns true if it's night time
  }, []);

  const getWeatherImage = useCallback((conditionText, isNightTime) => {
    const images = {
      night: require('../assets/images/Weather/night.jpg'),
      rain: require('../assets/images/Weather/rainny.jpg'),
      storm: require('../assets/images/Weather/stormy.jpg'),
      fog: require('../assets/images/Weather/foggy.jpg'),
      cloudy: require('../assets/images/Weather/cloudy.jpg'),
      sunny: require('../assets/images/Weather/sunny.jpg'),
    };

    if (isNightTime) {
      if (conditionText?.includes('rain')) return images.rain;
      if (
        conditionText?.includes('storm') ||
        conditionText?.includes('thunder')
      )
        return images.storm;
      return images.night;
    } else {
      if (conditionText?.includes('mist') || conditionText?.includes('fog'))
        return images.fog;
      if (conditionText?.includes('rain')) return images.rain;
      if (
        conditionText?.includes('cloudy') ||
        conditionText?.includes('partly cloudy')
      )
        return images.cloudy;
      if (conditionText?.includes('sun') || conditionText?.includes('clear'))
        return images.sunny;
    }
    return images.cloudy; // Default
  }, []);

  const fetchWeatherData = useCallback(async () => {
    try {
      const storedData = await AsyncStorage.getItem('weatherValues');
      const currentDateTime = moment(new Date()).format('DD/MM/YYYY HH');
      const parsedStoredData = storedData ? JSON.parse(storedData) : undefined;

      if (parsedStoredData && parsedStoredData.dateTime === currentDateTime) {
        setWeatherData(parsedStoredData.weather);
        const conditionText =
          parsedStoredData.weather.current.condition.text.toLowerCase();
        setImage(getWeatherImage(conditionText, isNight()));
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
        setImage(getWeatherImage(conditionText, isNight()));
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
    }
  }, [getWeatherImage, isNight]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  return (
    <Block
      width={CARD_WIDTH + sizes.sm}
      card
      padding={0}
      style={{ backgroundColor: 'transparent' }}
      marginTop={sizes.sm}>
      <Image
        background
        resizeMode="cover"
        height={250}
        radius={sizes.cardRadius}
        source={image}>
        <Block color={'rgba(0,0,0,0.2)'} padding={sizes.padding}>
          <Text h4 white marginBottom={sizes.sm}>
            {t('welcome.weather')}
          </Text>
          {weatherData && (
            <Block>
              <Text h5 white>
                {weatherData.current.condition.text}{' '}
                <Image
                  source={{ uri: `https:${weatherData.current.condition.icon}` }}
                  style={{ width: 50, height: 50 }}
                />
              </Text>
              <Text white>
                {t('weather.Temperature')}: {weatherData.current.temp_c}°C
              </Text>
              <Text white>
                {t('weather.Humidity')}: {weatherData.current.humidity}%
              </Text>
              <Text white>
                {t('weather.Wind')}: {weatherData.current.wind_kph} km/h{' '}
                {weatherData.current.wind_dir}
              </Text>
            </Block>
          )}
        </Block>
      </Image>
    </Block>
  );
};

export default WeatherArticle;
