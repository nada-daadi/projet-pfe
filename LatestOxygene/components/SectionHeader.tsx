import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import Text from './Text';
import {useTheme} from '../hooks';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

const SectionHeader = ({
  title,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) => {
  const {colors} = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        {/* Subtle left accent bar */}
        <View
          style={[styles.accentBar, {backgroundColor: colors.primary}]}
        />
        <Text bold size={17} color={colors.text} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {actionLabel && onActionPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onActionPress}
          style={styles.action}>
          <Text semibold size={13} color={colors.primary}>
            {actionLabel}
          </Text>
          <FontAwesome
            name="angle-right"
            size={13}
            color={colors.primary}
            style={styles.actionIcon}
          />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accentBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
    marginRight: 8,
  },
  action: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
  },
  actionIcon: {
    marginLeft: 4,
  },
});

export default SectionHeader;
