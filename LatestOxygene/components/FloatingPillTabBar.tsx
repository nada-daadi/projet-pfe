import React, {useEffect, useRef} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme, useData} from '../hooks';
import {Text} from './index';
import {BlurView} from 'expo-blur';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

// Constants for the floating pill design
const PILL_MARGIN_HORIZONTAL = 20;
const PILL_MARGIN_BOTTOM = 16;
const PILL_HEIGHT = 70;
const PILL_BORDER_RADIUS = 45;
const ACTIVE_BUBBLE_PADDING = 12;

export const FloatingPillTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const {colors} = useTheme();
  const {isDark} = useData();
  
  // Animation for active tab indicator
  const animatedValues = useRef(
    state.routes.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    // Animate all tabs
    state.routes.forEach((_, index) => {
      Animated.spring(animatedValues[index], {
        toValue: state.index === index ? 1 : 0,
        useNativeDriver: true,
        damping: 20,
        mass: 1,
        stiffness: 200,
      }).start();
    });
  }, [state.index]);

  const pillBackgroundColor = isDark
    ? 'rgba(30, 30, 30, 0.95)'
    : 'rgba(255, 255, 255, 0.95)';

  const activeBubbleColor = isDark
    ? `${String(colors.primary)}33` // 20% opacity
    : `${String(colors.primary)}22`; // 13% opacity

  const shadowColor = isDark ? '#000' : '#000';

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(insets.bottom, PILL_MARGIN_BOTTOM),
        },
      ]}>
      <View
        style={[
          styles.pillContainer,
          {
            backgroundColor: pillBackgroundColor,
            shadowColor: shadowColor,
          },
        ]}>
        {/* Optional Blur effect for glassmorphism */}
        {Platform.OS === 'ios' && (
          <BlurView
            intensity={isDark ? 80 : 60}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
        )}

        {/* Tab Items */}
        <View style={styles.tabItemsContainer}>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                ? options.title
                : route.name;

            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const onLongPress = () => {
              navigation.emit({
                type: 'tabLongPress',
                target: route.key,
              });
            };

            // Icon component
            const iconColor = isFocused
              ? String(colors.primary)
              : isDark
              ? 'rgba(255, 255, 255, 0.5)'
              : 'rgba(0, 0, 0, 0.4)';

            const IconComponent = options.tabBarIcon
              ? options.tabBarIcon({
                  focused: isFocused,
                  color: iconColor,
                  size: 24,
                })
              : null;

            // Animated scale for icon
            const iconScale = animatedValues[index].interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.1],
            });

            return (
              <TouchableOpacity
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? {selected: true} : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tabItem}
                activeOpacity={0.7}>
                {/* Active bubble background */}
                <Animated.View
                  style={[
                    styles.activeBubble,
                    {
                      backgroundColor: activeBubbleColor,
                      opacity: animatedValues[index],
                      transform: [
                        {
                          scale: animatedValues[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.8, 1],
                          }),
                        },
                      ],
                    },
                  ]}
                />

                {/* Icon */}
                <Animated.View
                  style={[
                    styles.iconContainer,
                    {
                      transform: [{scale: iconScale}],
                    },
                  ]}>
                  {IconComponent}
                </Animated.View>

                {/* Label */}
                <Animated.View
                  style={{
                    opacity: animatedValues[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.6, 1],
                    }),
                    minHeight: 26,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Text
                    size={11}
                    numberOfLines={2}
                    weight={isFocused ? '600' : '400'}
                    style={{
                      color: isFocused
                        ? String(colors.primary)
                        : isDark
                        ? 'rgba(255, 255, 255, 0.6)'
                        : 'rgba(0, 0, 0, 0.5)',
                      marginTop: 4,
                      lineHeight: 12,
                      textAlign: 'center',
                      width: 76,
                    }}>
                    {typeof label === 'string' ? label : ''}
                  </Text>
                </Animated.View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: PILL_MARGIN_HORIZONTAL,
    backgroundColor: 'transparent',
  },
  pillContainer: {
    height: PILL_HEIGHT,
    borderRadius: PILL_BORDER_RADIUS,
    overflow: 'hidden',
    // Soft elevation shadow
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
    // Border for subtle definition
    borderWidth: Platform.OS === 'ios' ? 0.5 : 0,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabItemsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    position: 'relative',
  },
  activeBubble: {
    position: 'absolute',
    top: 4,
    left: 8,
    right: 8,
    bottom: 4,
    borderRadius: 24,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
});

export default FloatingPillTabBar;

