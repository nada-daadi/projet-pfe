import React, {useRef, useState} from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {CommonActions, useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {Block, Button, Image, Text} from '../components';
import {useTheme, useData} from '../hooks';
import {BRAND_COLORS, BRAND_GRADIENTS, BRAND_RADIUS} from '../constants/brandDesign';
import {ONBOARDING_COMPLETED_KEY} from '../constants/storage';

const {width, height} = Dimensions.get('window');
const SIDE_PADDING = 24;
const WAVE_BARS = [10, 18, 26, 16, 22, 32, 14, 28, 18, 24, 12, 30, 20, 15];

const slides = [
  {
    key: '1',
    title: 'Live Radio, Anytime',
    description:
      'Tune in to Oxygen FM with a fast, polished listening experience wherever you are.',
    eyebrow: 'Live streaming',
    icon: 'broadcast-tower',
  },
  {
    key: '2',
    title: 'Feel the Vibe',
    description:
      'Follow music, shows, and exclusive radio moments in a space built for daily listening.',
    eyebrow: 'Music discovery',
    icon: 'music',
  },
  {
    key: '3',
    title: 'Stay Connected',
    description:
      'Get closer to your favorite shows, updates, and community moments from Oxygen FM.',
    eyebrow: 'Community',
    icon: 'comments',
  },
];

const Onboarding = () => {
  const flatRef = useRef<FlatList<any>>(null);
  const [index, setIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const {assets, colors} = useTheme();
  const {isDark} = useData();
  const insets = useSafeAreaInsets();

  const completeOnboarding = async (routeName: 'Main' | 'Signup') => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    } catch (e) {
      // Navigation should not block if storage is temporarily unavailable.
    }

    (navigation as any).dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: routeName}],
      }),
    );
  };

  const onNext = async () => {
    if (index < slides.length - 1) {
      flatRef.current?.scrollToIndex({index: index + 1});
      return;
    }

    await completeOnboarding('Signup');
  };

  const skip = async () => {
    await completeOnboarding('Main');
  };

  const renderItem = ({item, index: slideIndex}: any) => {
    const inputRange = [
      (slideIndex - 1) * width,
      slideIndex * width,
      (slideIndex + 1) * width,
    ];
    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.92, 1, 0.92],
      extrapolate: 'clamp',
    });
    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.55, 1, 0.55],
      extrapolate: 'clamp',
    });
    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [18, 0, 18],
      extrapolate: 'clamp',
    });

    return (
      <View style={styles.slide}>
        <Animated.View
          style={[
            styles.slideCard,
            {
              backgroundColor: isDark ? '#1C2333' : '#FFFFFF',
              borderColor: isDark ? '#2D3748' : '#E5E7EB',
              opacity,
              transform: [{scale}, {translateY}],
            },
          ]}>
          <LinearGradient
            colors={isDark ? ['rgba(28,35,51,1)', 'rgba(35,43,62,1)'] : BRAND_GRADIENTS.subtle}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.visualStage}>
            <View style={styles.ripple} />
            <View style={[styles.logoCard, {backgroundColor: isDark ? '#2D3748' : '#F3F4F6', borderColor: isDark ? '#4A5568' : '#E5E7EB'}]}>
              <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
            </View>
            <View style={styles.iconBadge}>
              <FontAwesome5 name={item.icon as any} color={BRAND_COLORS.white} size={22} />
            </View>
          </View>

          <View style={styles.waveRow}>
            {WAVE_BARS.map((bar, barIndex) => (
              <View
                key={`${item.key}-${barIndex}`}
                style={[
                  styles.waveBar,
                  {
                    height: bar,
                    backgroundColor:
                      barIndex % 5 === 0 ? BRAND_COLORS.red : BRAND_COLORS.white,
                  },
                ]}
              />
            ))}
          </View>

          <Text style={[styles.eyebrow, isDark && {color: '#60A5FA'}]}>{item.eyebrow}</Text>
          <Text center style={[styles.slideTitle, isDark && {color: '#F9FAFB'}]}>
            {item.title}
          </Text>
          <Text center style={[styles.slideDescription, isDark && {color: '#9CA3AF'}]}>
            {item.description}
          </Text>
        </Animated.View>
      </View>
    );
  };

  const onViewableItemsChanged = useRef(({viewableItems}: any) => {
    if (viewableItems?.length) {
      setIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <Block safe style={[styles.root, isDark && {backgroundColor: '#0D1117'}, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={isDark ? ['#0D1117', '#111827', '#1F2937'] : ['#F8F9FB', '#F5F7FA', '#F0F3F8']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.brandLockup}>
          <Image source={assets.logo} style={styles.brandLogo} resizeMode="contain" />
          <View>
            <Text style={[styles.brandTitle, isDark && {color: '#FFFFFF'}]}>RADIO OXYGENE</Text>
            <Text style={[styles.brandSubtitle, isDark && {color: '#9CA3AF'}]}>FM Tunisie</Text>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.75}
          onPress={skip}
          style={[
            styles.skipButton,
            isDark && {backgroundColor: '#1F2937', borderColor: '#374151'}
          ]}>
          <Text style={[styles.skipText, isDark && {color: '#FFFFFF'}]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <Animated.FlatList
        ref={flatRef}
        data={slides}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {x: scrollX}}}],
          {useNativeDriver: false},
        )}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{itemVisiblePercentThreshold: 60}}
      />

      <View style={styles.footer}>
        <View style={styles.indicators}>
          {slides.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.35, 1, 0.35],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={`dot-${i}`}
                style={[
                  styles.dot, 
                  {width: dotWidth, opacity: dotOpacity},
                  isDark && {backgroundColor: '#60A5FA'}
                ]}
              />
            );
          })}
        </View>

        <Button
          row
          gradient={BRAND_GRADIENTS.primary}
          onPress={onNext}
          style={styles.primaryButton}>
          <Text bold white style={styles.primaryButtonText}>
            {index < slides.length - 1 ? 'Next' : 'Get Started'}
          </Text>
          <FontAwesome
            name={index < slides.length - 1 ? 'arrow-right' : 'check'}
            color={BRAND_COLORS.white}
            size={16}
            style={styles.buttonIcon}
          />
        </Button>
      </View>
    </Block>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    minHeight: 76,
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 1,
  },
  brandLogo: {
    width: 42,
    height: 42,
  },
  brandTitle: {
    color: '#1A1F36',
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 1.2,
  },
  brandSubtitle: {
    color: '#6B7280',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
  skipButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  skipText: {
    color: '#1A1F36',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
  },
  slide: {
    width,
    paddingHorizontal: SIDE_PADDING,
    justifyContent: 'center',
  },
  slideCard: {
    minHeight: Math.min(height * 0.58, 520),
    borderRadius: BRAND_RADIUS.xl,
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  visualStage: {
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  ripple: {
    position: 'absolute',
    width: 198,
    height: 198,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  logoCard: {
    width: 138,
    height: 138,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: 104,
    height: 104,
  },
  iconBadge: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF1C1C',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#EF1C1C',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  waveRow: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 18,
  },
  waveBar: {
    width: 4,
    borderRadius: 4,
    opacity: 0.9,
  },
  eyebrow: {
    color: '#3B82F6',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  slideTitle: {
    color: '#1A1F36',
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 30,
    lineHeight: 36,
    marginBottom: 12,
  },
  slideDescription: {
    color: '#6B7280',
    fontFamily: 'OpenSans-Regular',
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 310,
  },
  footer: {
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: 26,
    paddingTop: 10,
  },
  indicators: {
    height: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
  },
  primaryButton: {
    height: 56,
    borderRadius: BRAND_RADIUS.md,
    shadowColor: '#EF1C1C',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryButtonText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    lineHeight: 20,
  },
  buttonIcon: {
    marginLeft: 10,
  },
});
