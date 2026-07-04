import React, {useCallback, useRef} from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {useTheme} from '../hooks';

interface AppCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const AppCard = ({
  children,
  onPress,
  disabled,
  radius = 22,
  style,
  contentStyle,
  accessibilityLabel,
}: AppCardProps) => {
  const {colors} = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = useCallback(
    (value: number) => {
      Animated.spring(scale, {
        toValue: value,
        useNativeDriver: true,
        friction: 8,
        tension: 120,
      }).start();
    },
    [scale],
  );

  const isDisabled = disabled || !onPress;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={() => !isDisabled && animateTo(0.97)}
      onPressOut={() => !isDisabled && animateTo(1)}
      style={style}>
      <Animated.View
        style={[
          styles.card,
          {
            borderRadius: radius,
            backgroundColor: colors.card,
            borderColor: colors.light,
            shadowColor: colors.shadow,
          },
          contentStyle,
          {transform: [{scale}]},
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 0,
    padding: 16,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 0,
  },
});

export default AppCard;
