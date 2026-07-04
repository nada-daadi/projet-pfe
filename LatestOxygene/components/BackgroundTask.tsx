import React, { useEffect, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import { useTheme, useTranslation } from '../hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as liveActions from '../redux/actions/Language/index';
import { useKeepAwake } from 'expo-keep-awake';
import {
  AppState,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Audio } from 'expo-av';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import Button from './Button';
import Text from './Text';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import VideoPlayer from './VideoPlayer';
import SoundManager from './BackgroundSound';

// const BACKGROUND_FETCH_TASK = 'background-fetch-task';

// TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
//   try {
//     let prayerTime = undefined;
//     let groupedTime;

//     // Retrieve the serialized data from local storage
//     const rawData = await AsyncStorage.getItem('groupedTimesData');
//     const storedData = rawData ? JSON.parse(rawData) : undefined;
//     // Check if stored data exists and if it's for today
//     groupedTime = storedData.groupedTimes;
//     console.log('GroupedTimes: ' + JSON.stringify(rawData));

//     // groupedTime = {
//     //   isha: '21:03',
//     //   sobh: '03:49',
//     //   dhohr: '10:00',
//     //   aser: '16:15',
//     //   maghrib: '19:25',
//     // };

//     const now = new Date();
//     //now.setHours(22, 0, 0, 0);

//     // prayerTime = nearestTime.time;
//     // const nextPrayer = nearestTime.key;

//     prayerTime = storedData.backgroundTime.time;
//     const nextPrayer = storedData.backgroundTime.key;

//     console.log(prayerTime, 'yoo');

//     if (prayerTime) {
//       const currentTime = Math.floor(Date.now() / 1000);

//       // Calculate 30 minutes in seconds
//       const thirtyMinutesInSeconds = 15 * 60;

//       // Calculate the difference between prayerTime and currentTime
//       const [prayerHours, prayerMinutes] = prayerTime.split(':').map(Number);

//       // Create a Date object for the prayer time on the current day
//       const prayerDate = new Date(
//         now.getFullYear(),
//         now.getMonth(),
//         now.getDate(),
//         prayerHours,
//         prayerMinutes,
//         0,
//         0,
//       );

//       // Convert the prayer time to seconds since epoch
//       const prayerTimeInSeconds = Math.floor(prayerDate.getTime() / 1000);

//       // Calculate the time difference in seconds
//       const timeDifference = prayerTimeInSeconds - currentTime;
//       console.log('////////////////////', prayerTimeInSeconds, currentTime);
//       // Check if the time difference is less than 30 minutes
//       if (timeDifference < thirtyMinutesInSeconds) {
//         const now = new Date();
//         console.log('Background ********************', prayerTime);
//         const desiredTime = new Date(
//           now.getFullYear(),
//           now.getMonth(),
//           now.getDate(),
//           prayerHours,
//           prayerMinutes,
//           0,
//           0,
//         ); // Set the desired time (12:00)
//         console.log(desiredTime);
//         if (desiredTime < now && nextPrayer === 'sobh') {
//           desiredTime.setDate(desiredTime.getDate() + 1);
//         }
//         const timeUntilDesiredTime = desiredTime.getTime() - now.getTime();
//         console.log(timeUntilDesiredTime);

//         if (timeUntilDesiredTime <= 0) {
//           // If the desired time is in the future, wait until then to play the audio
//           console.log('Started background at:', new Date());
//           const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert current time to minutes

//           // Filter out the times that have already passed
//           const validTimes = Object.entries(groupedTime)
//             .map(([key, time]) => ({key, time}))
//             .filter(({time}) => {
//               const [hours, minutes] = time.split(':').map(Number);
//               const timeInMinutes = hours * 60 + minutes;
//               return timeInMinutes > currentTime;
//             });

//           // Find the nearest time from the remaining times
//           let nearestTime;
//           let minDifference = Infinity;

//           validTimes.forEach(({key, time}) => {
//             const [hours, minutes] = time.split(':').map(Number);
//             const timeInMinutes = hours * 60 + minutes;
//             const difference = timeInMinutes - currentTime;
//             if (difference < minDifference) {
//               nearestTime = {key, time};
//               minDifference = difference;
//             }
//           });

//           if (!nearestTime) {
//             nearestTime = {key: 'sobh', time: groupedTime.sobh};
//           }

//           console.log('Nearest time:', nearestTime.key);

//           const dataToStore = {
//             day: moment(new Date()).format('DD/MM/YYYY'),
//             groupedTimes: groupedTime,
//             backgroundTime: nearestTime,
//             isPlaying: moment(new Date()),
//           };
//           await AsyncStorage.setItem(
//             'groupedTimesData',
//             JSON.stringify(dataToStore),
//           )
//             .then(() => {
//               console.log('Data saved successfully');
//             })
//             .catch((error) => {
//               console.error('Error saving data:', error);
//             });
//           await handleBackgroundAudio(nextPrayer);

//           const prayerNotif = {
//             aser: 'حان الآن وقت صلاة العصر.',
//             dhohr: 'حان الآن وقت صلاة الظهر.',
//             sobh: 'حان الآن وقت صلاة الفجر.',
//             isha: 'حان الآن وقت صلاة العشاء.',
//             maghrib: 'حان الآن وقت صلاة المغرب.',
//             note: 'يرجى مراعاة الفارق في التوقيت.',
//           };

//           await Notifications.scheduleNotificationAsync({
//             content: {
//               title: '🕋' + prayerNotif[nearestTime.key],
//               body:
//                 '🕌' + prayerNotif[nearestTime.key] + ' ' + prayerNotif.note,
//             },
//             trigger: null,
//           });
//           // Play audio or perform the intended action
//         } else {
//           console.log('Desired time has already passed.');
//         }
//       } else {
//         console.log('prayerTime is NOT within the next 20 minutes.');
//       }
//     }
//   } catch (err) {
//     console.log(err);
//   }
// });

// async function loadAndPlayAudio(prayerUrl, soundObject) {
//   await soundObject.loadAsync({uri: prayerUrl});

//   // Set audio mode
//   await Audio.setAudioModeAsync({
//     playsInSilentModeIOS: true,
//     staysActiveInBackground: true,
//     shouldDuckAndroid: true,
//   });

//   // Play the audio
//   await soundObject.playAsync();

//   // Handle cleanup when the task completes or the app comes to foreground
//   soundObject.setOnPlaybackStatusUpdate((status) => {
//     if (status.didJustFinish || status.isPlaying === false) {
//       // Perform cleanup actions here
//       Audio.setAudioModeAsync({staysActiveInBackground: false});
//     }
//   });
// }

async function handleBackgroundAudio(name) {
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
      const soundManager = SoundManager.getInstance();
      await soundManager.initialize();
      await soundManager.loadSound(prayerUrl);
      await soundManager.playSound();
      // await loadAndPlayAudio(prayerUrl, soundObject);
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
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true, isLooping: true },
      );
      setSound(sound);
      await dispatch(liveActions.liveLoading(false));
    } catch (error) {
      await dispatch(liveActions.liveLoading(false));
      await dispatch(liveActions.live(false));

      console.error('Error playing audio:', error);
    }
  };

  const stopSound = async () => {
    if (sound) {
      await dispatch(liveActions.liveLoading(true));
      await sound.stopAsync();
      await sound.unloadAsync();
      await dispatch(liveActions.liveLoading(false));
      setSound(null);
    }
  };

  const liveInitialiser = async () => {
    await AsyncStorage.setItem('live', 'false');
    dispatch(liveActions.live(false));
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

  const { t } = useTranslation();
  const { gradients } = useTheme();

  const [tried, setTried] = useState(false);
  const [start, setStart] = useState(false);
  // const [played, setPlayed] = useState(new Date());
  // const [playedAudio, setPlayedAudio] = useState(false);
  const currentDate = moment().format('YYYY-MM-DD');
  const [nextPrayer, setNextprayer] = useState();
  const [prayerTime, setPrayerTime] = useState();
  // const [soundObject, setSoundObject] = useState(() => new Audio.Sound());
  const [isPlaying, setIsPlaying] = useState(false);

  const options = {
    method: 'GET',
    url: (process.env.EXPO_PUBLIC_PRAYER_API_URL || 'https://www.meteo.tn/horaire_gouvernorat/') + currentDate + '/361/634',
  };

  const isToday = async () => {
    const today = new Date();
    try {
      const data = await AsyncStorage.getItem('groupedTimesData');
      const storedData = data ? JSON.parse(data) : null;
      if (storedData) {
        return storedData.day === moment(today).format('DD/MM/YYYY');
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error retrieving data:', error);
      return false;
    }
  };
  const soundManager = SoundManager.getInstance();

  const stopPrayer = async () => {
    try {
      if (isPlaying === true) {
        setIsPlaying(false);
        console.log('tried to stop it');
      }
      // const registeredTasks = await TaskManager.getRegisteredTasksAsync();

      // // Check if the specific background fetch task is registered
      // const isTaskRegistered = registeredTasks.some(
      //   (task) => task.taskName === BACKGROUND_FETCH_TASK,
      // );

      // if (isTaskRegistered) {
      //   console.log('Background fetch task is running. Unregistering it now.');

      //   // Unregister the background fetch task
      //   await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
      //   console.log('Background fetch task has been unregistered.');
      // }
      await soundManager.unloadSound();
    } catch (error) {
      console.log('yooooooooooooooooooo: ', error);
    }
  };

  // useEffect(() => {
  //   soundManager.setOnPlaybackStatusUpdate((status) => {
  //     if (status.isPlaying !== undefined) {
  //       setIsPlaying(status.isPlaying);
  //     }
  //   });

  //   return () => {
  //     soundManager.setOnPlaybackStatusUpdate(null);
  //   };
  // }, []);

  // useEffect(() => {
  //   const updatePlaybackStatus = (status) => {
  //     if (status.isPlaying === true) {
  //       setIsPlaying(status.isPlaying);
  //     }
  //   };

  //   soundObject.setOnPlaybackStatusUpdate(updatePlaybackStatus);

  //   return () => {
  //     setIsPlaying(false);
  //     soundObject.setOnPlaybackStatusUpdate(null);
  //   };
  // }, [soundObject]);

  const fetchData = async () => {
    try {
      let groupedTime;

      // Retrieve the serialized data from local storage
      const rawData = await AsyncStorage.getItem('groupedTimesData');
      const storedData = rawData ? JSON.parse(rawData) : undefined;
      // Check if stored data exists and if it's for today
      const today = await isToday();
      if (storedData && today) {
        if (storedData.isPlaying !== undefined) {
          const date1 = moment(new Date());
          const differenceInMinutes = date1.diff(
            storedData.isPlaying,
            'minutes',
          );
          if (differenceInMinutes < 4) setIsPlaying(true);
        }
        groupedTime = storedData.groupedTimes;
        // groupedTime = {
        //   isha: '21:03',
        //   sobh: '03:49',
        //   dhohr: '10:34',
        //   aser: '16:15',
        //   maghrib: '19:25',
        // };
      } else {
        const response = await axios.request(options);
        console.log('fetched');
        const groupedTimes = {
          isha: response.data.data.isha,
          sobh: response.data.data.sobh,
          dhohr: response.data.data.dhohr,
          aser: response.data.data.aser,
          maghrib: response.data.data.magreb,
        };
        groupedTime = groupedTimes;

        // Store the serialized data to local storage
      }

      const now = new Date();
      //now.setHours(22, 0, 0, 0);
      const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert current time to minutes

      // Filter out the times that have already passed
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
      const dataToStore = {
        day: moment(new Date()).format('DD/MM/YYYY'),
        groupedTimes: groupedTime,
        backgroundTime: nearestTime,
      };
      console.log(nearestTime);
      await AsyncStorage.setItem(
        'groupedTimesData',
        JSON.stringify(dataToStore),
      )
        .then(() => {
          console.log('Data saved successfully');
        })
        .catch((error) => {
          console.error('Error saving data:', error);
        });
    } catch (error) {
      console.error(error);
    }
  };

  //Next Prayer
  useEffect(() => {
    fetchData();
  }, []);

  //Next Prayer
  useEffect(() => {
    if (start === true) {
      tryAdhan();
    }
  }, [start]);
  const tryAdhan = async () => {
    console.log(tried);
    if (tried === false) {
      console.log('started foreground');
      await handleBackgroundAudio(nextPrayer);
      fetchData();
    }
  };
  // const tryPlay = async (now) => {
  //   if (playedAudio === false && tried === true) {
  //     const currentTime = new Date();

  //     if ((currentTime - now) / (1000 * 60) < 3) {
  //       setPlayedAudio(true);
  //       console.log(new Date(), played, now, 'Times');
  //       if (played < now) {
  //         setPlayed(now);
  //         await handleBackgroundAudio(nextPrayer, soundObject);
  //         fetchData();
  //       }
  //     }
  //   }
  // };

  // TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  //   try {
  //     console.log(prayerTime, 'yoo');

  //     if (prayerTime) {
  //       const currentTime = Math.floor(Date.now() / 1000);

  //       // Calculate 30 minutes in seconds
  //       const thirtyMinutesInSeconds = 20 * 60;

  //       // Calculate the difference between prayerTime and currentTime
  //       const timeDifference = prayerTime - currentTime;

  //       // Check if the time difference is less than 30 minutes
  //       if (timeDifference < thirtyMinutesInSeconds) {
  //         const now = new Date();
  //         const [hours, minutes] = prayerTime.split(':').map(Number);
  //         console.log('Background ********************', prayerTime);
  //         setTried(true);
  //         const desiredTime = new Date(
  //           now.getFullYear(),
  //           now.getMonth(),
  //           now.getDate(),
  //           hours,
  //           minutes,
  //           0,
  //           0,
  //         ); // Set the desired time (12:00)
  //         console.log(desiredTime);
  //         if (desiredTime < now && nextPrayer === 'sobh') {
  //           desiredTime.setDate(desiredTime.getDate() + 1);
  //         }
  //         const timeUntilDesiredTime = desiredTime.getTime() - now.getTime();
  //         console.log(timeUntilDesiredTime);

  //         if (timeUntilDesiredTime > 0) {
  //           // If the desired time is in the future, wait until then to play the audio
  //           await new Promise((resolve) =>
  //             setTimeout(resolve, timeUntilDesiredTime),
  //           );
  //           console.log('started background', now);
  //         }
  //         tryPlay(now);
  //       } else {
  //         console.log('prayerTime is NOT within the next 20 minutes.');
  //       }
  //     }
  //   } catch (err) {
  //     console.log(err);
  //   }
  // });

  const [appState, setAppState] = React.useState(AppState.currentState);

  React.useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      setAppState(nextAppState);
    };

    AppState.addEventListener('change', handleAppStateChange);
  }, []);

  useEffect(() => {
    // Define the background task function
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
          // If the desired time is in the future, wait until then to play the audio
          await new Promise((resolve) =>
            setTimeout(resolve, timeUntilDesiredTime),
          );
        }
        setIsPlaying(true);
        setStart(true);
      }

      // Call the background task function to start it
    };
    backgroundTask();

    // Run the background task periodically using setInterval
    const intervalId = setInterval(backgroundTask, 60 * 60 * 1000); // Run every hour

    // Clean up function to stop the background task when component unmounts
    return () => clearInterval(intervalId);
  }, [prayerTime]);

  // const checkBackgroundTaskIfRunning = async () => {
  //   try {
  //     // Get the list of registered tasks
  //     const registeredTasks = await TaskManager.getRegisteredTasksAsync();

  //     // Check if the specific background fetch task is registered
  //     const isTaskRegistered = registeredTasks.some(
  //       (task) => task.taskName === BACKGROUND_FETCH_TASK,
  //     );
  //     console.log(isTaskRegistered, '0000000000000000000000000');
  //     if (isTaskRegistered) setIsPlaying(true);
  //   } catch (error) {
  //     console.error('Error stopping background task', error);
  //   }
  // };

  useEffect(() => {
    if (appState === 'active') {
      fetchData();
    } else {
      // startBackgroundFetch();
      setTried(true);
    }
    console.log('changed status', appState);
  }, [appState]);

  // const startBackgroundFetch = async () => {
  //   try {
  //     if (TaskManager.isTaskDefined(BACKGROUND_FETCH_TASK)) {
  //       await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
  //         minimumInterval: 5, // Minimum interval in minutes
  //         stopOnTerminate: true, // Continue running the task even if the app is terminated
  //         startOnBoot: false, // Start the task when the device boots up
  //       });

  //       // Set the status bar to display when background fetch is active
  //       await BackgroundFetch.setMinimumIntervalAsync(5);
  //     } else console.log('task background already defined');
  //   } catch {
  //     console.log('wwwwwwwwwwwwwwwwwwwwwwwwww');
  //   }
  //   // Register the background fetch task
  //   // Set minimum interval in minutes
  // };

  // useEffect(() => {
  //   if (prayerTime) {
  //     // startBackgroundFetch();

  //     // Cleanup function
  //     return () => {
  //       // Unregister the background fetch task when the component unmounts
  //       if (TaskManager.isTaskDefined(BACKGROUND_FETCH_TASK)) {
  //         BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
  //       }
  //     };
  //   }
  //   console.log(prayerTime);
  // }, [prayerTime]);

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
      <View style={styles.videoContainer}>
        <VideoPlayer></VideoPlayer>
      </View>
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
