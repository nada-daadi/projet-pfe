/**
 * AudioPlayerModal — streams and controls Edge-TTS generated audio.
 *
 * Features:
 *  • Play / Pause / Stop
 *  • Animated progress bar
 *  • Loading state while audio loads
 *  • Error state with retry
 *  • Auto-dismiss on finish
 *  • Uses expo-av Audio API
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '..';
import { useTheme } from '../../hooks';

interface Props {
  visible: boolean;
  onClose: () => void;
  audioUrl: string | null;
  title: string;
  estimatedDuration: number | null; // seconds
  loading: boolean;                  // true while backend generates audio
  error: string | null;
  onRetry?: () => void;
  cached?: boolean;
}

const AudioPlayerModal: React.FC<Props> = ({
  visible,
  onClose,
  audioUrl,
  title,
  estimatedDuration,
  loading,
  error,
  onRetry,
  cached = false,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const soundRef = useRef<Audio.Sound | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [playerState, setPlayerState] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'finished'>('idle');
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState((estimatedDuration ?? 0) * 1000);

  // ── Load & play audio when URL arrives ───────────────────────────────────

  const loadAndPlay = useCallback(async (url: string) => {
    try {
      setPlayerState('loading');

      // Unload any previous sound
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true },
        (status: AVPlaybackStatus) => {
          if (!status.isLoaded) return;

          setPositionMs(status.positionMillis);
          if (status.durationMillis) {
            setDurationMs(status.durationMillis);
          }

          if (status.isPlaying) {
            setPlayerState('playing');
          }

          if (status.didJustFinish) {
            setPlayerState('finished');
            progressAnim.setValue(1);
          }
        },
      );

      soundRef.current = sound;
    } catch (e) {
      console.error('Audio load error', e);
      setPlayerState('idle');
    }
  }, [progressAnim]);

  useEffect(() => {
    if (visible && audioUrl && !loading && !error) {
      loadAndPlay(audioUrl);
    }
  }, [visible, audioUrl, loading, error, loadAndPlay]);

  // Animate progress bar
  useEffect(() => {
    if (durationMs > 0) {
      const progress = positionMs / durationMs;
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [positionMs, durationMs, progressAnim]);

  // Cleanup on close
  useEffect(() => {
    if (!visible) {
      soundRef.current?.stopAsync();
      soundRef.current?.unloadAsync();
      soundRef.current = null;
      setPlayerState('idle');
      setPositionMs(0);
      progressAnim.setValue(0);
    }
  }, [visible, progressAnim]);

  // ── Controls ──────────────────────────────────────────────────────────────

  const handlePlayPause = async () => {
    if (!soundRef.current) return;
    if (playerState === 'playing') {
      await soundRef.current.pauseAsync();
      setPlayerState('paused');
    } else if (playerState === 'paused') {
      await soundRef.current.playAsync();
      setPlayerState('playing');
    } else if (playerState === 'finished' && audioUrl) {
      await loadAndPlay(audioUrl);
    }
  };

  const handleStop = async () => {
    if (!soundRef.current) return;
    await soundRef.current.stopAsync();
    setPlayerState('idle');
    setPositionMs(0);
    progressAnim.setValue(0);
  };

  // ── Time formatting ───────────────────────────────────────────────────────

  const formatTime = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const playIcon = (() => {
    if (playerState === 'loading') return 'spinner';
    if (playerState === 'playing') return 'pause';
    if (playerState === 'finished') return 'repeat';
    return 'play';
  })();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        {/* ── Drag handle ─── */}
        <View style={[styles.handle, { backgroundColor: colors.light }]} />

        {/* ── Header ─── */}
        <View style={styles.header}>
          <View style={[styles.iconBadge, { backgroundColor: '#E63946' }]}>
            <FontAwesome name="volume-up" size={14} color="#FFFFFF" />
          </View>
          <Text
            bold
            size={15}
            color={colors.text}
            style={{ flex: 1, marginHorizontal: 10 }}
            numberOfLines={1}
          >
            {title}
          </Text>
          {cached && (
            <View style={[styles.cachedBadge, { borderColor: colors.light }]}>
              <FontAwesome name="bolt" size={9} color={colors.secondary} />
            </View>
          )}
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[styles.closeBtn, { backgroundColor: colors.background }]}
          >
            <FontAwesome name="times" size={13} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* ── Loading ─── */}
        {(loading || playerState === 'loading') && !error ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#E63946" />
            <Text size={13} color={colors.secondary} style={{ marginTop: 14 }}>
              {loading ? 'جارٍ إنشاء الصوت…' : 'جارٍ تحميل الصوت…'}
            </Text>
          </View>
        ) : error ? (
          /* ── Error ─── */
          <View style={styles.center}>
            <FontAwesome name="exclamation-circle" size={38} color="#E63946" />
            <Text
              size={13}
              color={colors.secondary}
              style={{ marginTop: 12, textAlign: 'center', lineHeight: 20 }}
            >
              {error}
            </Text>
            {onRetry && (
              <TouchableOpacity
                onPress={onRetry}
                style={[styles.retryBtn, { backgroundColor: '#E63946' }]}
              >
                <Text bold size={13} color="#FFFFFF">
                  إعادة المحاولة
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          /* ── Player ─── */
          <View style={styles.player}>
            {/* Progress bar */}
            <View style={[styles.progressTrack, { backgroundColor: colors.light }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: '#E63946',
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>

            {/* Time labels */}
            <View style={styles.timeRow}>
              <Text size={11} color={colors.secondary}>
                {formatTime(positionMs)}
              </Text>
              <Text size={11} color={colors.secondary}>
                {formatTime(durationMs)}
              </Text>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              {/* Stop */}
              <TouchableOpacity
                onPress={handleStop}
                style={[styles.ctrlBtn, { backgroundColor: colors.background }]}
              >
                <FontAwesome name="stop" size={16} color={colors.secondary} />
              </TouchableOpacity>

              {/* Play / Pause / Replay */}
              <TouchableOpacity
                onPress={handlePlayPause}
                style={[styles.mainCtrlBtn, { backgroundColor: '#E63946' }]}
              >
                {playerState === 'loading' ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <FontAwesome name={playIcon as any} size={22} color="#FFFFFF" />
                )}
              </TouchableOpacity>

              {/* Placeholder right button — reserved for skip */}
              <View style={[styles.ctrlBtn, { backgroundColor: 'transparent' }]} />
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cachedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  player: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 20,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainCtrlBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E63946',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
});

export default AudioPlayerModal;
