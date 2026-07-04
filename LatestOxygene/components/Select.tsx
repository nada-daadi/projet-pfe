import React, {useCallback, useState} from 'react';
import {ViewStyle, StyleSheet, Platform, TouchableOpacity} from 'react-native';
import Block from './Block';
import Text from './Text';
import useTheme from '../hooks/useTheme';
import {IInputProps} from '../constants/types';
import {FontAwesome} from '@expo/vector-icons';
import {useTranslation} from '../hooks';

const Select = ({
  id = 'Select',
  style,
  color,
  primary,
  secondary,
  tertiary,
  black,
  white,
  gray,
  danger,
  warning,
  success,
  info,
  label,
  options,
  selectedValue,
  onValueChange,
  marginBottom,
  marginTop,
  marginHorizontal,
  marginVertical,
  marginRight,
  marginLeft,
}: IInputProps & {
  options: {label: string; value: any}[];
  selectedValue: any;
  onValueChange: (value: any) => void;
}) => {
  const {colors, sizes} = useTheme();
  const [isFocused, setFocused] = useState(false);
  const {t} = useTranslation();

  const handleFocus = useCallback(
    (focus) => {
      setFocused((prevFocus) =>
        focus === true && prevFocus === true ? false : focus,
      );
    },
    [setFocused],
  );

  const colorIndex = primary
    ? 'primary'
    : secondary
    ? 'secondary'
    : tertiary
    ? 'tertiary'
    : black
    ? 'black'
    : white
    ? 'white'
    : gray
    ? 'gray'
    : danger
    ? 'danger'
    : warning
    ? 'warning'
    : success
    ? 'success'
    : info
    ? 'info'
    : null;

  const inputBoxStyles = StyleSheet.flatten([
    style,
    {
      minHeight: sizes.inputHeight,
      ...(marginBottom && {marginBottom: marginBottom}),
      ...(marginTop && {marginTop: marginTop}),
      ...(marginHorizontal && {marginHorizontal: marginHorizontal}),
      ...(marginVertical && {marginVertical: marginVertical}),
      ...(marginRight && {marginRight: marginRight}),
      ...(marginLeft && {marginLeft: marginLeft}),
    },
  ]) as ViewStyle;

  const inputContainerStyles = StyleSheet.flatten([
    {
      minHeight: sizes.inputHeight,
      borderRadius: sizes.inputRadius,
      borderWidth: isFocused ? 2 : sizes.inputBorder,
      borderColor: isFocused
        ? colors.focus
        : selectedValue === null
        ? colors.gray
        : colors.success,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: sizes.inputPadding,
    },
  ]) as ViewStyle;

  // generate component testID or accessibilityLabel based on Platform.OS
  const inputID =
    Platform.OS === 'android' ? {accessibilityLabel: id} : {testID: id};

  return (
    <Block flex={0} style={inputBoxStyles}>
      {label && (
        <Text bold marginBottom={sizes.s}>
          {label}
        </Text>
      )}
      <TouchableOpacity
        {...inputID}
        style={inputContainerStyles}
        onPress={() => handleFocus(true)}>
        <Text color={selectedValue === null && colors.gray} style={{flex: 1}}>
          {selectedValue
            ? options.find((option) => option.value === selectedValue)?.label
            : t('common.select')}
        </Text>
        <FontAwesome name="arrow-down"></FontAwesome>
      </TouchableOpacity>
      {isFocused && (
        <Block
          style={{
            marginTop: 10,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 5,
          }}>
          {options.map((option, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                onValueChange(option.value);
                handleFocus(false);
              }}
              style={{
                padding: 10,
                backgroundColor:
                  selectedValue === option.value
                    ? colors.primary
                    : 'transparent',
              }}>
              <Text
                style={{
                  color:
                    selectedValue === option.value ? colors.white : colors.text,
                }}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Block>
      )}
    </Block>
  );
};

export default React.memo(Select);
