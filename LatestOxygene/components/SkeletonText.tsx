import React from 'react';
import {StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import SkeletonRect from './SkeletonRect';

interface SkeletonTextProps {
  lineCount?: number;
  width?:
    | number
    | `${number}%`
    | 'auto'
    | Array<number | `${number}%` | 'auto'>;
  height?: number;
  lineSpacing?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

const getLineWidth = (
  width:
    | number
    | `${number}%`
    | 'auto'
    | Array<number | `${number}%` | 'auto'>,
  index: number,
): number | `${number}%` | 'auto' => {
  if (Array.isArray(width)) {
    if (width[index] !== undefined) return width[index];
    return width[width.length - 1] || '100%';
  }

  return width;
};

const SkeletonText = ({
  lineCount = 3,
  width = ['100%', '92%', '76%'],
  height = 12,
  lineSpacing = 8,
  borderRadius = 6,
  style,
}: SkeletonTextProps) => {
  return (
    <View pointerEvents="none" style={style}>
      {Array.from({length: lineCount}).map((_, index) => (
        <SkeletonRect
          key={`skeleton-text-line-${index}`}
          width={getLineWidth(width, index)}
          height={height}
          borderRadius={borderRadius}
          style={
            index < lineCount - 1 ? [styles.lineSpacing, {marginBottom: lineSpacing}] : undefined
          }
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  lineSpacing: {
    marginBottom: 0,
  },
});

export default SkeletonText;
