import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  TouchableOpacity,
  ImageBackground,
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Block, Text} from '.';
import {useData, useTheme} from '../hooks';
import {useNavigation} from '@react-navigation/native';

const CARD_GAP = 12;
const LOOP_SETS = 7;

const PubHolder = ({
  object,
  onAdLoaded,
  onAdFailedToLoad,
}: {
  object: any;
  onAdLoaded?: () => void;
  onAdFailedToLoad?: () => void;
}) => {
  const {colors} = useTheme();
  const navigation = useNavigation();
  const {announcers} = useData();
  const {dimension} = object;

  const [products, setProducts] = useState<any[]>([]);
  const scrollViewRef = useRef<any>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const lastOffsetXRef = useRef(0);

  const screenWidth = dimension?.width || 360;
  const cardWidth = Math.max(Math.min(screenWidth - 96, 420), 278);
  const cardHeight = screenWidth > 520 ? 240 : 210;
  const snapInterval = cardWidth + CARD_GAP;

  const baseProducts = useMemo(() => {
    if (!announcers || announcers.length === 0) return [];

    const randomIndexes: number[] = [];
    const maxCount = Math.min(5, Math.max(announcers.length - 1, 0));

    while (randomIndexes.length < maxCount) {
      const randomIndex = Math.floor(Math.random() * (announcers.length - 1)) + 1;
      if (!randomIndexes.includes(randomIndex)) {
        randomIndexes.push(randomIndex);
      }
    }

    return [
      announcers[0],
      ...randomIndexes.map((index) => announcers[index]).filter(Boolean),
    ].filter(Boolean);
  }, [announcers]);

  const baseCount = baseProducts.length;

  useEffect(() => {
    if (baseCount === 0) {
      setProducts([]);
      onAdFailedToLoad?.();
      return;
    }

    const loopedProducts = Array.from({length: LOOP_SETS}, () => baseProducts).flat();
    setProducts(loopedProducts);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!scrollViewRef.current) return;
        const middleSet = Math.floor(LOOP_SETS / 2);
        const initialIndex = middleSet * baseCount;
        const initialOffset = initialIndex * snapInterval;

        scrollViewRef.current.scrollTo({x: initialOffset, animated: false});
        lastOffsetXRef.current = initialOffset;
        
        onAdLoaded?.();
      });
    });
  }, [baseCount, baseProducts, snapInterval, onAdLoaded, onAdFailedToLoad]);

  const normalizeToMiddle = (offsetX: number) => {
    if (!scrollViewRef.current || baseCount === 0) return;

    const currentIndex = Math.round(offsetX / snapInterval);
    const minSafeIndex = baseCount;
    const maxSafeIndex = baseCount * (LOOP_SETS - 2);

    if (currentIndex >= minSafeIndex && currentIndex <= maxSafeIndex) {
      return;
    }

    const middleSet = Math.floor(LOOP_SETS / 2);
    const middleBaseIndex = middleSet * baseCount;
    const normalizedWithinSet = ((currentIndex % baseCount) + baseCount) % baseCount;
    const targetIndex = middleBaseIndex + normalizedWithinSet;
    const targetOffset = targetIndex * snapInterval;

    scrollViewRef.current.scrollTo({x: targetOffset, animated: false});
    lastOffsetXRef.current = targetOffset;
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    lastOffsetXRef.current = offsetX;
    normalizeToMiddle(offsetX);
  };

  const handleNavigate = (product: any) => {
    (navigation as any).navigate('Announcer', {
      image: product.image,
      title: product.title,
      website: product.website,
      facebook: product.facebook,
      name: product.name,
      video: product.video,
      gps: product.gps,
      phone: product.phone,
    });
  };

  return (
    <Block marginTop={2} marginBottom={2}>
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        snapToAlignment="start"
        disableIntervalMomentum={false}
        bounces
        overScrollMode="never"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {x: scrollX}}}],
          {useNativeDriver: true},
        )}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}>
        {products.map((product, index) => {
          const inputRange = [
            (index - 1) * snapInterval,
            index * snapInterval,
            (index + 1) * snapInterval,
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.93, 1, 0.93],
            extrapolate: 'clamp',
          });

          const translateY = scrollX.interpolate({
            inputRange,
            outputRange: [14, 0, 14],
            extrapolate: 'clamp',
          });

          const overlayOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.28, 0.42, 0.28],
            extrapolate: 'clamp',
          });

          const isOrange = announcers?.[0]?.id === product?.id;

          return (
            <TouchableOpacity
              key={`story-${index}`}
              activeOpacity={0.9}
              onPress={() => handleNavigate(product)}
              style={{
                width: cardWidth,
                marginRight: CARD_GAP,
              }}>
              <Animated.View
                style={{
                  height: cardHeight,
                  borderRadius: 24,
                  overflow: 'hidden',
                  transform: [{translateY}, {scale}],
                  borderWidth: isOrange ? 2 : 0,
                  borderColor: isOrange ? colors.primary : 'transparent',
                  shadowColor: '#000',
                  shadowOffset: {width: 0, height: 12},
                  shadowOpacity: 0.18,
                  shadowRadius: 18,
                  elevation: 6,
                }}>
                <ImageBackground
                  source={{uri: product?.image}}
                  resizeMode="cover"
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}>
                  <Animated.View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: '#000',
                      opacity: overlayOpacity,
                    }}
                  />
                  <LinearGradient
                    colors={[
                      'rgba(0,0,0,0)',
                      'rgba(0,0,0,0.28)',
                      'rgba(0,0,0,0.72)',
                    ]}
                    start={[0, 0]}
                    end={[0, 1]}
                    style={StyleSheet.absoluteFill}
                  />

                  {isOrange && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        backgroundColor: colors.primary,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 14,
                      }}>
                      <Text white bold size={9}>
                        FEATURED
                      </Text>
                    </View>
                  )}

                  <View
                    style={{
                      paddingHorizontal: 16,
                      paddingBottom: 16,
                      paddingRight: 18,
                    }}>
                    <Text white semibold size={11} style={{marginBottom: 6}}>
                      Radio Oxygene Partner
                    </Text>
                    <Text
                      white
                      bold
                      size={18}
                      numberOfLines={2}
                      lineHeight={24}
                      style={{marginBottom: 10}}>
                      {product?.title || product?.name}
                    </Text>

                    <View
                      style={{
                        alignSelf: 'flex-start',
                        backgroundColor: colors.primary,
                        paddingHorizontal: 16,
                        paddingVertical: 9,
                        borderRadius: 20,
                      }}>
                      <Text white bold size={10}>
                        Découvrir
                      </Text>
                    </View>
                  </View>
                </ImageBackground>
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </Animated.ScrollView>
    </Block>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 4,
  },
});

export default PubHolder;
