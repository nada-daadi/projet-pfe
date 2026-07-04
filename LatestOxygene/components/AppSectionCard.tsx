import React from 'react';
import {StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import {useTheme} from '../hooks';
import SectionHeader from './SectionHeader';

interface AppSectionCardProps {
  title?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

const AppSectionCard = ({
  title,
  actionLabel,
  onActionPress,
  children,
  style,
  contentStyle,
}: AppSectionCardProps) => {
  const {colors} = useTheme();

  return (
    <View
      style={[
        styles.wrapper,
        {borderTopColor: colors.light},
        style,
      ]}>
      {title ? (
        <SectionHeader
          title={title}
          actionLabel={actionLabel}
          onActionPress={onActionPress}
        />
      ) : null}
      <View style={[contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 8,
    paddingVertical: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

export default AppSectionCard;
