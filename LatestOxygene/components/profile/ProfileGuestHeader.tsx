import React, {useRef, useEffect} from 'react';
import {
  Animated,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import Text from '../Text';
import {useTheme, useTranslation, useData} from '../../hooks';

// ─── Brand tokens ──────────────────────────────────────────────────────────────
const NAVY = '#0B1F3A';
const RED = '#E63946';

interface ProfileGuestHeaderProps {
  onLogin: () => void;
  onRegister: () => void;
  onContinueAsGuest?: () => void;
}

const ProfileGuestHeader = ({
  onLogin,
  onRegister,
  onContinueAsGuest,
}: ProfileGuestHeaderProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {isDark} = useData();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(32)).current;
  const avatarScale = useRef(new Animated.Value(0.7)).current;
  const btnSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(fadeAnim, {toValue: 1, duration: 480, useNativeDriver: true}),
        Animated.spring(slideAnim, {toValue: 0, friction: 7, tension: 55, useNativeDriver: true}),
        Animated.spring(avatarScale, {toValue: 1, friction: 5, tension: 60, useNativeDriver: true}),
      ]),
      Animated.spring(btnSlide, {toValue: 0, friction: 7, tension: 55, useNativeDriver: true}),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {opacity: fadeAnim, transform: [{translateY: slideAnim}]},
      ]}>
      {/* Dark navy gradient background */}
      <LinearGradient
        colors={isDark ? [NAVY, '#0F2A4F', '#162E52'] : [colors.card, colors.background, colors.card]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
        borderRadius={28}
      />

      {/* Decorative blobs */}
      <View style={[styles.blob, {top: -30, right: -30, backgroundColor: isDark ? 'rgba(230,57,70,0.12)' : String(colors.primary) + '15'}]} />
      <View style={[styles.blobSmall, {bottom: 20, left: -20, backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}]} />

      {/* Avatar placeholder */}
      <Animated.View style={[styles.avatarShell, {transform: [{scale: avatarScale}]}]}>
        <LinearGradient
          colors={isDark ? ['rgba(230,57,70,0.3)', 'rgba(230,57,70,0.1)'] : [String(colors.primary) + '30', String(colors.primary) + '10']}
          style={styles.avatarBg}
          borderRadius={52}
        />
        <View style={[styles.avatarInner, {backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}]}>
          <FontAwesome name="user-circle-o" size={52} color={isDark ? "rgba(255,255,255,0.7)" : colors.primary} />
        </View>
      </Animated.View>

      {/* Wave decoration */}
      <View style={styles.waveRow}>
        {[6, 14, 22, 10, 28, 18, 24, 8, 18, 30].map((h, i) => (
          <View
            key={i}
            style={[
              styles.waveBar,
              {height: h, backgroundColor: i % 3 === 0 ? colors.primary : (isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.15)')},
            ]}
          />
        ))}
      </View>

      {/* Title */}
      <Text style={[styles.title, {color: isDark ? '#FFFFFF' : colors.text}]}>
        {t('common.welcomeGuest') || 'Welcome to Oxygène FM'}
      </Text>

      {/* Subtitle */}
      <Text style={[styles.subtitle, {color: isDark ? 'rgba(255,255,255,0.55)' : colors.secondary}]}>
        {t('common.guestSubtitle') ||
          'Create an account to personalize your experience, save favorites, comment on articles, and access intelligent features.'}
      </Text>

      {/* CTA Buttons */}
      <Animated.View style={[styles.btnGroup, {transform: [{translateY: btnSlide}]}]}>
        {/* Login */}
        <TouchableOpacity
          activeOpacity={0.86}
          accessibilityRole="button"
          onPress={onLogin}
          style={styles.loginBtn}>
          <LinearGradient
            colors={[colors.primary, isDark ? '#c0222e' : colors.primary]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={StyleSheet.absoluteFill}
            borderRadius={16}
          />
          <FontAwesome name="sign-in" size={16} color="#FFFFFF" />
          <Text style={[styles.loginBtnText, {color: '#FFFFFF'}]}>
            {t('common.login') || 'Login'}
          </Text>
        </TouchableOpacity>

        {/* Register */}
        <TouchableOpacity
          activeOpacity={0.86}
          accessibilityRole="button"
          onPress={onRegister}
          style={[styles.registerBtn, {
            backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'transparent',
            borderColor: isDark ? 'rgba(255,255,255,0.22)' : colors.primary
          }]}>
          <FontAwesome5 name="user-plus" size={14} color={colors.primary} />
          <Text style={[styles.registerBtnText, {color: colors.primary}]}>
            {t('common.register') || 'Create Account'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Continue as guest */}
      {onContinueAsGuest ? (
        <TouchableOpacity
          activeOpacity={0.7}
          accessibilityRole="button"
          onPress={onContinueAsGuest}
          style={styles.guestLink}>
          <Text style={[styles.guestLinkText, {color: isDark ? 'rgba(255,255,255,0.45)' : colors.secondary}]}>
            {t('common.continueAsGuest') || 'Continue as Guest'}
          </Text>
          <FontAwesome name="angle-right" size={12} color={isDark ? "rgba(255,255,255,0.45)" : colors.secondary} />
        </TouchableOpacity>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: NAVY,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 10,
  },
  blob: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(230,57,70,0.12)',
  },
  blobSmall: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  avatarShell: {
    width: 104,
    height: 104,
    marginBottom: 14,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 52,
  },
  avatarInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 16,
  },
  waveBar: {
    width: 4,
    borderRadius: 3,
    opacity: 0.85,
  },
  title: {
    fontSize: 22,
    fontFamily: 'OpenSans-ExtraBold',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'OpenSans-Regular',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
    marginBottom: 24,
  },
  btnGroup: {
    width: '100%',
    gap: 12,
  },
  loginBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
    shadowColor: RED,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'OpenSans-Bold',
  },
  registerBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  registerBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'OpenSans-SemiBold',
  },
  guestLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
    paddingVertical: 6,
  },
  guestLinkText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontFamily: 'OpenSans-Regular',
  },
});

export default ProfileGuestHeader;
