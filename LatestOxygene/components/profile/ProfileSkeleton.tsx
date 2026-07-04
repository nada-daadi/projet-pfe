import React from 'react';
import {StyleSheet, View} from 'react-native';
import SkeletonCircle from '../SkeletonCircle';
import SkeletonRect from '../SkeletonRect';
import {useTheme} from '../../hooks';

const ProfileSkeleton = () => {
  const {colors} = useTheme();

  return (
    <View
      pointerEvents="none"
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
        },
      ]}>
      <View style={styles.headerRow}>
        <SkeletonCircle size={72} />
        <View style={styles.textGroup}>
          <SkeletonRect width="72%" height={18} borderRadius={9} />
          <SkeletonRect
            width="58%"
            height={12}
            borderRadius={6}
            style={styles.line}
          />
          <SkeletonRect
            width="46%"
            height={12}
            borderRadius={6}
            style={styles.line}
          />
        </View>
      </View>
      <SkeletonRect width="100%" height={42} borderRadius={16} style={styles.footer} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textGroup: {
    flex: 1,
    marginLeft: 14,
  },
  line: {
    marginTop: 10,
  },
  footer: {
    marginTop: 16,
  },
});

export default ProfileSkeleton;
