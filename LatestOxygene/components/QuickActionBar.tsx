import React, {useMemo} from 'react';
import {View, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Mic, Settings} from 'lucide-react-native';
import {Text} from '../components';
import {useTheme, useTranslation} from '../hooks';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {LinearGradient} from 'expo-linear-gradient';
import * as languageActions from '../redux/actions/Language/index';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

// Fixed pixel heights for each row (safe area handled separately)
const HEADER_ROW_H = 58;
const ACTION_ROW_H = 82;
export const QUICK_ACTION_BAR_HEIGHT = HEADER_ROW_H + ACTION_ROW_H; // used by Articles.tsx

// ── Avatar helpers ────────────────────────────────────────────────────────────
const GRADIENTS = [
  ['#E63946', '#C1121F'],
  ['#1565C0', '#0D47A1'],
  ['#2E7D32', '#1B5E20'],
  ['#6A1B9A', '#4A148C'],
  ['#E65100', '#BF360C'],
] as const;

function avatarGradient(name: string) {
  const i = name ? name.charCodeAt(0) % GRADIENTS.length : 0;
  return GRADIENTS[i];
}

function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

// ─────────────────────────────────────────────────────────────────────────────
interface QuickActionBarProps {
  headerTranslateY: SharedValue<number>;
}

const QuickActionBar = ({headerTranslateY}: QuickActionBarProps) => {
  const {colors} = useTheme();
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const selectedCategory = useSelector(
    (state: any) => state.languageReducer.selectedCategory,
  );
  const user = useSelector((state: any) => state.authReducer.user);

  // Resolved colors
  const primary = colors.primary?.toString() || '#1A73E8';
  const textClr = colors.text?.toString() || '#111111';
  const cardClr = colors.card?.toString() || '#FFFFFF';

  // Total height INCLUDING safe area
  const totalHeight = QUICK_ACTION_BAR_HEIGHT + insets.top;

  // ── Avatar ──────────────────────────────────────────────────────────────────
  const avatarSource = useMemo(() => {
    if (user?.avatar_url && String(user.avatar_url).startsWith('http')) {
      return {uri: user.avatar_url};
    }
    return null;
  }, [user?.avatar_url]);

  const displayName: string = user?.name || '';
  const grad = avatarGradient(displayName);
  const initials = getInitials(displayName);

  // ── Category actions ────────────────────────────────────────────────────────
  const actions = useMemo(() => [
    {id: 'title1', icon: 'home',        label: t('Home_Menu.title1')},
    {id: 'title3', icon: 'play-circle', label: t('Home_Menu.title3')},
    {id: 'title5', icon: 'radio',       label: t('Home_Menu.title5')},
    {id: 'title2', icon: 'folder',      label: t('Home_Menu.title2')},
    {id: 'title4', icon: 'cast',        label: t('Home_Menu.title4')},
  ], [t]);

  const handleActionPress = (id: string) => {
    dispatch(languageActions.selectedCategory(id) as any);
  };

  // ── Native Header Animation ───────────────────────
  // No layout animations (no height). The header is strictly position: 'absolute'.
  // It only animates translateY and opacity based on the diff-clamp value from the parent.
  const contentStyle = useAnimatedStyle(() => ({
    transform: [{
      translateY: headerTranslateY.value,
    }],
    opacity: interpolate(
      headerTranslateY.value,
      [0, -totalHeight * 0.5],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <>
      {/* Inner: translateY + opacity on UI thread = smooth visual */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            height: totalHeight,
            backgroundColor: cardClr,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: textClr + '18',
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 3},
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 4,
          },
          contentStyle,
        ]}>

      {/* Safe-area spacer */}
      <View style={{height: insets.top}} />

      {/* ── Header row ── */}
      <View style={styles.headerRow}>
        {/* Logo */}
        <TouchableOpacity activeOpacity={0.8} style={styles.logoWrap}>
          <Image
            source={require('../assets/images/Logo_Oxygene.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Right icons */}
        <View style={styles.rightIcons}>
          {/* Mic → Audio Recorder */}
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('AudioRecorder')}
            style={[styles.iconBtn, {backgroundColor: primary + '15'}]}>
            <Mic size={18} color={primary} strokeWidth={2} />
          </TouchableOpacity>

          {/* Settings */}
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('Settings')}
            style={[styles.iconBtn, {backgroundColor: textClr + '08'}]}>
            <Settings size={18} color={textClr} strokeWidth={2} />
          </TouchableOpacity>

          {/* Profile avatar / initials */}
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('ProfileScreen')}
            activeOpacity={0.8}
            style={styles.profileBtn}>
            {avatarSource ? (
              <Image
                source={avatarSource}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : user ? (
              <>
                <LinearGradient
                  colors={grad as any}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={styles.initials}>{initials}</Text>
              </>
            ) : (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  styles.guestIcon,
                  {backgroundColor: textClr + '10'},
                ]}>
                <Feather name="user" size={18} color={textClr} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Action bar row ── */}
      <View style={styles.actionRow}>
        {actions.map(action => {
          const active = selectedCategory === action.id;
          return (
            <TouchableOpacity
              key={action.id}
              style={styles.actionItem}
              onPress={() => handleActionPress(action.id)}
              activeOpacity={0.7}>
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor: active ? primary : 'transparent',
                    borderColor: active ? primary : textClr + '20',
                  },
                ]}>
                <Feather
                  name={action.icon as any}
                  size={19}
                  color={active ? '#FFFFFF' : textClr}
                />
              </View>
              <Text
                size={10}
                numberOfLines={1}
                style={{
                  color: active ? primary : textClr,
                  marginTop: 5,
                  textAlign: 'center',
                  fontFamily: active ? 'OpenSans-Bold' : 'OpenSans-Regular',
                }}>
                {action.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  /* ── Header row */
  headerRow: {
    height: HEADER_ROW_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  logoWrap: {
    flex: 1,
    paddingRight: 8,
  },
  logo: {
    height: 38,
    width: 150,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'OpenSans-Bold',
    zIndex: 1,
  },
  guestIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ── Action row */
  actionRow: {
    height: ACTION_ROW_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingBottom: 10,
  },
  actionItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});

export default QuickActionBar;
