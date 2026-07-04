import React from 'react';
import {View, StyleSheet, Alert} from 'react-native';
import {CoverFlowCarousel, ArcEnCielCard} from '../components';
import {IArcEnCielCardProps} from '../components/ArcEnCielCard';

/**
 * Example usage of the CoverFlowCarousel component
 * 
 * This demonstrates the Cover Flow effect with:
 * - Center card: 200px x 280px (fully visible)
 * - Side cards: 240px height with vertical offset
 * - Smooth animations and transitions
 * - Infinite loop scrolling
 * - Auto-play functionality
 */

// Sample data for the carousel
const sampleStories: IArcEnCielCardProps[] = [
  {
    title: 'Summer Vibes',
    description: 'Explore the hottest summer trends',
    image: 'https://picsum.photos/400/600?random=1',
    gradient: ['#FF6B6B', '#FF8E53'],
  },
  {
    title: 'Tech Innovation',
    description: 'Discover cutting-edge technology',
    image: 'https://picsum.photos/400/600?random=2',
    gradient: ['#4E54C8', '#8F94FB'],
  },
  {
    title: 'Wellness Journey',
    description: 'Your path to better health',
    image: 'https://picsum.photos/400/600?random=3',
    gradient: ['#24C6DC', '#514A9D'],
  },
  {
    title: 'Culinary Delights',
    description: 'Taste the world of flavors',
    image: 'https://picsum.photos/400/600?random=4',
    gradient: ['#FA8BFF', '#2BD2FF'],
  },
  {
    title: 'Adventure Awaits',
    description: 'Explore breathtaking destinations',
    image: 'https://picsum.photos/400/600?random=5',
    gradient: ['#F857A6', '#FF5858'],
  },
  {
    title: 'Art & Design',
    description: 'Inspiration for creative minds',
    image: 'https://picsum.photos/400/600?random=6',
    gradient: ['#FFD26F', '#3677FF'],
  },
];

const CoverFlowCarouselExample = () => {
  
  const handleCardPress = (item: IArcEnCielCardProps, index: number) => {
    Alert.alert(
      'Card Pressed',
      You pressed: \nIndex: ,
    );
    console.log('Card pressed:', item, 'at index:', index);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* You can add a header here */}
      </View>

      {/* Cover Flow Carousel */}
      <CoverFlowCarousel
        data={sampleStories}
        autoPlayInterval={3000} // Auto-advance every 3 seconds (set to 0 to disable)
        onCardPress={handleCardPress}
      />

      <View style={styles.footer}>
        {/* You can add additional content here */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default CoverFlowCarouselExample;

/**
 * CUSTOMIZATION OPTIONS:
 * 
 * 1. Card Content:
 *    - title: Main heading text
 *    - description: Subtitle text
 *    - image: URL to card image
 *    - backgroundColor: Solid background color
 *    - gradient: Array of gradient colors
 * 
 * 2. Carousel Behavior:
 *    - autoPlayInterval: Time between auto-advances (milliseconds, 0 to disable)
 *    - onCardPress: Callback when a card is tapped
 *    - data: Array of card data (IArcEnCielCardProps[])
 * 
 * 3. Card Dimensions (configured in CoverFlowCarousel.tsx):
 *    - CENTER_CARD_WIDTH: 200px
 *    - CENTER_CARD_HEIGHT: 280px
 *    - SIDE_CARD_HEIGHT: 240px
 *    - VERTICAL_OFFSET: 20px (side cards are lower)
 * 
 * 4. Animation Features:
 *    - Smooth scale transitions
 *    - Vertical offset for depth effect
 *    - Opacity fade for side cards
 *    - Infinite loop scrolling
 *    - Snap-to-card behavior
 * 
 * USAGE IN YOUR SCREENS:
 * 
 * import CoverFlowCarouselExample from '../components/CoverFlowCarouselExample';
 * 
 * // Or use the components directly:
 * import {CoverFlowCarousel} from '../components';
 * 
 * <CoverFlowCarousel
 *   data={myStories}
 *   autoPlayInterval={4000}
 *   onCardPress={(item, index) => {
 *     // Handle card press
 *     navigation.navigate('StoryDetail', {story: item});
 *   }}
 * />
 */
