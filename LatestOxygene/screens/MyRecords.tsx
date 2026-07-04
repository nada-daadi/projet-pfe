import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { FontAwesome, Feather } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import moment from 'moment';

import { Text } from '@/components';
import { useTheme, useTranslation } from '@/hooks';
import api from '@/redux/services/api';

export default function MyRecords() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const translation = useTranslation();
  const t = translation?.t ?? (() => '');

  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const limit = 20;

  // Audio Playback — use a ref so cleanup always sees the latest Sound
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioPlayerRef = useRef<Audio.Sound | null>(null);

  // Stop audio whenever the screen loses focus (e.g. navigating back to Profile)
  useFocusEffect(
    useCallback(() => {
      return () => {
        // This runs when the screen goes out of focus
        if (audioPlayerRef.current) {
          audioPlayerRef.current.stopAsync().catch(() => {});
          audioPlayerRef.current.unloadAsync().catch(() => {});
          audioPlayerRef.current = null;
          setPlayingId(null);
        }
      };
    }, [])
  );

  useEffect(() => {
    fetchRecords(true);
    return () => {
      // Final unmount cleanup
      if (audioPlayerRef.current) {
        audioPlayerRef.current.unloadAsync().catch(() => {});
        audioPlayerRef.current = null;
      }
    };
  }, []);

  const fetchRecords = async (reset = false) => {
    if (!reset && (!hasMore || loading)) return;

    if (reset) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const currentSkip = reset ? 0 : skip;
      const { data } = await api.get('/api/records/me', {
        params: { skip: currentSkip, limit },
      });

      const newRecords = data.items || [];
      if (reset) {
        setRecords(newRecords);
      } else {
        setRecords((prev) => [...prev, ...newRecords]);
      }

      setSkip(currentSkip + newRecords.length);
      setHasMore(newRecords.length === limit);
    } catch (error: any) {
      console.error('Error fetching records:', error);
      if (error.response?.status === 401) {
        navigation.goBack();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handlePlayPause = async (record: any) => {
    try {
      // If tapping the currently playing audio
      if (playingId === record.id) {
        if (audioPlayerRef.current) {
          const status = await audioPlayerRef.current.getStatusAsync();
          if (status.isLoaded && status.isPlaying) {
            await audioPlayerRef.current.pauseAsync();
            setPlayingId(null);
          } else {
            await audioPlayerRef.current.playAsync();
            setPlayingId(record.id);
          }
        }
        return;
      }

      // If playing another audio, stop it first
      if (audioPlayerRef.current) {
        await audioPlayerRef.current.unloadAsync();
        audioPlayerRef.current = null;
      }

      // Load new audio
      const { sound } = await Audio.Sound.createAsync(
        { uri: record.file_url },
        { shouldPlay: true }
      );

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
          audioPlayerRef.current = null;
        }
      });

      audioPlayerRef.current = sound;
      setPlayingId(record.id);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isPlaying = playingId === item.id;
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.light }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.sourceBadge, { backgroundColor: colors.primary + '20' }]}>
            <FontAwesome
              name={item.source === 'recording' ? 'microphone' : 'upload'}
              size={12}
              color={colors.primary}
            />
            <Text style={[styles.sourceText, { color: colors.primary }]}>
              {item.source === 'recording' ? t('recording.vocalRecord') : t('recording.importedFile')}
            </Text>
          </View>
          <Text style={[styles.dateText, { color: colors.secondary }]}>
            {moment(item.created_at).format('DD MMM YYYY, HH:mm')}
          </Text>
        </View>

        <View style={styles.cardBody}>
          <TouchableOpacity
            style={[styles.playBtn, { backgroundColor: isPlaying ? '#E63946' : colors.primary }]}
            onPress={() => handlePlayPause(item)}
            activeOpacity={0.8}>
            <FontAwesome
              name={isPlaying ? 'pause' : 'play'}
              size={16}
              color="#FFFFFF"
              style={!isPlaying ? { marginLeft: 4 } : undefined}
            />
          </TouchableOpacity>

          <View style={styles.audioInfo}>
            <Text style={[styles.audioTitle, { color: colors.text }]} numberOfLines={1}>
              {item.original_filename || t('recording.vocalMessage')}
            </Text>
            {item.duration_seconds && (
              <Text style={[styles.audioDuration, { color: colors.secondary }]}>
                {Math.floor(item.duration_seconds)} sec
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading || refreshing) return null;
    return (
      <View style={styles.emptyContainer}>
        <FontAwesome name="microphone-slash" size={48} color={colors.secondary} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('recording.noRecords')}</Text>
        <Text style={[styles.emptyText, { color: colors.secondary }]}>
          {t('recording.noRecordsDesc')}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.light,
            paddingTop: Math.max(insets.top, 12),
          },
        ]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <FontAwesome name="angle-left" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t('profile.records') || 'Mes enregistrements'}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        onEndReached={() => fetchRecords()}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchRecords(true)} tintColor={colors.primary} />
        }
        ListFooterComponent={
          loading && !refreshing ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    zIndex: 10,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'OpenSans-Bold',
  },
  listContent: {
    padding: 20,
    flexGrow: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EEF9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sourceText: {
    fontSize: 11,
    fontFamily: 'OpenSans-SemiBold',
    color: '#5B7FD4',
    marginLeft: 6,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'OpenSans-Regular',
    color: '#9CA3AF',
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  audioInfo: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 15,
    fontFamily: 'OpenSans-SemiBold',
    marginBottom: 4,
  },
  audioDuration: {
    fontSize: 13,
    fontFamily: 'OpenSans-Regular',
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'OpenSans-Bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'OpenSans-Regular',
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
