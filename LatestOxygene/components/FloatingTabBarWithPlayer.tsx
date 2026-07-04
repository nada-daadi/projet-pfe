import React, {useRef} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import FloatingPillTabBar from './FloatingPillTabBar';
import MiniPlayer from './MiniPlayer';

// Constants
const PILL_MARGIN_BOTTOM = 16;
const PILL_HEIGHT = 70;

export const FloatingTabBarWithPlayer: React.FC<BottomTabBarProps> = (props) => {
  const insets = useSafeAreaInsets();
  const {state} = props;

  // Hide the floating mini-player on specific screens
  const activeRouteName = state.routes[state.index]?.name;
  const hidePlayerScreens = ['Live', 'News', 'Emissions'];
  const shouldHidePlayer = hidePlayerScreens.includes(activeRouteName);

  // Calculate total bottom nav height
  const bottomNavHeight = PILL_HEIGHT + Math.max(insets.bottom, PILL_MARGIN_BOTTOM);

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* MiniPlayer — hidden on specific screens */}
      {!shouldHidePlayer && <MiniPlayer bottomNavHeight={bottomNavHeight} />}

      {/* Floating Pill Tab Bar */}
      <FloatingPillTabBar {...props} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
});

export default FloatingTabBarWithPlayer;
