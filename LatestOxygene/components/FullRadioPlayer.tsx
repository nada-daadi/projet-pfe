import React, { useEffect, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Modal,
  StatusBar,
  Platform,
} from 'react-native';
import { FontAwesome, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTheme, useTranslation } from '../hooks';
import { useDispatch, useSelector } from 'react-redux';
import * as liveActions from '../redux/actions/Language/index';
import Text from './Text';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FullRadioPlayerProps {
  visible: boolean;
  onClose: () => void;
}

const FullRadioPlayer: React.FC<FullRadioPlayerProps> = ({ visible, onClose }) => {
  const { colors, sizes } = useTheme();
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const liveChecker = useSelector((state: any) => state.languageReducer);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slideAnim] = useState(new Animated.Value(SCREEN_HEIGHT));
  const [fadeAnim] = useState(new Animated.Value(1));
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (playing !== liveChecker.live) setPlaying(liveChecker.live);
    if (loading !== liveChecker.liveLoading) setLoading(liveChecker.liveLoading);
  }, [liveChecker]);

  // Slide animation when modal opens/closes
  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 25,
        stiffness: 150,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  // Pulsing animation for live indicator
  useEffect(() => {
    if (playing) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 0.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [playing]);

  // Pulse animation for album art
  useEffect(() => {
    if (playing) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [playing]);

  const handlePlayPause = async () => {
    if (playing) {
      await dispatch(liveActions.live(false) as any);
    } else {
      await dispatch(liveActions.live(true) as any);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Animated.View
        style={[
          styles.modalContainer,
          { transform: [{ translateY: slideAnim }] },
        ]}>
        <LinearGradient
          colors={[colors.primary, colors.secondary || colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Background blur effect */}
        {Platform.OS === 'ios' && (
          <BlurView
            intensity={20}
            tint="dark"
            style={StyleSheet.absoluteFillObject}
          />
        )}

        {/* Header with close button */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="chevron-down" size={32} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerText} bold size={14}>
            NOW PLAYING
          </Text>
        </View>

        {/* Main content */}
        <View style={styles.content}>
          {/* Album Art */}
          <Animated.View
            style={[
              styles.albumArtContainer,
              { transform: [{ scale: pulseAnim }] },
            ]}>
            <View style={[styles.albumArt, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <FontAwesome name="microphone" size={80} color="white" />

              {/* Animated circles for visual effect */}
              {playing && (
                <>
                  <Animated.View
                    style={[
                      styles.visualCircle,
                      {
                        opacity: fadeAnim,
                        transform: [{ scale: Animated.multiply(fadeAnim, 1.2) }],
                      },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.visualCircle,
                      styles.visualCircle2,
                      {
                        opacity: fadeAnim,
                        transform: [{ scale: Animated.multiply(fadeAnim, 1.4) }],
                      },
                    ]}
                  />
                </>
              )}
            </View>
          </Animated.View>

          {/* Track Info */}
          <View style={styles.trackInfoContainer}>
            <View style={styles.liveRow}>
              {playing && (
                <Animated.View style={{ opacity: fadeAnim }}>
                  <FontAwesome
                    name="circle"
                    size={12}
                    color="#FF3B30"
                    style={styles.liveIndicator}
                  />
                </Animated.View>
              )}
              <Text style={styles.liveText} bold size={14}>
                {playing ? 'LIVE' : 'OFFLINE'}
              </Text>
            </View>
            <Text style={styles.radioName} bold size={28}>
              Radio Oxygène
            </Text>
            <Text style={styles.subtitle} size={16}>
              {playing ? 'Broadcasting Live' : 'Tap play to listen'}
            </Text>
          </View>

          {/* Control Buttons */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={handlePlayPause}
              disabled={loading}>
              {loading ? (
                <FontAwesome name="spinner" size={40} color="white" />
              ) : (
                <Ionicons
                  name={playing ? 'pause-circle' : 'play-circle'}
                  size={80}
                  color="white"
                />
              )}
            </TouchableOpacity>
          </View>

          {/* Additional Info */}
          <View style={styles.additionalInfo}>
            <View style={styles.infoRow}>
              <FontAwesome5 name="broadcast-tower" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoText} size={14}>
                FM 100.5
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="location" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoText} size={14}>
                Tunisia
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    alignSelf: 'flex-start',
    padding: 8,
  },
  headerText: {
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 2,
    marginTop: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  albumArtContainer: {
    marginBottom: 40,
  },
  albumArt: {
    width: SCREEN_WIDTH * 0.65,
    height: SCREEN_WIDTH * 0.65,
    borderRadius: SCREEN_WIDTH * 0.325,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 20,
  },
  visualCircle: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.65,
    height: SCREEN_WIDTH * 0.65,
    borderRadius: SCREEN_WIDTH * 0.325,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  visualCircle2: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  trackInfoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  liveIndicator: {
    marginRight: 8,
  },
  liveText: {
    color: 'white',
    letterSpacing: 2,
  },
  radioName: {
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  additionalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    color: 'rgba(255,255,255,0.8)',
  },
});

export default FullRadioPlayer;
