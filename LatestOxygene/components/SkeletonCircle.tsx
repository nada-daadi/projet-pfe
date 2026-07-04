import React from 'react';
import {StyleProp, ViewStyle} from 'react-native';
import SkeletonRect from './SkeletonRect';

interface SkeletonCircleProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

const SkeletonCircle = ({size = 40, style}: SkeletonCircleProps) => {
  return (
    <SkeletonRect
      width={size}
      height={size}
      borderRadius={size / 2}
      style={style}
    />
  );
};

export default SkeletonCircle;
