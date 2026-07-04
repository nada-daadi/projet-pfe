import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  ImageBackground,
  ScrollView,
  View,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import { ChevronLeft, Clock, MapPin } from 'lucide-react-native';
import { Feather } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { TabView, Route } from 'react-native-tab-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import Block from '../components/Block';
import Text from '../components/Text';
import DhikrList from '../components/DhikrList';
import { useTheme, useTranslation } from '../hooks';

interface RouteParams {
  nextPrayer?: string;
  allPrayerTimes?: {
    sobh?: string;
    dhohr?: string;
    aser?: string;
    maghrib?: string;
    isha?: string;
  };
}

/** Convert "HH:MM" string to total seconds since midnight */
const timeStrToSeconds = (t: string): number => {
  const [h, m] = t.split(':').map(Number);
  return h * 3600 + m * 60;
};

const PRAYER_ORDER = ['sobh', 'dhohr', 'aser', 'maghrib', 'isha'];

const PrayerTimes = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const translation = useTranslation();
  const t = translation?.t ?? (() => '');
  const { colors, sizes } = useTheme();
  const layout = useWindowDimensions();
  const { nextPrayer, allPrayerTimes } = (route.params as RouteParams) || {};

  const [backgroundImage, setBackgroundImage] = useState(
    require('../assets/images/Prayer_Times/sobh.jpg'),
  );
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [progress, setProgress] = useState(0); // 0–1
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'prayers', title: t('prayer.prayers') || 'Prières' },
    { key: 'dhikr', title: t('prayer.dhikr') || 'Dhikr' },
  ]);

  // Set background image based on next prayer
  useEffect(() => {
    if (nextPrayer) {
      const images: Record<string, any> = {
        sobh:    require('../assets/images/Prayer_Times/sobh.jpg'),
        dhohr:   require('../assets/images/Prayer_Times/dhohr.jpg'),
        aser:    require('../assets/images/Prayer_Times/aser.jpg'),
        maghrib: require('../assets/images/Prayer_Times/maghrib.jpg'),
        isha:    require('../assets/images/Prayer_Times/isha.jpg'),
      };
      if (images[nextPrayer]) setBackgroundImage(images[nextPrayer]);
    }
  }, [nextPrayer]);

  // Real-time countdown + progress bar
  useEffect(() => {
    if (!nextPrayer || !allPrayerTimes) return;

    const prayerTimes = allPrayerTimes as Record<string, string>;

    const calculateCountdown = () => {
      const now = new Date();
      const nowSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

      const nextTimeStr = prayerTimes[nextPrayer];
      if (!nextTimeStr) return;

      const nextSec = timeStrToSeconds(nextTimeStr);
      const DAY = 24 * 3600;

      // seconds remaining until next prayer (wraps midnight)
      let remaining = nextSec - nowSeconds;
      if (remaining < 0) remaining += DAY;

      const hoursLeft   = Math.floor(remaining / 3600);
      const minutesLeft = Math.floor((remaining % 3600) / 60);
      const secondsLeft = remaining % 60;
      setCountdown({ hours: hoursLeft, minutes: minutesLeft, seconds: secondsLeft });

      // --- Progress bar ---
      // Find the previous prayer time to know the "window"
      const nextIdx = PRAYER_ORDER.indexOf(nextPrayer);
      const prevIdx = (nextIdx - 1 + PRAYER_ORDER.length) % PRAYER_ORDER.length;
      const prevPrayer = PRAYER_ORDER[prevIdx];
      const prevTimeStr = prayerTimes[prevPrayer];

      let ratio = 0;
      if (prevTimeStr) {
        const prevSec = timeStrToSeconds(prevTimeStr);
        // window = total time between prev and next prayer (handles midnight wrap)
        let window = nextSec - prevSec;
        if (window <= 0) window += DAY;

        // elapsed = time since previous prayer
        let elapsed = nowSeconds - prevSec;
        if (elapsed < 0) elapsed += DAY;
        if (elapsed > window) elapsed = window;

        ratio = Math.min(Math.max(elapsed / window, 0), 1);
      }
      setProgress(ratio);
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextPrayer, allPrayerTimes]);

  const capitalizeFirstLetter = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  const prayerList = PRAYER_ORDER
    .filter(p => allPrayerTimes && allPrayerTimes[p as keyof typeof allPrayerTimes])
    .map(p => ({
      name: p,
      time: allPrayerTimes![p as keyof typeof allPrayerTimes],
      isNext: p === nextPrayer,
    }));

  const nextPrayerDisplayName = nextPrayer
    ? capitalizeFirstLetter(t('prayer.' + nextPrayer) || nextPrayer)
    : '';
  const nextPrayerTime = nextPrayer
    ? allPrayerTimes?.[nextPrayer as keyof typeof allPrayerTimes] || ''
    : '';

  // ── Prayers tab
  const PrayersRoute = useMemo(() => (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>

      {/* ── Countdown card ── */}
      <View style={styles.countdownCard}>
        <View style={styles.countdownLabelRow}>
          <Clock size={13} color="rgba(255,255,255,0.7)" strokeWidth={2} />
          <Text white semibold size={11} style={styles.countdownLabel}>
            {'  '}{(t('prayer.timeRemaining') || 'PROCHAINE PRIÈRE').toUpperCase()}
          </Text>
        </View>

        <Text white bold style={styles.countdownTimer}>
          {String(countdown.hours).padStart(2, '0')}:
          {String(countdown.minutes).padStart(2, '0')}:
          {String(countdown.seconds).padStart(2, '0')}
        </Text>

        {nextPrayer ? (
          <Text color="#FFFFFF" semibold style={styles.countdownSub}>
            {nextPrayerDisplayName} à {nextPrayerTime}
          </Text>
        ) : null}

        {/* Functional progress bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progress * 100)}%`, backgroundColor: '#FFFFFF' },
            ]}
          />
        </View>
        <View style={styles.progressLabels}>
          <Text color="rgba(255,255,255,0.5)" size={10}>
            {t('prayer.' + (PRAYER_ORDER[Math.max(0, PRAYER_ORDER.indexOf(nextPrayer || '') - 1)])) || ''}
          </Text>
          <Text color="rgba(255,255,255,0.5)" size={10}>
            {nextPrayerDisplayName}
          </Text>
        </View>
      </View>

      {/* ── Section header ── */}
      <View style={styles.sectionHeader}>
        <Text white bold size={17}>
          {t('common.today') || "Aujourd'hui"}
        </Text>
        <View style={styles.locationRow}>
          <MapPin size={12} color="rgba(255,255,255,0.65)" strokeWidth={2} />
          <Text color="rgba(255,255,255,0.65)" size={12}>  Bizerte, Tunisie</Text>
        </View>
      </View>

      {/* ── Prayer rows ── */}
      <View style={styles.prayerListContainer}>
        {prayerList.map((prayer, idx) => (
          <View
            key={idx}
            style={[
              styles.prayerRow,
              prayer.isNext && { backgroundColor: colors.primary, borderColor: colors.primary, borderWidth: 1.5 },
            ]}>

            {/* Icon */}
            <View style={[styles.prayerIconWrap, prayer.isNext && styles.prayerIconWrapActive]}>
              <Clock
                size={18}
                color={prayer.isNext ? '#FFFFFF' : 'rgba(255,255,255,0.8)'}
                strokeWidth={1.8}
              />
            </View>

            {/* Name — no Arabic label */}
            <View style={styles.prayerNameCol}>
              <Text white bold size={16}>
                {capitalizeFirstLetter(t('prayer.' + prayer.name) || prayer.name)}
              </Text>
            </View>

            {/* Time + badge */}
            <View style={styles.prayerTimeCol}>
              <Text white bold size={18} style={{ letterSpacing: 0.5 }}>
                {prayer.time}
              </Text>
              {prayer.isNext && (
                <View style={styles.enCoursBadge}>
                  <Text white bold size={9} style={{ letterSpacing: 1 }}>EN COURS</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </View>

      <Block height={sizes.xxl} />
    </ScrollView>
  ), [prayerList, countdown, progress, t, sizes, nextPrayerDisplayName, nextPrayerTime, nextPrayer, colors]);

  // ── Dhikr tab
  const DhikrRoute = useMemo(() => (
    <Block flex={1} paddingHorizontal={sizes.padding}>
      <DhikrList />
    </Block>
  ), [sizes]);

  // Custom render scene
  const renderScene = useCallback(({ route }: { route: Route }) => {
    switch (route.key) {
      case 'prayers': return PrayersRoute;
      case 'dhikr':   return DhikrRoute;
      default:         return null;
    }
  }, [PrayersRoute, DhikrRoute]);

  // ── Custom tab bar
  const renderTabBar = (_props: any) => (
    <View style={styles.headerContainer}>
      <Text white bold size={20} style={{ textAlign: 'center', marginBottom: 16 }}>
        {t('welcome.prayerTimes') || 'Horaires de Prière'}
      </Text>

      <View style={styles.pillTabContainer}>
        {routes.map((r, i) => {
          const active = index === i;
          return (
            <TouchableOpacity
              key={r.key}
              onPress={() => setIndex(i)}
              style={[styles.pillTab, active && styles.pillTabActive]}
              activeOpacity={0.85}>
              <Feather
                name={i === 0 ? 'clock' : 'book-open'}
                size={13}
                color={active ? colors.primary : 'rgba(255,255,255,0.75)'}
                style={{ marginRight: 5 }}
              />
              <Text
                semibold
                size={14}
                color={active ? colors.primary : 'rgba(255,255,255,0.85)'}>
                {r.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.background}
      resizeMode="cover">
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.overlay}>
          {/* ── Floating back button ── */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.8}>
            <ChevronLeft size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>

          <TabView
            navigationState={{ index, routes }}
            renderScene={renderScene}
            renderTabBar={renderTabBar}
            onIndexChange={setIndex}
            initialLayout={{ width: layout.width }}
            lazy
            lazyPreloadDistance={0}
          />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },

  // ── Floating back button
  backButton: {
    position: 'absolute',
    top: 10,
    left: 16,
    zIndex: 999,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Header
  headerContainer: {
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  // ── Pill tab switcher
  pillTabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 40,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pillTab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 9,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },

  // ── Scroll content
  scrollContent: {
    paddingBottom: 30,
    paddingHorizontal: 16,
  },

  // ── Countdown card
  countdownCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: 24,
    marginTop: 8,
    marginBottom: 22,
    alignItems: 'center',
  },
  countdownLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  countdownLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontFamily: 'OpenSans-SemiBold',
    letterSpacing: 1.5,
  },
  countdownTimer: {
    fontSize: 54,
    fontFamily: 'OpenSans-ExtraBold',
    letterSpacing: 3,
    lineHeight: 62,
  },
  countdownSub: {
    fontSize: 14,
    fontFamily: 'OpenSans-SemiBold',
    marginTop: 8,
    marginBottom: 16,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressLabels: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },

  // ── Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // ── Prayer rows
  prayerListContainer: {
    gap: 8,
  },
  prayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  prayerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  prayerIconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  prayerNameCol: {
    flex: 1,
  },
  prayerTimeCol: {
    alignItems: 'flex-end',
  },
  enCoursBadge: {
    marginTop: 5,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});

export default PrayerTimes;
