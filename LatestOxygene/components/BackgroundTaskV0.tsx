import React, { useEffect, useState } from 'react';
import { useTheme, useTranslation } from '../hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as liveActions from '../redux/actions/Language/index';

import { useKeepAwake } from 'expo-keep-awake';
import { AppState, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { Audio } from 'expo-av';
import Button from './Button';
import Text from './Text';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import AudioPlayer from './AudioPlayerV2';
import BackgroundAudioTask from './BackgroundAudioTask';

async function loadAndPlayAudio(prayerUrl, soundObject) {
  await soundObject.loadAsync({ uri: prayerUrl });

  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: true,
    shouldDuckAndroid: true,
  });

  await soundObject.playAsync();

  soundObject.setOnPlaybackStatusUpdate((status) => {
    if (status.didJustFinish || status.isPlaying === false) {
      Audio.setAudioModeAsync({ staysActiveInBackground: false });
    }
  });
}

async function handleBackgroundAudio(name, soundObject) {
  try {
    const savedDateString = await AsyncStorage.getItem('backgroundDate');
    console.log('here', savedDateString);

    const prayerUrls = {
      sobh: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/sobh.mp3',
      dhohr: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/dhohr.mp3',
      aser: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/aser.mp3',
      maghrib:
        'https://www.radiooxygene.tn/wp-content/uploads/2024/04/maghrib.mp3',
      isha: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/isha.mp3',
      // Add more prayers if needed
    };
    const prayerUrl = prayerUrls[name];

    if (prayerUrl) {
      const currentDate = new Date();
      const dateString = currentDate.toISOString(); // Convert date to ISO string format
      await AsyncStorage.setItem('backgroundDate', dateString);
      await loadAndPlayAudio(prayerUrl, soundObject);
    }
  } catch (error) {
    console.log('Error playing background audio:', error);
  }
}

const BackgroundTask = () => {
  const liveChecker = useSelector((state) => state.languageReducer);
  const dispatch = useDispatch();
  const uri = 'https://streaming.radiooxygene.tn/oxygenefm';
  const [initialized, setInitialized] = useState(false);
  const [sound, setSound] = useState(null);
  const [keepAwake, setKeepAwake] = useState(false);
  useKeepAwake(keepAwake.toString());

  useEffect(() => {
    const updateLayout = () => {
      const { width, height } = Dimensions.get('window');
      dispatch(
        liveActions.width({
          width,
          height,
          rotated: width > height,
        }),
      );
    };

    updateLayout();

    Dimensions.addEventListener('change', updateLayout);

    return () => {
      stopSound();
    };
  }, []);

  const playSound = async () => {
    try {
      await dispatch(liveActions.liveLoading(true));
    } catch (error) {
      await dispatch(liveActions.liveLoading(false));
      await dispatch(liveActions.live(false));

      console.error('Error playing audio:', error);
    }
  };

  const stopSound = async () => {
    await dispatch(liveActions.liveLoading(true));
    setTimeout(async () => {
      await dispatch(liveActions.liveLoading(false));
    }, 500);
  };

  const liveInitialiser = async () => {
    await AsyncStorage.setItem('live', 'false');
    dispatch(liveActions.live(false));
    await dispatch(liveActions.liveLoading(false));
  };

  useEffect(() => {
    if (initialized === false) {
      setInitialized(true);
      liveInitialiser();
    }
  }, []);

  useEffect(() => {
    if (initialized === true) {
      if (liveChecker.live === true) {
        playSound();
        setKeepAwake(true);
      } else {
        stopSound();
        setKeepAwake(false);
      }
    }
  }, [liveChecker.live]);

  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const { gradients } = useTheme();

  const [tried, setTried] = useState(false);
  const [start, setStart] = useState(false);
  const [nextPrayer, setNextprayer] = useState();
  const [prayerTime, setPrayerTime] = useState();
  const [soundObject, setSoundObject] = useState(() => new Audio.Sound());
  const [isPlaying, setIsPlaying] = useState(false);

  const stopPrayer = async () => {
    if (isPlaying === true) {
      setIsPlaying(false);
      console.log('tried to stop it');
      soundObject.setIsMutedAsync(true);
    }
  };

  useEffect(() => {
    const updatePlaybackStatus = (status) => {
      if (status.isPlaying === true) {
        setIsPlaying(status.isPlaying);
      }
    };

    soundObject.setOnPlaybackStatusUpdate(updatePlaybackStatus);

    return () => {
      setIsPlaying(false);
      soundObject.setOnPlaybackStatusUpdate(null);
    };
  }, [soundObject]);

  const fetchData = async () => {
    try {
      let groupedTime;
      const rawData = await AsyncStorage.getItem('groupedTimesData');
      const storedData = rawData ? JSON.parse(rawData) : undefined;
      if (storedData) {
        groupedTime = storedData.groupedTimes;
      }

      if (groupedTime) {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert current time to minutes
        const validTimes = Object.entries(groupedTime)
          .map(([key, time]) => ({ key, time }))
          .filter(({ time }) => {
            const [hours, minutes] = time.split(':').map(Number);
            const timeInMinutes = hours * 60 + minutes;
            return timeInMinutes > currentTime;
          });

        // Find the nearest time from the remaining times
        let nearestTime;
        let minDifference = Infinity;

        validTimes.forEach(({ key, time }) => {
          const [hours, minutes] = time.split(':').map(Number);
          const timeInMinutes = hours * 60 + minutes;
          const difference = timeInMinutes - currentTime;
          if (difference < minDifference) {
            nearestTime = { key, time };
            minDifference = difference;
          }
        });

        if (!nearestTime) {
          nearestTime = { key: 'sobh', time: groupedTime.sobh };
        }

        if (nearestTime.key !== nextPrayer) {
          console.log('Nearest time:', nearestTime.key);
          setNextprayer(nearestTime.key);
          setPrayerTime(nearestTime.time);
        } else {
          setTried(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (start === true) {
      tryAdhan();
    }
  }, [start]);
  const tryAdhan = async () => {
    console.log(tried);
    if (tried === false) {
      console.log('started foreground');
      await handleBackgroundAudio(nextPrayer, soundObject);
      dispatch(liveActions.prayer('nextPrayer'));
      fetchData();
    }
  };

  const [appState, setAppState] = React.useState(AppState.currentState);

  React.useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      setAppState(nextAppState);
    };

    AppState.addEventListener('change', handleAppStateChange);
  }, []);

  useEffect(() => {
    const backgroundTask = async () => {
      if (prayerTime) {
        console.log('xxxxxxxxxxxx', nextPrayer);
        setTried(false);
        const now = new Date();
        const [hours, minutes] = prayerTime.split(':').map(Number);
        console.log('Foreground ********************', prayerTime);
        const desiredTime = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          hours,
          minutes,
          0,
          0,
        ); // Set the desired time (12:00)
        if (desiredTime < now && nextPrayer === 'sobh') {
          desiredTime.setDate(desiredTime.getDate() + 1);
        }

        const timeUntilDesiredTime = desiredTime.getTime() - now.getTime();
        console.log(timeUntilDesiredTime);

        if (timeUntilDesiredTime > 0) {
          await new Promise((resolve) =>
            setTimeout(resolve, timeUntilDesiredTime),
          );
        }
        setStart(true);
      }
    };
    backgroundTask();
    console.log(prayerTime);
  }, [prayerTime]);
  useEffect(() => {
    if (appState === 'active') {
      fetchData();
    } else {
      setTried(true);
    }
    console.log('changed status', appState);
  }, [appState]);

  return isPlaying ? (
    <TouchableOpacity style={styles.buttonContainer}>
      <Button onPress={() => stopPrayer()} gradient={gradients.info}>
        <Text white bold>
          <FontAwesome5 name={'kaaba'} size={18} /> {t('prayer.adhan') + ' '}
          <FontAwesome size={18} name="pause-circle"></FontAwesome>
        </Text>
      </Button>
    </TouchableOpacity>
  ) : (
    <>
      {/* <View style={styles.videoContainer}>
        <VideoPlayer></VideoPlayer>
      </View> */}
      {/* <BackgroundAudioTask /> */}

      {initialized === true && liveChecker.live === true && <AudioPlayer />}
    </>
  );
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
  videoContainer: {
    position: 'absolute',
    bottom: '6.4%', // Adjust as needed
    left: 0, // Adjust as needed
    right: 0, // Adjust as needed
  },
});

export default BackgroundTask;
