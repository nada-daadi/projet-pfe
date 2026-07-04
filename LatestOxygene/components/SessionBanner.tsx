import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  DeviceEventEmitter,
  Dimensions,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';

const {width} = Dimensions.get('window');

// ─── Brand colours ────────────────────────────────────────────────────────────
const NAVY = '#0B1F3A';
const RED = '#E63946';
const WHITE = '#FFFFFF';

const SessionBanner = () => {
  const [visible, setVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-120)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener('show_session_expired', () => {
      showBanner();
    });

    return () => {
      listener.remove();
    };
  }, []);

  const showBanner = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setVisible(true);

    // Slide + fade in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: Platform.OS === 'ios' ? 50 : 20,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss after 5 seconds
    timeoutRef.current = setTimeout(() => {
      hideBanner();
    }, 5000);
  };

  const hideBanner = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -120,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
    });
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{translateY: slideAnim}],
          opacity: opacityAnim,
        },
      ]}>
      {/* Left accent bar */}
      <View style={styles.accentBar} />

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <FontAwesome name="exclamation-circle" size={18} color={RED} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Session expirée</Text>
          <Text style={styles.message}>
            Veuillez vous reconnecter pour continuer.
          </Text>
        </View>
        {/* Dismiss button */}
        <TouchableOpacity
          accessibilityRole="button"
          onPress={hideBanner}
          style={styles.closeBtn}>
          <FontAwesome name="times" size={14} color="rgba(255,255,255,0.55)" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    width: width - 24,
    backgroundColor: NAVY,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9999,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: RED,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(230,57,70,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: WHITE,
    fontSize: 13,
    fontFamily: 'OpenSans-Bold',
    lineHeight: 17,
    marginBottom: 2,
  },
  message: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontFamily: 'OpenSans-Regular',
    lineHeight: 16,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});

export default SessionBanner;
