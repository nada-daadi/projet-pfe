import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {Block, Image} from '../components';
import {useTheme} from '../hooks';

const CarouselScreen = ({object}) => {
  const {sizes} = useTheme();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Memoize the images to prevent unnecessary re-renders
  const images = useMemo(
    () => [
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/orange.png',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Sanabel-Carthage.jpg',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/06/TT.jpg',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/05/Sicam.jpg',
      'https://www.radiooxygene.tn/wp-content/uploads/2024/12/470156167_988311143324683_480346804153768498_n-1.jpg',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Ooredoo.png',
      // 'https://www.radiooxygene.tn/wp-content/uploads/2025/05/Advans.png',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/07/Delice.jpg',
      'https://www.radiooxygene.tn/wp-content/uploads/2024/07/449493229_496014816117605_4074841590383073351_n-1.png',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/07/Danao.png',
      'https://www.radiooxygene.tn/wp-content/uploads/2025/05/Attijari.png',
    ],
    [],
  ); // Static images, memoized to prevent re-renders

  const translateX = useSharedValue(0);
  const {performance, dimension} = object;

  // Memoize the image transition logic to avoid recreating it every render
  const startImageTransition = useCallback(() => {
    translateX.value = withTiming(-activeImageIndex * dimension.width, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [activeImageIndex, dimension.width, translateX]);

  // Use useEffect to start the image transition whenever the index changes
  useEffect(() => {
    startImageTransition();
  }, [activeImageIndex, startImageTransition]);

  // Prevent excessive re-renders by using debouncing for setInterval
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveImageIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1,
      );
    }, 4000); // Change the image every 4 seconds

    return () => clearInterval(timer); // Clean up the interval
  }, [images.length]);

  // Optimized animated style for carousel sliding
  const slideStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  return (
    <Block card white padding={0} marginTop={sizes.sm}>
      <Animated.View
        style={[
          {flex: 1, flexDirection: 'row', width: dimension.width},
          slideStyle,
        ]}>
        {images.map((image, index) => {
          // Use the memoized modifyUrl function

          return (
            <View key={index} style={{width: dimension.width}}>
              <Image
                source={{uri: image}}
                resizeMode="stretch"
                style={{
                  width: dimension.width - 40,
                  height: dimension.rotated ? 240 : 200,
                }}
              />
            </View>
          );
        })}
      </Animated.View>
    </Block>
  );
};

export default CarouselScreen;
