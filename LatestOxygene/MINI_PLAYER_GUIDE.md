# Radio Mini Player - Implementation Guide

## Overview

The radio mini player has been completely redesigned with a modern floating UI that provides a premium user experience similar to Spotify or Apple Music.

## Key Features

### 1. **Floating Pill Design**
- Pill-shaped container with rounded edges (30px radius)
- Positioned 16px above the Floating Pill Tab Bar
- Horizontal margins of 16px from screen edges
- Glassmorphism effect with blur on iOS
- Soft shadow with elevated appearance

### 2. **Auto-Hide on Scroll**
- Automatically hides when scrolling down (beyond 100px threshold)
- Smoothly reappears when scrolling up
- 200ms animation duration for smooth transitions
- Prevents blocking content during active scrolling

### 3. **Expandable Full Player**
- Tap anywhere on the mini player to expand to full screen
- Swipe up gesture to expand
- Swipe down gesture from full player to collapse
- Smooth spring animations (damping: 25, stiffness: 150)

### 4. **Interactive Elements**
- Play/Pause button with loading state
- Live indicator with pulsing animation
- Radio name and status display
- Responsive touch feedback

### 5. **Full Screen Player**
- Modal presentation with gradient background
- Large circular album art (65% of screen width)
- Visual pulsing effects when playing
- Animated live indicator circles
- Station information (FM frequency, location)
- Glassmorphism effects

## Components

### MiniPlayer.tsx
The compact floating player that sits above the navigation bar.

**Props:**
- `scrollY?: Animated.Value` - Optional scroll position for auto-hide behavior
- `onScroll?: (event: any) => void` - Optional scroll event handler

**Features:**
- 60px height pill-shaped container
- Circular play/pause button
- Live status indicator with pulse animation
- Swipe gestures for expansion
- Scale animation on touch

### FullRadioPlayer.tsx
The full-screen modal player with enhanced visuals.

**Props:**
- `visible: boolean` - Controls modal visibility
- `onClose: () => void` - Callback when user closes the player

**Features:**
- Full-screen gradient background
- Large animated album art
- Pulsing visual circles when live
- Play/pause control with loading states
- Station metadata display
- Swipe down to close

### FloatingTabBarWithPlayer.tsx
Wrapper component that positions both the tab bar and mini player.

**Layout:**
- Tab bar at bottom with safe area insets
- Mini player positioned 16px above tab bar
- Proper z-index layering (mini player: 1000, tab bar: 10)

## Usage

### Basic Integration

The mini player is automatically included when using `FloatingTabBarWithPlayer` in your navigation:

```tsx
import {FloatingTabBarWithPlayer} from '../components';

<Tab.Navigator
  tabBar={(props) => <FloatingTabBarWithPlayer {...props} />}
>
  {/* Your screens */}
</Tab.Navigator>
```

### With Scroll Auto-Hide (Recommended)

To enable auto-hide on scroll, pass a scroll Animated Value:

```tsx
import React, {useRef} from 'react';
import {Animated, ScrollView} from 'react-native';
import {MiniPlayer} from '../components';

const YourScreen = () => {
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <ScrollView
      onScroll={Animated.event(
        [{nativeEvent: {contentOffset: {y: scrollY}}}],
        {useNativeDriver: false}
      )}
      scrollEventThrottle={16}
    >
      {/* Your content */}
    </ScrollView>
  );
};
```

## Design Specifications

### Mini Player
- **Height:** 60px
- **Border Radius:** 30px (pill shape)
- **Horizontal Margin:** 16px
- **Shadow:** 
  - Offset: {width: 0, height: 8}
  - Opacity: 0.25
  - Radius: 16px
  - Elevation (Android): 12

### Spacing
- **Tab Bar to Mini Player:** 16px
- **Bottom Safe Area:** Respects device safe area insets
- **Minimum Bottom Padding:** 16px

### Colors (Dynamic)
- **Light Mode:** rgba(255, 255, 255, 0.95) with 60% blur
- **Dark Mode:** rgba(30, 30, 30, 0.95) with 80% blur
- **Live Indicator:** #FF3B30 (iOS red)

### Animations
- **Show/Hide Duration:** 200ms
- **Expand/Collapse:** Spring animation (damping: 25, stiffness: 150)
- **Touch Scale:** 0.95 scale on press
- **Live Pulse:** 1000ms cycle (0.3 → 1.0 opacity)

## Gestures

### Mini Player
- **Tap:** Expand to full player
- **Swipe Up:** Expand to full player (threshold: -50px)
- **Swipe Down:** No action (reserved for scroll)

### Full Player
- **Swipe Down (Header):** Collapse to mini player
- **Tap Outside:** No action (modal)
- **Chevron Button:** Collapse to mini player

## State Management

The mini player uses Redux for audio state:
- `liveChecker.live` - Boolean indicating if radio is playing
- `liveChecker.liveLoading` - Boolean for loading state
- `liveActions.live(boolean)` - Action to play/pause radio

## Platform Differences

### iOS
- BlurView with adjustable intensity
- Native blur effects for glassmorphism
- Smoother animations with native driver

### Android
- Solid background with opacity
- Elevation for shadow
- Same animation performance with native driver

## Best Practices

1. **Always use with FloatingTabBarWithPlayer** for proper positioning
2. **Enable scroll tracking** for better UX in scrollable content
3. **Test on both platforms** to ensure consistent appearance
4. **Respect safe areas** especially on devices with notches
5. **Avoid overlapping content** by adding bottom padding to scrollable content

## Troubleshooting

### Mini player not appearing
- Check if `FloatingTabBarWithPlayer` is being used
- Verify z-index is not being overridden
- Ensure `MiniPlayer` is exported correctly

### Auto-hide not working
- Verify `scrollY` Animated Value is passed
- Check scroll event is configured with `useNativeDriver: false`
- Ensure `scrollEventThrottle` is set (recommended: 16)

### Content being blocked
- Add bottom padding equal to: `PILL_HEIGHT + MINI_PLAYER_HEIGHT + spacing + safe area`
- Typical value: ~146px on devices without home indicator, ~180px on iPhone X and newer

### Gestures not responding
- Check for overlapping touchable components
- Verify `pointerEvents="box-none"` on wrapper views
- Test pan responder thresholds

## Future Enhancements

Potential improvements:
- [ ] Progress bar for recorded shows
- [ ] Skip forward/backward for podcasts
- [ ] Volume control slider
- [ ] Share functionality
- [ ] Favorite/Like button
- [ ] Schedule/timer functionality
- [ ] Landscape mode optimization
- [ ] CarPlay integration
- [ ] Picture-in-Picture mode

## Dependencies

Required packages:
- `react-native-safe-area-context` - Safe area support
- `expo-blur` - Glassmorphism effects (iOS)
- `expo-linear-gradient` - Full player gradient
- `@expo/vector-icons` - Icons (FontAwesome, Ionicons)
- `react-redux` - State management
- `@react-navigation/bottom-tabs` - Navigation integration

## Credits

Design inspired by:
- Spotify mobile app
- Apple Music
- Google Play Music
- Modern iOS/Material Design principles
