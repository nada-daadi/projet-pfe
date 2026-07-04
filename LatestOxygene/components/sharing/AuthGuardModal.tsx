/**
 * AuthGuardModal.tsx
 *
 * A premium animated bottom-sheet modal that appears when a guest user
 * tries to use an auth-protected action (e.g. Share).
 *
 * Design language: Oxygène FM — Dark Navy (#0B1F3A) + Vivid Red (#E63946)
 * Inspired by Spotify / Medium premium modal patterns.
 */

import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {useTheme, useTranslation} from '../../hooks';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');
const SHEET_HEIGHT = 420;

// ─── Brand colours (kept local so the modal is self-contained) ───────────────
const NAVY = '#0B1F3A';
const RED = '#E63946';
const CARD_BG = '#122748';
const BORDER = '#1E3A5F';
const WHITE = '#FFFFFF';
const MUTED = '#8BA4C0';

// ─── Props ────────────────────────────────────────────────────────────────────

interface AuthGuardModalProps {
  visible: boolean;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const AuthGuardModal: React.FC<AuthGuardModalProps> = ({visible, onClose}) => {
  const navigation = useNavigation<any>();
  const {colors} = useTheme();
  const {t} = useTranslation();
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // ── Animation helpers ──────────────────────────────────────────────────────
  const slideIn = () => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 18,
        stiffness: 160,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const slideOut = (callback?: () => void) => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: SHEET_HEIGHT,
        duration: 260,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(callback);
  };

  useEffect(() => {
    if (visible) {
      slideIn();
    } else {
      slideAnim.setValue(SHEET_HEIGHT);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = () => slideOut(onClose);

  const handleLogin = () => {
    slideOut(() => {
      onClose();
      navigation.navigate('Login');
    });
  };

  const handleRegister = () => {
    slideOut(() => {
      onClose();
      navigation.navigate('Signup');
    });
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}>
      {/* ── Backdrop ────────────────────────────────────────────────────── */}
      <Animated.View style={[styles.backdrop, {opacity: opacityAnim}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
      </Animated.View>

      {/* ── Bottom Sheet ────────────────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{translateY: slideAnim}],
            backgroundColor: colors.card,
            borderColor: colors.light,
          },
        ]}>
        {/* Drag handle */}
        <View style={[styles.dragHandle, {backgroundColor: colors.light}]} />

        {/* Warning icon */}
        <View style={styles.iconWrapper}>
          <View style={styles.iconCircleOuter}>
            <View style={styles.iconCircleInner}>
              <FontAwesome name="lock" size={26} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, {color: colors.text}]}>
          {t('authGuard.title') || 'Partage réservé aux membres'}
        </Text>

        {/* Description */}
        <Text style={[styles.description, {color: colors.secondary}]}>
          {t('authGuard.description') || "Vous avez besoin d'un compte pour partager des articles et accéder aux fonctionnalités personnalisées d'Oxygène FM."}
        </Text>

        {/* Divider */}
        <View style={[styles.divider, {backgroundColor: colors.light}]} />

        <TouchableOpacity
          id="auth-guard-login-btn"
          activeOpacity={0.88}
          style={styles.loginBtn}
          onPress={handleLogin}>
          <FontAwesome name="sign-in" size={16} color="#FFFFFF" style={styles.btnIcon} />
          <Text style={styles.loginBtnText}>{t('common.login') || 'Se connecter'}</Text>
        </TouchableOpacity>

        {/* Register button */}
        <TouchableOpacity
          id="auth-guard-register-btn"
          activeOpacity={0.88}
          style={styles.registerBtn}
          onPress={handleRegister}>
          <FontAwesome name="user-plus" size={16} color={RED} style={styles.btnIcon} />
          <Text style={styles.registerBtnText}>{t('common.register') || 'Créer un compte'}</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          id="auth-guard-cancel-btn"
          activeOpacity={0.7}
          onPress={handleClose}
          style={styles.cancelBtn}>
          <Text style={[styles.cancelText, {color: colors.secondary}]}>{t('common.cancel') || 'Annuler'}</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 12, 24, 0.85)',
    zIndex: 9998,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: CARD_BG,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: BORDER,
    borderBottomWidth: 0,
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
    // Subtle top glow
    shadowColor: RED,
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 24,
    zIndex: 9999,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: BORDER,
    marginTop: 12,
    marginBottom: 20,
  },
  iconWrapper: {
    marginBottom: 20,
  },
  iconCircleOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(230, 57, 70, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: RED,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: RED,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontFamily: 'OpenSans-Bold',
    color: WHITE,
    textAlign: 'center',
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    fontFamily: 'OpenSans-Regular',
    color: 'rgba(255, 255, 255, 0.75)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: BORDER,
    marginBottom: 20,
  },
  loginBtn: {
    width: '100%',
    height: 52,
    backgroundColor: RED,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: RED,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  registerBtn: {
    width: '100%',
    height: 52,
    backgroundColor: 'transparent',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: RED,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  btnIcon: {
    marginRight: 10,
  },
  loginBtnText: {
    color: WHITE,
    fontSize: 15,
    fontFamily: 'OpenSans-Bold',
    letterSpacing: 0.3,
  },
  registerBtnText: {
    color: RED,
    fontSize: 15,
    fontFamily: 'OpenSans-Bold',
    letterSpacing: 0.3,
  },
  cancelBtn: {
    paddingVertical: 6,
  },
  cancelText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontFamily: 'OpenSans-SemiBold',
  },
});

export default AuthGuardModal;
