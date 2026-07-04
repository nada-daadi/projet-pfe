import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Platform, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

interface BackButtonProps {
  variant?: 'light' | 'dark';
}

const BackButton = ({ variant = 'light' }: BackButtonProps) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.90,
        useNativeDriver: true,
        speed: 20,
        bounciness: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();
  };

  const isDark = variant === 'dark';

  const renderContent = () => {
    if (isDark) {
      return (
        <BlurView intensity={80} tint="light" style={styles.darkContainer}>
          <ChevronLeft size={22} color="white" strokeWidth={2.5} style={styles.iconCenter} />
        </BlurView>
      );
    }

    return (
      <View style={styles.lightContainer}>
        <ChevronLeft size={22} color="#1A1F36" strokeWidth={2.5} style={styles.iconCenter} />
      </View>
    );
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          top: insets.top + 8,
          left: 16,
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}>
      <Pressable
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          }
        }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={styles.pressable}>
        {renderContent()}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    zIndex: 999,
  },
  pressable: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  darkContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  lightContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  iconCenter: {
    marginLeft: 2, // Optically center the chevron
  },
});

export default BackButton;
