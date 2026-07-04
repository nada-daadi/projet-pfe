import React, {useEffect, useState} from 'react';
import {AppState, StyleSheet, TouchableOpacity, View} from 'react-native';
import {Audio} from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import Button from './Button';
import Text from './Text';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {useTranslation} from '../hooks';
import SoundManager from './BackgroundSound';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes in milliseconds
const BACKGROUND_FETCH_TASK = 'background-fetch-task';

async function handleBackgroundAudio(name) {
  try {
    const prayerUrls = {
      sobh: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/sobh.mp3',
      dhohr: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/dhohr.mp3',
      aser: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/aser.mp3',
      maghrib:
        'https://www.radiooxygene.tn/wp-content/uploads/2024/04/maghrib.mp3',
      isha: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/isha.mp3',
    };
    const prayerUrl = prayerUrls[name];

    if (prayerUrl) {
      const soundManager = SoundManager.getInstance();
      await soundManager.initialize();
      await soundManager.loadSound(prayerUrl);
      await soundManager.playSound();
    }
  } catch (error) {
    console.log('Error playing background audio:', error);
  }
}

const checkPrayerTime = async () => {
  try {
    const rawData = await AsyncStorage.getItem('groupedTimesData');
    const storedData = rawData ? JSON.parse(rawData) : undefined;
    const prayerTime = storedData?.backgroundTime?.time;
    const nextPrayer = storedData?.backgroundTime?.key;

    if (prayerTime) {
      const now = new Date();
      const [prayerHours, prayerMinutes] = prayerTime.split(':').map(Number);
      const prayerDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        prayerHours,
        prayerMinutes,
        0,
        0,
      );
      const prayerTimeInSeconds = Math.floor(prayerDate.getTime() / 1000);
      const currentTime = Math.floor(Date.now() / 1000);
      const thirtyMinutesInSeconds = 15 * 60;
      const timeDifference = prayerTimeInSeconds - currentTime;

      if (timeDifference < thirtyMinutesInSeconds) {
        await handleBackgroundAudio(nextPrayer);
      }
    }
  } catch (err) {
    console.log(err);
  }
};

TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  try {
    await checkPrayerTime();
    return BackgroundFetch.Result.NewData;
  } catch (error) {
    return BackgroundFetch.Result.Failed;
  }
});

const registerBackgroundFetch = async () => {
  try {
    await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
      minimumInterval: CHECK_INTERVAL / 1000, // in seconds
      stopOnTerminate: false,
      startOnBoot: true,
    });
    console.log('Background fetch registered successfully');
  } catch (error) {
    console.log('Error registering background fetch:', error);
  }
};

const BackgroundAudioTask = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const {t} = useTranslation();

  useEffect(() => {
    registerBackgroundFetch();

    return () => {
      BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
    };
  }, []);

  const stopPrayer = async () => {
    try {
      setIsPlaying(false);
      const soundManager = SoundManager.getInstance();
      await soundManager.unloadSound();
    } catch (error) {
      console.log('Error stopping prayer:', error);
    }
  };

  return isPlaying ? (
    <TouchableOpacity style={styles.buttonContainer}>
      <Button onPress={() => stopPrayer()}>
        <Text white bold>
          <FontAwesome5 name={'kaaba'} size={18} /> {t('prayer.adhan') + ' '}
          <FontAwesome size={18} name="pause-circle"></FontAwesome>
        </Text>
      </Button>
    </TouchableOpacity>
  ) : null;
};

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    top: 180, // Adjust as needed
    left: 0, // Adjust as needed
    zIndex: 1,
    width: 110,
    height: 60,
  },
});

export default BackgroundAudioTask;
