import React, {useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Text from './Text';
import Image from './Image';
import AppCard from './AppCard';
import {useTheme, useTranslation} from '../hooks';

interface PrayerWidgetProps {
  nextPrayer?: string;
  allPrayerTimes?: {
    sobh?: string;
    dhohr?: string;
    aser?: string;
    maghrib?: string;
    isha?: string;
  };
  compact?: boolean;
}

const PrayerWidget: React.FC<PrayerWidgetProps> = ({
  nextPrayer,
  allPrayerTimes,
  compact,
}) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const navigation = useNavigation();
  const [prayerIcon, setPrayerIcon] = useState(
    require('../assets/images/Prayer_Times/sobh.jpg'),
  );

  const handlePress = () => {
    (navigation.navigate as any)('PrayerTimes', {
      nextPrayer,
      allPrayerTimes,
    });
  };

  useEffect(() => {
    if (nextPrayer) {
      switch (nextPrayer) {
        case 'sobh':
          setPrayerIcon(require('../assets/images/Prayer_Times/sobh.jpg'));
          break;
        case 'dhohr':
          setPrayerIcon(require('../assets/images/Prayer_Times/dhohr.jpg'));
          break;
        case 'aser':
          setPrayerIcon(require('../assets/images/Prayer_Times/aser.jpg'));
          break;
        case 'maghrib':
          setPrayerIcon(require('../assets/images/Prayer_Times/maghrib.jpg'));
          break;
        case 'isha':
          setPrayerIcon(require('../assets/images/Prayer_Times/isha.jpg'));
          break;
        default:
          break;
      }
    }
  }, [nextPrayer]);

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const nextPrayerTime = useMemo(() => {
    if (nextPrayer && allPrayerTimes) {
      return allPrayerTimes[nextPrayer as keyof typeof allPrayerTimes] || '';
    }
    return '';
  }, [allPrayerTimes, nextPrayer]);

  const nextPrayerLabel = nextPrayer
    ? capitalizeFirstLetter(t('prayer.' + nextPrayer))
    : t('common.loading');
  const prayerCount = allPrayerTimes
    ? Object.values(allPrayerTimes).filter(Boolean).length
    : 0;

  return (
    <AppCard
      onPress={handlePress}
      radius={24}
      contentStyle={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
          overflow: 'hidden',
          padding: compact ? 0 : 16,
        },
      ]}>
      
      {compact && prayerIcon && (
        <View style={StyleSheet.absoluteFill}>
          <Image
            source={prayerIcon}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
        </View>
      )}

      <View style={{ padding: compact ? 16 : 0, flex: 1, justifyContent: 'space-between' }}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text semibold size={11} color={compact ? colors.white : colors.secondary} numberOfLines={1}>
              {t('welcome.prayerTimes')}
            </Text>
            <Text bold size={14} color={compact ? colors.white : colors.text} numberOfLines={1}>
              {nextPrayerLabel}
            </Text>
          </View>
          {compact ? (
            <View style={[styles.iconButton, {backgroundColor: 'rgba(255,255,255,0.2)'}]}>
              <FontAwesome name="angle-right" size={16} color={colors.white} />
            </View>
          ) : (
            <View style={[styles.iconButton, {backgroundColor: colors.primary}]}>
              <FontAwesome name="angle-right" size={16} color={colors.white} />
            </View>
          )}
        </View>

        <View style={compact ? styles.prayerBodyCompact : styles.prayerBody}>
          {!compact && (
            <View
              style={[
                styles.iconHalo,
                {
                  backgroundColor: String(colors.primary) + '14',
                  borderColor: colors.light,
                },
              ]}>
              <Image
                source={prayerIcon}
                style={styles.prayerIcon}
                resizeMode="cover"
                radius={26}
              />
            </View>
          )}

          <View style={compact ? styles.timeColumnCompact : styles.timeColumn}>
            <Text bold size={compact ? 36 : 42} lineHeight={compact ? 42 : 48} color={compact ? colors.white : colors.text}>
              {nextPrayerTime || '--:--'}
            </Text>
            <Text semibold size={compact ? 12 : 13} color={compact ? 'rgba(255,255,255,0.85)' : colors.secondary} numberOfLines={1}>
              {nextPrayerLabel}
            </Text>
          </View>
        </View>

        {!compact && (
          <View style={styles.metaRow}>
            <Text size={12} color={colors.secondary}>
              Next prayer
            </Text>
            <View style={[styles.metaDivider, {backgroundColor: colors.light}]} />
            <Text size={12} color={colors.secondary}>
              {prayerCount || 5} times today
            </Text>
          </View>
        )}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 156,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  prayerBodyCompact: {
    alignItems: 'flex-start',
    marginTop: 12,
  },
  iconHalo: {
    width: 86,
    height: 86,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconHaloCompact: {
    width: 50,
    height: 50,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  prayerIcon: {
    width: 86,
    height: 86,
  },
  prayerIconCompact: {
    width: 50,
    height: 50,
  },
  timeColumn: {
    flex: 1,
    marginLeft: 16,
  },
  timeColumnCompact: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  metaDivider: {
    width: 1,
    height: 14,
    marginHorizontal: 10,
  },
});

export default PrayerWidget;
