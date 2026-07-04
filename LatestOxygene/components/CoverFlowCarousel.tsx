import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  FlatList,
  ViewToken,
  ListRenderItemInfo,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import ArcEnCielCard, {IArcEnCielCardProps} from './ArcEnCielCard';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

// Card dimensions
const CENTER_CARD_WIDTH = 200;
const CENTER_CARD_HEIGHT = 280;
const SIDE_CARD_HEIGHT = 240;
const SIDE_CARD_PEEK = 80;

// Calculate side card width maintaining aspect ratio
const CARD_ASPECT_RATIO = CENTER_CARD_WIDTH / CENTER_CARD_HEIGHT;
const SIDE_CARD_WIDTH = SIDE_CARD_HEIGHT * CARD_ASPECT_RATIO;

// Spacing between cards
const CARD_SPACING = 12;

// Calculate item width (center card + spacing)
const ITEM_WIDTH = CENTER_CARD_WIDTH + CARD_SPACING * 2;

// Vertical offset for side cards
const VERTICAL_OFFSET = 20;

export interface ICoverFlowCarouselProps {
  /** Array of card data */
  data: IArcEnCielCardProps[];
  /** Auto play interval in milliseconds (0 to disable) */
  autoPlayInterval?: number;
  /** On card press handler */
  onCardPress?: (item: IArcEnCielCardProps, index: number) => void;
}

interface IAnimatedCardProps {
  item: IArcEnCielCardProps;
  index: number;
  scrollX: Animated.SharedValue<number>;
  onPress?: () => void;
}

const AnimatedCard: React.FC<IAnimatedCardProps> = ({
  item,
  index,
  scrollX,
  onPress,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Calculate the input range for this card
    const inputRange = [
      (index - 1) * ITEM_WIDTH,
      index * ITEM_WIDTH,
      (index + 1) * ITEM_WIDTH,
    ];

    // Animate scale
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [
        SIDE_CARD_HEIGHT / CENTER_CARD_HEIGHT, // Previous card (smaller)
        1, // Current card (full size)
        SIDE_CARD_HEIGHT / CENTER_CARD_HEIGHT, // Next card (smaller)
      ],
      Extrapolate.CLAMP,
    );

    // Animate vertical translation (Y offset)
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [
        VERTICAL_OFFSET, // Previous card (lower)
        0, // Current card (centered)
        VERTICAL_OFFSET, // Next card (lower)
      ],
      Extrapolate.CLAMP,
    );

    // Animate opacity for fade effect
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.6, 1, 0.6], // Side cards are slightly transparent
      Extrapolate.CLAMP,
    );

    return {
      transform: [{scale}, {translateY}],
      opacity,
    };
  });

  return (
    <View style={styles.cardContainer}>
      <Animated.View style={[styles.animatedCard, animatedStyle]}>
        <ArcEnCielCard
          {...item}
          width={CENTER_CARD_WIDTH}
          height={CENTER_CARD_HEIGHT}
          onPress={onPress}
        />
      </Animated.View>
    </View>
  );
};

const CoverFlowCarousel: React.FC<ICoverFlowCarouselProps> = ({
  data,
  autoPlayInterval = 3000,
  onCardPress,
}) => {
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Momentum detection
  const lastOffsetRef = useRef(0);
  const velocityRef = useRef(0);
  const isScrollingRef = useRef(false);

  // Momentum detection thresholds
  const FAST_SCROLL_THRESHOLD = 8; // pixels per ms - velocity threshold for fast scrolling
  const SNAP_THRESHOLD = ITEM_WIDTH * 0.35; // Snap if within 35% of card width

  // Create infinite loop data (triple the data)
  const infiniteData = [...data, ...data, ...data];
  const startIndex = data.length; // Start at the second set

  useEffect(() => {
    // Scroll to the middle set on mount
    if (flatListRef.current && data.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: startIndex,
          animated: false,
        });
      }, 100);
    }
  }, []);

  // Auto play functionality
  useEffect(() => {
    if (autoPlayInterval > 0 && data.length > 1) {
      autoPlayTimerRef.current = setInterval(() => {
        if (flatListRef.current) {
          const nextIndex = currentIndex + 1;
          flatListRef.current.scrollToIndex({
            index: nextIndex,
            animated: true,
          });
        }
      }, autoPlayInterval);

      return () => {
        if (autoPlayTimerRef.current) {
          clearInterval(autoPlayTimerRef.current);
        }
      };
    }
  }, [currentIndex, autoPlayInterval, data.length]);

  const onViewableItemsChanged = useRef(
    ({viewableItems}: {viewableItems: ViewToken[]}) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        const newIndex = viewableItems[0].index;
        setCurrentIndex(newIndex);

        // Handle infinite loop - reset to middle set when reaching edges
        if (newIndex >= data.length * 2) {
          // Reached end of third set, jump to second set
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({
              index: newIndex - data.length,
              animated: false,
            });
          }, 300);
        } else if (newIndex < data.length) {
          // Reached start of first set, jump to second set
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({
              index: newIndex + data.length,
              animated: false,
            });
          }, 300);
        }
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  // Calculate nearest card index based on scroll position
  const calculateNearestIndex = (offset: number): number => {
    const cardCenter = SCREEN_WIDTH / 2;
    const paddingLeft = (SCREEN_WIDTH - CENTER_CARD_WIDTH) / 2;
    const adjustedOffset = offset + cardCenter - paddingLeft;
    return Math.round(adjustedOffset / ITEM_WIDTH);
  };

  // Handle momentum scroll begin - tracks when user starts intentional scrolling
  const handleMomentumScrollBegin = () => {
    isScrollingRef.current = true;
    lastOffsetRef.current = scrollX.value;
  };

  // Handle momentum scroll end - snaps to nearest card if momentum has naturally stopped
  const handleMomentumScrollEnd = (event: any) => {
    isScrollingRef.current = false;
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const velocity = event.nativeEvent.velocity?.x || 0;

    // Calculate velocity in pixels per millisecond
    const currentVelocity = Math.abs(velocity);
    
    // Only snap if momentum has naturally stopped (low velocity)
    // or user released at a near-card position
    if (currentVelocity < FAST_SCROLL_THRESHOLD) {
      // Momentum has naturally stopped, snap to nearest card
      const nearestIndex = calculateNearestIndex(contentOffsetX);
      
      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({
          index: nearestIndex,
          animated: true,
          viewPosition: 0.5,
        });
      }
    }
    // If scrolling fast, don't force snap - let momentum continue naturally
    // The card will settle on its own when velocity drops
  };

  // Handle scroll event with momentum tracking
  const onScroll = Animated.useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
      
      // Update velocity calculation
      const offset = event.contentOffset.x;
      const delta = offset - lastOffsetRef.current;
      const deltaTime = 16; // ~16ms per frame at 60fps
      velocityRef.current = delta / deltaTime;
      lastOffsetRef.current = offset;
    },
  });

  const renderItem = ({item, index}: ListRenderItemInfo<IArcEnCielCardProps>) => {
    return (
      <AnimatedCard
        item={item}
        index={index}
        scrollX={scrollX}
        onPress={() => onCardPress?.(item, index % data.length)}
      />
    );
  };

  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_WIDTH,
    offset: ITEM_WIDTH * index,
    index,
  });

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={infiniteData}
        renderItem={renderItem}
        keyExtractor={(item, index) => card-}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        bounces={true}
        bouncesZoom={true}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.contentContainer}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={getItemLayout}
        initialScrollIndex={startIndex}
        removeClippedSubviews={false}
        onMomentumScrollBegin={handleMomentumScrollBegin}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollsToTop={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: CENTER_CARD_HEIGHT + VERTICAL_OFFSET * 2 + 40,
    justifyContent: 'center',
  },
  contentContainer: {
    paddingHorizontal: (SCREEN_WIDTH - CENTER_CARD_WIDTH) / 2,
    alignItems: 'center',
  },
  cardContainer: {
    width: ITEM_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  animatedCard: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CoverFlowCarousel;
