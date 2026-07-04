import React, {useState, useEffect} from 'react';
import {ActivityIndicator, Animated, Easing} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useTranslation} from '../hooks';
import Text from './Text';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {useDispatch, useSelector} from 'react-redux';
import * as liveActions from '../redux/actions/Language/index';

const FadeInOutIcon = () => {
  const [fadeAnim] = useState(new Animated.Value(1)); // Initial value for opacity: 1 (fully opaque)
  const [playing, setPlaying] = useState(false);
  const [waiting1, setWaiting1] = useState(false);
  const liveChecker = useSelector((state) => state.languageReducer);
  const dispatch = useDispatch();

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  const playSound = async () => {
    if (playing === false) {
      await dispatch(liveActions.live(true));
    }
  };

  const stopSound = async () => {
    if (playing === true) {
      await dispatch(liveActions.live(false));
    }
  };

  const {t} = useTranslation();

  useEffect(() => {
    if (playing !== liveChecker.live) setPlaying(liveChecker.live);
    if (waiting1 !== liveChecker.liveLoading)
      setWaiting1(liveChecker.liveLoading);
  }, [liveChecker]);

  useEffect(() => {
    // Function to animate the opacity
    const animateOpacity = () => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1, // Fades in to fully opaque
          duration: 1000, // Animation duration in milliseconds
          easing: Easing.linear, // Easing function for smooth transition
          useNativeDriver: true, // To use native driver for performance
        }),
        Animated.timing(fadeAnim, {
          toValue: 0, // Fades out to fully transparent
          duration: 1000, // Animation duration in milliseconds
          easing: Easing.linear, // Easing function for smooth transition
          useNativeDriver: true, // To use native driver for performance
        }),
      ]).start(); // Start the animation sequence
    };

    // Call the animation function
    animateOpacity();

    // Repeat the animation every 2000 milliseconds (2 seconds)
    const intervalId = setInterval(animateOpacity, 2000);

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [fadeAnim]); // Dependency array to run the effect only when fadeAnim changes

  return (
    <TouchableOpacity onPress={playing === true ? stopSound : playSound}>
      {waiting1 === false ? (
        playing === true ? (
          <>
            <Text h5>
              {t('screens.components') + ' '}
              <Animated.View style={{opacity: fadeAnim}}>
                <FontAwesome name="circle" size={14} color="red" />
              </Animated.View>
            </Text>
          </>
        ) : (
          <Text h5>
            {t('screens.components') + ' '}
            <FontAwesome name="circle" size={14} color="red" />
          </Text>
        )
      ) : (
        <Text h5>
          {t('screens.components') + ' '}
          <ActivityIndicator color="#00FFFF" />
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default FadeInOutIcon;
