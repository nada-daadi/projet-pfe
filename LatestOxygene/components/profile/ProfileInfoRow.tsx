import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import Text from '../Text';
import {useTheme} from '../../hooks';

interface ProfileInfoRowProps {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  label: string;
  value?: string | null;
  onPress?: () => void;
  destructive?: boolean;
}

const ProfileInfoRow = ({
  icon,
  label,
  value,
  onPress,
  destructive,
}: ProfileInfoRowProps) => {
  const {colors} = useTheme();
  const content = (
    <>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: destructive
              ? String(colors.danger) + '14'
              : String(colors.primary) + '12',
          },
        ]}>
        <FontAwesome
          name={icon}
          size={16}
          color={destructive ? colors.danger : colors.primary}
        />
      </View>

      <View style={styles.textBlock}>
        <Text
          semibold
          size={14}
          color={destructive ? colors.danger : colors.text}
          numberOfLines={1}>
          {label}
        </Text>
        {value ? (
          <Text size={12} color={colors.secondary} numberOfLines={1}>
            {value}
          </Text>
        ) : null}
      </View>

      {onPress ? (
        <FontAwesome
          name="angle-right"
          size={18}
          color={destructive ? colors.danger : colors.secondary}
        />
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.84}
        onPress={onPress}
        style={styles.row}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.row}>{content}</View>;
};

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
});

export default ProfileInfoRow;
