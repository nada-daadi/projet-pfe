import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useTheme} from '../hooks';
import SkeletonCircle from './SkeletonCircle';
import SkeletonRect from './SkeletonRect';
import SkeletonText from './SkeletonText';

interface SkeletonCardProps {
  withAvatar?: boolean;
  showImage?: boolean;
  imageHeight?: number;
}

const SkeletonCard = ({
  withAvatar = true,
  showImage = true,
  imageHeight = 180,
}: SkeletonCardProps) => {
  const {colors} = useTheme();

  return (
    <View
      pointerEvents="none"
      style={[styles.card, {backgroundColor: colors.card, borderColor: colors.light}]}
    >
      {showImage && (
        <SkeletonRect width="100%" height={imageHeight} borderRadius={12} />
      )}

      <View style={styles.content}>
        {withAvatar && (
          <View style={styles.row}>
            <SkeletonCircle size={36} />
            <SkeletonRect width="50%" height={12} borderRadius={6} style={styles.avatarText} />
          </View>
        )}

        <SkeletonText lineCount={2} width={['85%', '65%']} style={styles.textBlock} />
        <SkeletonText lineCount={2} width={['100%', '90%']} height={10} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 10,
    overflow: 'hidden',
  },
  content: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    marginLeft: 10,
  },
  textBlock: {
    marginBottom: 10,
  },
});

export default SkeletonCard;
