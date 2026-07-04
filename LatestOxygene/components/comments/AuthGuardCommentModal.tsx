/**
 * AuthGuardCommentModal.tsx
 *
 * Same premium bottom-sheet pattern as AuthGuardModal (sharing) but with
 * comment-specific copy and a chat bubble icon.
 * Design: Dark Navy (#0B1F3A) + Vivid Red (#E63946) — Oxygène FM brand.
 */

import React, { useEffect, useRef } from 'react';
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
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../hooks';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = 420;

const RED = '#E63946';

type AuthGuardMode = 'comment' | 'rating';

interface AuthGuardCommentModalProps {
  visible: boolean;
  onClose: () => void;
  mode?: AuthGuardMode;
}

const MODAL_CONTENT: Record<AuthGuardMode, { icon: string; title: string; description: string }> = {
  comment: {
    icon: 'comment',
    title: 'Rejoignez la conversation',
    description: 'Créez un compte pour commenter et interagir avec la communauté Oxygène FM.',
  },
  rating: {
    icon: 'star',
    title: 'Évaluez cet article',
    description: 'Connectez-vous pour noter cet article et partager votre avis.',
  },
};

const AuthGuardCommentModal: React.FC<AuthGuardCommentModalProps> = ({
  visible,
  onClose,
  mode = 'comment',
}) => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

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
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{ translateY: slideAnim }],
            backgroundColor: colors.card,
            borderColor: colors.light,
          },
        ]}>
        {/* Drag handle */}
        <View style={[styles.dragHandle, { backgroundColor: colors.light }]} />

        {/* Icon */}
        <View style={styles.iconWrapper}>
          <View style={styles.iconCircleOuter}>
            <View style={styles.iconCircleInner}>
              <FontAwesome name={MODAL_CONTENT[mode].icon as any} size={26} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>
          {MODAL_CONTENT[mode].title}
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: colors.secondary }]}>
          {MODAL_CONTENT[mode].description}
        </Text>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.light }]} />

        {/* Login */}
        <TouchableOpacity
          id="auth-guard-comment-login-btn"
          activeOpacity={0.88}
          style={styles.loginBtn}
          onPress={handleLogin}>
          <FontAwesome name="sign-in" size={16} color="#FFFFFF" style={styles.btnIcon} />
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>

        {/* Register */}
        <TouchableOpacity
          id="auth-guard-comment-register-btn"
          activeOpacity={0.88}
          style={styles.registerBtn}
          onPress={handleRegister}>
          <FontAwesome name="user-plus" size={16} color={RED} style={styles.btnIcon} />
          <Text style={styles.registerBtnText}>Créer un compte</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          id="auth-guard-comment-cancel-btn"
          activeOpacity={0.7}
          onPress={handleClose}
          style={styles.cancelBtn}>
          <Text style={[styles.cancelText, { color: colors.secondary }]}>Annuler</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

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
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
    shadowColor: RED,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 24,
    zIndex: 9999,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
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
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontFamily: 'OpenSans-Bold',
    textAlign: 'center',
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    fontFamily: 'OpenSans-Regular',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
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
    shadowOffset: { width: 0, height: 4 },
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
    color: '#FFFFFF',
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
    fontSize: 14,
    fontFamily: 'OpenSans-SemiBold',
  },
});

export default AuthGuardCommentModal;
