import React, {useEffect, useMemo, useRef} from 'react';
import {
  Animated,
  Easing,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useData, useTheme} from '../hooks';

export interface SkeletonRectProps {
  width?: number | `${number}%` | 'auto';
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  pulseDuration?: number;
  baseColor?: string;
  highlightColor?: string;
}

const SkeletonRect = ({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
  pulseDuration = 1000,
  baseColor,
  highlightColor,
}: SkeletonRectProps) => {
  const {colors} = useTheme();
  const {isDark} = useData();
  const progress = useRef(new Animated.Value(0)).current;
  const shimmerWidth = typeof width === 'number' ? width : 220;

  const resolvedBaseColor = useMemo(
    () => baseColor || (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'),
    [baseColor, isDark],
  );

  const resolvedHighlightColor = useMemo(
    () =>
      highlightColor ||
      (isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.16)'),
    [highlightColor, isDark],
  );

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, {
          toValue: 1,
          duration: pulseDuration + 250,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
    );

    loop.start();

    return () => {
      loop.stop();
      progress.stopAnimation();
    };
  }, [progress, pulseDuration]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-shimmerWidth, shimmerWidth],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.rect,
        {
          width,
          height,
          borderRadius,
          backgroundColor: resolvedBaseColor,
          borderColor: colors.light,
        },
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shimmer,
          {width: shimmerWidth, transform: [{translateX}]},
        ]}
      >
        <LinearGradient
          colors={[
            resolvedBaseColor,
            resolvedHighlightColor,
            resolvedBaseColor,
          ]}
          start={[0, 0.5]}
          end={[1, 0.5]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  rect: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
});

export default SkeletonRect;
