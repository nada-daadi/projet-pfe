import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  TouchableWithoutFeedback,
  StyleSheet,
  Dimensions,
  Animated,
  Platform,
  PanResponder,
} from 'react-native';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useTheme, useTranslation, useData } from '../hooks';
import { useDispatch, useSelector } from 'react-redux';
import * as liveActions from '../redux/actions/Language/index';
import Text from './Text';
import FullRadioPlayer from './FullRadioPlayer';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Constants for floating pill design
const MINI_PLAYER_HEIGHT = 60;
const MINI_PLAYER_MARGIN = 16;

interface MiniPlayerProps {
  bottomNavHeight?: number;
}

const MiniPlayer: React.FC<MiniPlayerProps> = ({ bottomNavHeight = 94 }) => {
  const { colors, sizes } = useTheme();
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const { isDark } = useData();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const liveChecker = useSelector((state: any) => state.languageReducer);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showFullPlayer, setShowFullPlayer] = useState(false);

  // Animated values for dragging - start at (0, 0) for default position
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [fadeAnim] = useState(new Animated.Value(1));
  const [scaleAnim] = useState(new Animated.Value(1));

  // Track interaction
  const isDragging = useRef(false);

  // Calculate bottom position (above nav bar)
  const bottomPosition = bottomNavHeight + 12;

  useEffect(() => {
    if (playing !== liveChecker.live) setPlaying(liveChecker.live);
    if (loading !== liveChecker.liveLoading) setLoading(liveChecker.liveLoading);
  }, [liveChecker]);

  // Animated pulsing effect for live indicator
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
  }, [playing, fadeAnim]);

  // Pan responder for dragging the mini player
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Detect dragging (any movement > 5px)
        const dx = Math.abs(gestureState.dx);
        const dy = Math.abs(gestureState.dy);
        if (dx > 5 || dy > 5) {
          isDragging.current = true;
          return true;
        }
        return false;
      },
      onPanResponderGrant: () => {
        // @ts-ignore
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
        pan.setValue({ x: 0, y: 0 });

        Animated.spring(scaleAnim, {
          toValue: 0.95,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gestureState) => {
        pan.flattenOffset();

        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: false,
        }).start();

        // Keep within screen bounds
        const maxX = SCREEN_WIDTH / 2 - MINI_PLAYER_MARGIN - ((SCREEN_WIDTH - MINI_PLAYER_MARGIN * 2) / 2);
        const minX = -SCREEN_WIDTH / 2 + MINI_PLAYER_MARGIN + ((SCREEN_WIDTH - MINI_PLAYER_MARGIN * 2) / 2);

        const maxY = SCREEN_HEIGHT - bottomPosition - MINI_PLAYER_HEIGHT - MINI_PLAYER_MARGIN;
        const minY = -(bottomPosition - MINI_PLAYER_MARGIN - insets.top);

        // @ts-ignore
        let newX = pan.x._value;
        // @ts-ignore
        let newY = pan.y._value;

        // Clamp values to keep on screen
        newX = Math.max(minX, Math.min(maxX, newX));
        newY = Math.max(minY, Math.min(maxY, newY));

        Animated.spring(pan, {
          toValue: { x: newX, y: newY },
          useNativeDriver: false,
          friction: 7,
        }).start();

        // Reset dragging flag after a short delay
        setTimeout(() => {
          isDragging.current = false;
        }, 100);
      },
    })
  ).current;

  const handlePlayPause = async () => {
    if (playing) {
      await dispatch(liveActions.live(false) as any);
    } else {
      await dispatch(liveActions.live(true) as any);
    }
  };

  const handleMiniPlayerTap = () => {
    // Ignore if user was dragging
    if (isDragging.current) {
      return;
    }

    // Single tap to expand
    setShowFullPlayer(true);
  };

  const handleCollapse = () => {
    setShowFullPlayer(false);
  };

  const pillBackgroundColor = isDark
    ? 'rgba(30, 30, 30, 0.95)'
    : 'rgba(255, 255, 255, 0.95)';

  const shadowColor = isDark ? '#000' : '#000';

  return (
    <>
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.container,
          {
            bottom: bottomPosition,

            transform: [
              { translateX: pan.x },
              { translateY: pan.y },
              { scale: scaleAnim },
            ],
          },
        ]}>
        <TouchableWithoutFeedback onPress={handleMiniPlayerTap}>
          <View
            style={[
              styles.pill,
              {
                backgroundColor: pillBackgroundColor,
                shadowColor: shadowColor,
              },
            ]}>
            {/* Glassmorphism effect for iOS */}
            {Platform.OS === 'ios' && (
              <BlurView
                intensity={isDark ? 80 : 60}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFillObject}
              />
            )}

            {/* Content Container */}
            <View style={styles.content}>
              {/* Album Art */}
              <View style={[styles.albumArt, { backgroundColor: colors.primary }]}>
                <FontAwesome name="microphone" size={20} color="white" />
              </View>

              {/* Track Info */}
              <View style={styles.trackInfo}>
                <View style={styles.liveRow}>
                  {playing && (
                    <Animated.View style={{ opacity: fadeAnim }}>
                      <FontAwesome
                        name="circle"
                        size={8}
                        color="#FF3B30"
                        style={styles.liveIndicator}
                      />
                    </Animated.View>
                  )}
                  <Text
                    style={[styles.liveText, { color: colors.text }] as any}
                    bold
                    size={12}>
                    {playing ? 'LIVE' : 'Radio Oxygène'}
                  </Text>
                </View>

              </View>

              {/* Play/Pause Button */}
              <TouchableWithoutFeedback onPress={handlePlayPause}>
                <View style={[styles.playButton, { backgroundColor: colors.primary }]}>
                  {loading ? (
                    <FontAwesome name="spinner" size={18} color="white" />
                  ) : (
                    <Ionicons
                      name={playing ? 'pause' : 'play'}
                      size={20}
                      color="white"
                      style={playing ? {} : { marginLeft: 2 }}
                    />
                  )}
                </View>
              </TouchableWithoutFeedback>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Animated.View>

      {/* Full Screen Player Modal */}
      <FullRadioPlayer visible={showFullPlayer} onClose={handleCollapse} />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: MINI_PLAYER_MARGIN,
    right: MINI_PLAYER_MARGIN,
    zIndex: 1000,
  },
  pill: {
    height: MINI_PLAYER_HEIGHT,
    width: '100%',
    borderRadius: MINI_PLAYER_HEIGHT / 2,
    overflow: 'hidden',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    height: '100%',
  },
  albumArt: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 12,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  liveIndicator: {
    marginRight: 6,
  },
  liveText: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  showName: {
    opacity: 0.7,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MiniPlayer;
