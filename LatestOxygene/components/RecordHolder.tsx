import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Text from './Text';
import AppCard from './AppCard';
import {useTheme} from '../hooks';

const RecordHolder = () => {
  const navigation = useNavigation();
  const {colors} = useTheme();

  return (
    <AppCard
      radius={24}
      onPress={() => (navigation as any).navigate('AudioRecorder')}
      contentStyle={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
        },
      ]}>
      <View style={[styles.micHalo, {backgroundColor: String(colors.primary) + '14'}]}>
        <View style={[styles.micCircle, {backgroundColor: colors.primary}]}>
          <FontAwesome name="microphone" size={30} color={colors.white} />
        </View>
      </View>

      <Text bold size={20} lineHeight={26} center color={colors.text} style={styles.title}>
        Send Voice Message
      </Text>
      <Text size={13} lineHeight={19} center color={colors.secondary} style={styles.subtitle}>
        Record your message and send it directly to Radio Oxygene.
      </Text>

      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() => (navigation as any).navigate('AudioRecorder')}
        style={[styles.ctaButton, {backgroundColor: colors.primary}]}>
        <FontAwesome name="microphone" size={15} color={colors.white} />
        <Text white bold size={13} style={styles.ctaText}>
          Start recording
        </Text>
      </TouchableOpacity>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  micHalo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
  },
  subtitle: {
    marginTop: 8,
    maxWidth: 260,
  },
  ctaButton: {
    minHeight: 48,
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  ctaText: {
    marginLeft: 8,
  },
});

export default RecordHolder;
