import React, {useEffect, useRef} from 'react';
import {Animated} from 'react-native';

const FadeOut = (props) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200, // Fade in duration
      useNativeDriver: true,
    }).start(() => {
      // Fade out after fade in complete
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500, // Fade out duration
        useNativeDriver: true,
        delay: 0, // Delay before starting fade out
      }).start();
    });
  }, [fadeAnim]);

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
      }}>
      {props.children}
    </Animated.View>
  );
};

export default FadeOut;
