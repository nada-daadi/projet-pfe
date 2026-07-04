import React, {useEffect, useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import {useIsFocused} from '@react-navigation/native';
import {FontAwesome} from '@expo/vector-icons';
import {useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';

const VideoPlayer = () => {
  const videos = [
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Orange-2.mp4',
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/03/BH-Bank.mp4',
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/03/Danup-Tunisie.mp4',
    },
  ];

  const [currentVideoIndex, setCurrentVideoIndex] = useState(-1);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoVisible, setVideoVisible] = useState(true);
  const [readyToPlay, setReadyToPlay] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false); // State to track close button visibility
  const [loadedNumber, setLoadedNumber] = useState(0);

  const isFocused = useIsFocused();
  const video = React.useRef(null);

  const loadVideo = async (videoIndex) => {
    try {
      if (video.current !== null) {
        video.current.unloadAsync();
        await video.current.loadAsync(videos[videoIndex]);
        setVideoLoaded(true);
        setLoadedNumber(loadedNumber + 1);
        console.log('loaded');
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const playVideo = async () => {
      try {
        if (videoLoaded) {
          setVideoVisible(true);
          await video.current.playAsync();
          const timer = setTimeout(() => {
            setShowCloseButton(true);
          }, 3000); // Adjust the time as needed (5000 milliseconds = 5 seconds)

          // Cleanup function to clear the timer
          return () => clearTimeout(timer);
        } else {
          const timer = setTimeout(() => {
            loadVideo(currentVideoIndex);
          }, 30000);
          return () => clearTimeout(timer);
        }
      } catch (error) {
        console.log('Error: ', error);
      }
    };
    try {
      if (currentVideoIndex !== -1) playVideo();
    } catch (err) {
      console.log(err);
    }
  }, [videoLoaded, currentVideoIndex]);

  const loadedNumbers = async () => {
    const isMoreThanFourHours = (storedDateTime) => {
      const currentTime = moment(new Date());
      const storedMoment = moment(storedDateTime, 'YYYY-MM-DD HH:mm:ss');
      const duration = moment.duration(currentTime.diff(storedMoment));
      const hours = duration.asHours();

      return hours > 4;
    };

    const rawData = await AsyncStorage.getItem('loadedNumbers');
    const storedData = rawData ? JSON.parse(rawData) : undefined;

    if (storedData) {
      if (
        storedData.currentVideoIndex === videos.length - 1 &&
        isMoreThanFourHours(storedData.dateTime)
      ) {
        setCurrentVideoIndex(0);
      }
      if (storedData.currentVideoIndex !== videos.length - 1)
        setCurrentVideoIndex(storedData.currentVideoIndex);
    } else {
      const dataToStore = {
        dateTime: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
        currentVideoIndex: 0,
      };
      await AsyncStorage.setItem('loadedNumbers', JSON.stringify(dataToStore))
        .then(() => {
          console.log('Loaded Numbers Data saved successfully');
        })
        .catch((error) => {
          console.error('Error saving data:', error);
        });
      setCurrentVideoIndex(0);
    }
  };

  useEffect(() => {
    loadedNumbers();
  }, []);

  const simulateVideoEnd = async () => {
    // Get the current status of the video
    // Update the status to simulate the end of the video
    setVideoVisible(false);
    setShowCloseButton(false);
    setReadyToPlay(false);

    setTimeout(() => {
      // Play the next video after 20 seconds
      playNextVideo();
    }, 20000);
    await video.current.setIsMutedAsync(true);
  };
  const playbackStatusUpdate = async (playbackStatus) => {
    if (playbackStatus.didJustFinish) {
      // Video finished playing
      setVideoVisible(false);
      setShowCloseButton(false);

      setTimeout(() => {
        // Play the next video after 20 seconds
        playNextVideo();
      }, 20000); // 20 seconds delay
    }
  };
  const dimensions = useSelector((state) => state.languageReducer.dimension);

  const playNextVideo = async () => {
    setCurrentVideoIndex((prevIndex) => {
      const newIndex =
        prevIndex < videos.length - 1 ? prevIndex + 1 : prevIndex;

      if (newIndex !== prevIndex) {
        setVideoLoaded(false);
      } else {
        setVideoVisible(false);
      }

      return newIndex;
    });

    // Store data after state update
    const newIndex =
      currentVideoIndex < videos.length - 1
        ? currentVideoIndex + 1
        : currentVideoIndex;
    const dataToStore = {
      dateTime: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      currentVideoIndex: newIndex,
    };

    try {
      await AsyncStorage.setItem('loadedNumbers', JSON.stringify(dataToStore));
      console.log('Loaded Numbers Data saved successfully');
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleReadyForDisplay = async () => {
    setReadyToPlay(true);
  };

  return (
    <View
      style={
        currentVideoIndex === 2
          ? [styles.reelContainer]
          : [styles.normalVideoContainer]
      }>
      <View style={styles.videoContainer}>
        {videoVisible === true ? (
          <>
            <Video
              ref={video}
              style={
                readyToPlay
                  ? currentVideoIndex === 2
                    ? [
                        styles.video,
                        styles.reel,
                        {
                          right: !dimensions.rotated ? '-46%' : '-72%',
                          opacity: videoLoaded ? 1 : 0,
                        },
                      ]
                    : [
                        styles.video,
                        styles.normalVideo,
                        {
                          right: !dimensions.rotated ? '-3%' : '-46%',
                          opacity: videoLoaded ? 1 : 0,
                        },
                      ]
                  : [styles.initializeVideo, {opacity: videoLoaded ? 1 : 0}] // or any other default style you want to apply when not ready to play
              }
              useNativeControls={false} // Disable native controls
              resizeMode={ResizeMode.CONTAIN}
              isLooping={false}
              shouldPlay={isFocused && videoLoaded}
              onPlaybackStatusUpdate={playbackStatusUpdate}
              onReadyForDisplay={handleReadyForDisplay}
              // Play only when the video is loaded
            />
            <TouchableOpacity
              onPress={simulateVideoEnd}
              style={styles.closeButton}>
              {/* Your close icon or text */}
              {showCloseButton && (
                <FontAwesome name="times-circle-o" color={'white'} size={18} />
              )}
            </TouchableOpacity>
          </>
        ) : (
          <Video ref={video} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  videoContainer: {
    position: 'absolute',
    top: 0,
    height: 0,
    right: 0,
    backgroundColor: 'black',
    width: '80%', // Adjust as needed
    aspectRatio: 16 / 9, // Assuming a widescreen aspect ratio
    zIndex: 1,
  },
  reel: {
    flex: 1,
    height: 300,
  },
  reelContainer: {
    height: 320,
  },
  normalVideoContainer: {
    height: 200,
  },
  normalVideo: {right: '-50%', height: 180},
  initializeVideo: {right: '-50%', height: 10},
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  closeButton: {
    position: 'absolute',
    top: 10, // Adjust as needed for top position
    right: '1%', // Adjust as needed for right position
    zIndex: 1, // Ensure the button is above the video player
  },
});

export default VideoPlayer;
