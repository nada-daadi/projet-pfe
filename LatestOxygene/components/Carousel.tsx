import React, {useState, useRef, useEffect} from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {Block, Image} from '../components';
import {useTheme} from '../hooks';

const windowWidth = Dimensions.get('window').width;

const Carousel = ({images}) => {
  const {sizes} = useTheme();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const swiperRef = useRef(null);
  const translateX = useSharedValue(0);

  useEffect(() => {
    startImageTransition();
  }, [activeImageIndex]);

  const startImageTransition = () => {
    translateX.value = withTiming(-activeImageIndex * windowWidth, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  };

  const changeIndex = (index: number) => {
    setActiveImageIndex(index);
    if (swiperRef.current) {
      swiperRef.current.scrollTo(index, true);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const newIndex =
        activeImageIndex === images.length - 1 ? 0 : activeImageIndex + 1;
      changeIndex(newIndex);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeImageIndex]);

  const slideStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateX: translateX.value}],
    };
  });

  return (
    <Block card white padding={0} marginTop={sizes.sm}>
      <Block>
        <Animated.View style={[styles.carousel, slideStyle]}>
          {images.map((image, index) => (
            <View key={index} style={styles.slide}>
              <Image
                resizeMode="stretch"
                source={{uri: image.source}}
                style={styles.image}
              />
            </View>
          ))}
        </Animated.View>

        <View style={styles.container}></View>
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carousel: {
    flex: 1,
    flexDirection: 'row',
    width: windowWidth,
  },
  slide: {
    width: windowWidth,
  },
  image: {
    width: '95.5%',
    height: 200,
  },
});

export default Carousel;
