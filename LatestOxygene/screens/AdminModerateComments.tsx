import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { FontAwesome5, FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import { useTheme, useTranslation } from '../hooks';
import api from '../redux/services/api';

const RED = '#E63946';
const GREEN = '#2D6A4F';

export default function AdminModerateComments() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');

  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPending = useCallback(async (reset = false) => {
    if (loading) return;
    setLoading(true);
    const targetPage = reset ? 1 : page;
    try {
      const response = await api.get('/api/comments/admin/pending-review', {
        params: { page: targetPage, page_size: 20 },
      });
      const { comments: fetched, has_more } = response.data;
      setComments(prev => {
        if (reset) return fetched;
        const seen = new Set(prev.map((c: any) => c.id));
        return [...prev, ...fetched.filter((c: any) => !seen.has(c.id))];
      });
      setHasMore(has_more);
      if (has_more) setPage(targetPage + 1);
    } catch (error) {
      console.warn('Failed to fetch pending comments', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, loading]);

  useEffect(() => {
    fetchPending(true);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPending(true);
  };

  const handleAction = async (commentId: string, approve: boolean) => {
    try {
      await api.post(`/api/comments/admin/${commentId}/override`, { approve });
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (error) {
      Alert.alert('Error', 'Failed to update comment status');
    }
  };

  const handleUnban = async (userId: string) => {
    try {
      await api.post(`/api/admin/users/${userId}/unban`);
      Alert.alert('Success', 'User unbanned');
    } catch (error) {
      Alert.alert('Error', 'Failed to unban user');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.light }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.username, { color: colors.text }]}>{item.username}</Text>
        <Text style={[styles.time, { color: colors.secondary }]}>
          {new Date(item.created_at).toLocaleString()}
        </Text>
      </View>
      
      <Text style={[styles.content, { color: colors.text }]}>{item.content}</Text>
      
      <View style={styles.metaRow}>
        <Text style={[styles.metaText, { color: colors.secondary }]}>Score: {item.toxicity_score?.toFixed(2)}</Text>
        <Text style={[styles.metaText, { color: colors.secondary }]}>Category: {item.moderation_category}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: GREEN }]}
          onPress={() => handleAction(item.id, true)}>
          <FontAwesome name="check" size={14} color="#fff" />
          <Text style={styles.btnText}>Approve</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: RED }]}
          onPress={() => handleAction(item.id, false)}>
          <FontAwesome name="times" size={14} color="#fff" />
          <Text style={styles.btnText}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: colors.light }]}
          onPress={() => handleUnban(item.user_id)}>
          <FontAwesome5 name="user-check" size={14} color={colors.text} />
          <Text style={[styles.btnText, { color: colors.text }]}>Unban</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14), backgroundColor: colors.card, borderBottomColor: colors.light }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={styles.backBtn}>
          <FontAwesome5 name="chevron-left" size={20} color={String(colors.text)} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Moderate Comments</Text>
        <View style={styles.backBtn} />
      </View>

      <FlatList
        data={comments}
        keyExtractor={(item) => `mod_${item.id}`}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        onEndReached={() => hasMore && fetchPending()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading && !refreshing ? <ActivityIndicator style={{ margin: 20 }} /> : null}
        ListEmptyComponent={!loading ? <Text style={[styles.empty, { color: colors.secondary }]}>No pending comments</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'OpenSans-Bold', fontSize: 18 },
  list: { padding: 16 },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  username: { fontFamily: 'OpenSans-Bold', fontSize: 14 },
  time: { fontFamily: 'OpenSans-Regular', fontSize: 12 },
  content: { fontFamily: 'OpenSans-Regular', fontSize: 15, marginBottom: 12 },
  metaRow: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  metaText: { fontFamily: 'OpenSans-SemiBold', fontSize: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  btnText: { color: '#fff', fontFamily: 'OpenSans-Bold', fontSize: 13 },
  empty: { textAlign: 'center', marginTop: 40, fontFamily: 'OpenSans-Regular' },
});
