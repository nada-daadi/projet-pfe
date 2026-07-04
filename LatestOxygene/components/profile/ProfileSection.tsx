import React from 'react';
import {StyleSheet, View} from 'react-native';
import Text from '../Text';
import {useTheme} from '../../hooks';

interface ProfileSectionProps {
  title: string;
  children: React.ReactNode;
}

const ProfileSection = ({title, children}: ProfileSectionProps) => {
  const {colors} = useTheme();

  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
        },
      ]}>
      <Text bold size={13} transform="uppercase" color={colors.text} marginBottom={6}>
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
});

export default ProfileSection;
