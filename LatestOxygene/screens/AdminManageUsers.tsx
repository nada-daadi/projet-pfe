/**
 * AdminManageUsers.tsx
 *
 * Two-tab admin screen:
 *  - Tab 1: All Users
 *  - Tab 2: Banned Users (with Unban action)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome5, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme, useData } from '../hooks';
import api from '../redux/services/api';

// ─── Palette ─────────────────────────────────────────────────────────────────
const RED = '#E63946';
const BLUE = '#1A6B9A';
const GREEN = '#2D6A4F';

const AVATAR_GRADIENTS = [
  ['#E63946', '#C1121F'],
  ['#1A6B9A', '#0B4F72'],
  ['#2D6A4F', '#1B4332'],
  ['#6D3B8C', '#4A2B6E'],
  ['#D4A017', '#9B7613'],
];

function pickGradientColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length][0];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

// ─── Types ───────────────────────────────────────────────────────────────────
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  is_banned: boolean;
  ban_reason?: string;
  warning_count: number;
  created_at: string;
  avatar_url?: string;
}

// ─── User Card ───────────────────────────────────────────────────────────────
const UserCard: React.FC<{
  user: User;
  showUnban?: boolean;
  onUnban?: (user: User) => void;
  colors: any;
  isDark: boolean;
}> = ({ user, showUnban, onUnban, colors, isDark }) => {
  const avatarColor = pickGradientColor(user.name || 'U');
  const initials = getInitials(user.name || 'U');
  const joinDate = new Date(user.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <View style={[
      styles.card,
      { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF', borderColor: colors.light },
    ]}>
      {/* Left: Avatar */}
      <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      {/* Center: info */}
      <View style={styles.cardBody}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {user.name}
          </Text>
          {user.role === 'admin' && (
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>Admin</Text>
            </View>
          )}
          {user.is_banned && (
            <View style={styles.bannedBadge}>
              <Text style={styles.bannedBadgeText}>Banni</Text>
            </View>
          )}
        </View>

        <Text style={[styles.email, { color: colors.secondary }]} numberOfLines={1}>
          {user.email}
        </Text>

        <View style={styles.metaRow}>
          <Feather name="calendar" size={11} color={colors.secondary} />
          <Text style={[styles.metaText, { color: colors.secondary }]}>{joinDate}</Text>
          {user.warning_count > 0 && (
            <>
              <Feather name="alert-triangle" size={11} color="#F59E0B" style={{ marginLeft: 10 }} />
              <Text style={[styles.metaText, { color: '#F59E0B' }]}>
                {user.warning_count} avertissement{user.warning_count > 1 ? 's' : ''}
              </Text>
            </>
          )}
        </View>

        {user.is_banned && user.ban_reason ? (
          <Text style={styles.banReason} numberOfLines={2}>
            Raison: {user.ban_reason}
          </Text>
        ) : null}
      </View>

      {/* Right: Unban button */}
      {showUnban && onUnban && (
        <TouchableOpacity
          style={styles.unbanBtn}
          onPress={() => onUnban(user)}
          activeOpacity={0.75}>
          <FontAwesome5 name="user-check" size={13} color="#FFFFFF" />
          <Text style={styles.unbanText}>Débannir</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// ─── Empty State ─────────────────────────────────────────────────────────────
const EmptyState: React.FC<{ label: string; icon: string; colors: any }> = ({ label, icon, colors }) => (
  <View style={styles.emptyContainer}>
    <FontAwesome5 name={icon} size={40} color={colors.secondary} style={{ marginBottom: 12, opacity: 0.4 }} />
    <Text style={[styles.emptyText, { color: colors.secondary }]}>{label}</Text>
  </View>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function AdminManageUsers() {
  const { colors } = useTheme();
  const { isDark } = useData();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<0 | 1>(0);
  const tabAnim = useRef(new Animated.Value(0)).current;

  // All Users state
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allLoading, setAllLoading] = useState(false);
  const [allRefreshing, setAllRefreshing] = useState(false);
  const [allPage, setAllPage] = useState(1);
  const [allHasMore, setAllHasMore] = useState(true);

  // Banned Users state
  const [bannedUsers, setBannedUsers] = useState<User[]>([]);
  const [bannedLoading, setBannedLoading] = useState(false);
  const [bannedRefreshing, setBannedRefreshing] = useState(false);
  const [bannedPage, setBannedPage] = useState(1);
  const [bannedHasMore, setBannedHasMore] = useState(true);

  // ── Tab animation ────────────────────────────────────────────────────────
  const switchTab = (idx: 0 | 1) => {
    setActiveTab(idx);
    Animated.spring(tabAnim, {
      toValue: idx,
      useNativeDriver: false,
      friction: 8,
      tension: 80,
    }).start();
  };

  // ── Fetch All Users ──────────────────────────────────────────────────────
  const fetchAllUsers = useCallback(async (reset = false) => {
    if (allLoading && !reset) return;
    setAllLoading(true);
    const page = reset ? 1 : allPage;
    try {
      const { data } = await api.get('/api/admin/users', { params: { page, page_size: 30 } });
      const fetched: User[] = data;
      setAllUsers(prev => {
        if (reset) return fetched;
        const seen = new Set(prev.map(u => u.id));
        return [...prev, ...fetched.filter(u => !seen.has(u.id))];
      });
      setAllHasMore(fetched.length === 30);
      if (!reset) setAllPage(p => p + 1);
      else setAllPage(2);
    } catch (e) {
      console.warn('Failed to load users', e);
    } finally {
      setAllLoading(false);
      setAllRefreshing(false);
    }
  }, [allPage, allLoading]);

  // ── Fetch Banned Users ───────────────────────────────────────────────────
  const fetchBannedUsers = useCallback(async (reset = false) => {
    if (bannedLoading && !reset) return;
    setBannedLoading(true);
    const page = reset ? 1 : bannedPage;
    try {
      const { data } = await api.get('/api/admin/users/banned', { params: { page, page_size: 30 } });
      const fetched: User[] = data;
      setBannedUsers(prev => {
        if (reset) return fetched;
        const seen = new Set(prev.map(u => u.id));
        return [...prev, ...fetched.filter(u => !seen.has(u.id))];
      });
      setBannedHasMore(fetched.length === 30);
      if (!reset) setBannedPage(p => p + 1);
      else setBannedPage(2);
    } catch (e) {
      console.warn('Failed to load banned users', e);
    } finally {
      setBannedLoading(false);
      setBannedRefreshing(false);
    }
  }, [bannedPage, bannedLoading]);

  useEffect(() => { fetchAllUsers(true); }, []);
  useEffect(() => { if (activeTab === 1) fetchBannedUsers(true); }, [activeTab]);

  // ── Unban ────────────────────────────────────────────────────────────────
  const handleUnban = (user: User) => {
    Alert.alert(
      'Débannir l\'utilisateur',
      `Voulez-vous vraiment débannir ${user.name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Débannir',
          style: 'default',
          onPress: async () => {
            try {
              await api.post(`/api/admin/users/${user.id}/unban`);
              // Remove from banned list
              setBannedUsers(prev => prev.filter(u => u.id !== user.id));
              // Update in all users list
              setAllUsers(prev =>
                prev.map(u => u.id === user.id ? { ...u, is_banned: false, ban_reason: undefined } : u)
              );
              Alert.alert('Succès', `${user.name} a été débanni.`);
            } catch {
              Alert.alert('Erreur', 'Impossible de débannir l\'utilisateur.');
            }
          },
        },
      ]
    );
  };

  // ── Render helpers ───────────────────────────────────────────────────────
  const renderUser = useCallback(({ item }: { item: User }) => (
    <UserCard user={item} colors={colors} isDark={isDark} />
  ), [colors, isDark]);

  const renderBannedUser = useCallback(({ item }: { item: User }) => (
    <UserCard user={item} showUnban onUnban={handleUnban} colors={colors} isDark={isDark} />
  ), [colors, isDark, handleUnban]);

  const allKeyExtractor = useCallback((item: User) => `all_${item.id}`, []);
  const bannedKeyExtractor = useCallback((item: User) => `banned_${item.id}`, []);

  // ── Animated indicator position ──────────────────────────────────────────
  const indicatorLeft = tabAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '50%'],
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>

      {/* ── Header ────────────────────────────────────────────────────── */}
      <View style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 16),
          backgroundColor: colors.card,
          borderBottomColor: colors.light,
        },
      ]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backBtn}>
          <FontAwesome5 name="chevron-left" size={18} color={String(colors.text)} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <FontAwesome5 name="users-cog" size={16} color={BLUE} style={{ marginRight: 8 }} />
          <Text style={[styles.headerTitle, { color: colors.text }]}>Gestion des utilisateurs</Text>
        </View>

        <View style={styles.backBtn} />
      </View>

      {/* ── Tab Bar ───────────────────────────────────────────────────── */}
      <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.light }]}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => switchTab(0)}
          activeOpacity={0.7}>
          <FontAwesome5
            name="users"
            size={14}
            color={activeTab === 0 ? BLUE : colors.secondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 0 ? BLUE : colors.secondary }]}>
            Tous les utilisateurs
          </Text>
          <View style={[styles.countPill, { backgroundColor: activeTab === 0 ? BLUE : colors.light }]}>
            <Text style={[styles.countPillText, { color: activeTab === 0 ? '#fff' : colors.secondary }]}>
              {allUsers.length}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => switchTab(1)}
          activeOpacity={0.7}>
          <FontAwesome5
            name="user-slash"
            size={14}
            color={activeTab === 1 ? RED : colors.secondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 1 ? RED : colors.secondary }]}>
            Utilisateurs bannis
          </Text>
          {bannedUsers.length > 0 && (
            <View style={[styles.countPill, { backgroundColor: RED }]}>
              <Text style={[styles.countPillText, { color: '#fff' }]}>{bannedUsers.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Sliding indicator */}
        <Animated.View
          style={[
            styles.tabIndicator,
            {
              left: indicatorLeft,
              backgroundColor: activeTab === 0 ? BLUE : RED,
            },
          ]}
        />
      </View>

      {/* ── Tab Content ───────────────────────────────────────────────── */}
      {activeTab === 0 ? (
        <FlatList
          data={allUsers}
          keyExtractor={allKeyExtractor}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={allRefreshing}
              onRefresh={() => { setAllRefreshing(true); fetchAllUsers(true); }}
              tintColor={BLUE}
            />
          }
          onEndReached={() => allHasMore && !allLoading && fetchAllUsers()}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            allLoading && !allRefreshing
              ? <ActivityIndicator style={styles.loader} color={BLUE} />
              : null
          }
          ListEmptyComponent={
            !allLoading
              ? <EmptyState label="Aucun utilisateur trouvé" icon="users" colors={colors} />
              : null
          }
        />
      ) : (
        <FlatList
          data={bannedUsers}
          keyExtractor={bannedKeyExtractor}
          renderItem={renderBannedUser}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={bannedRefreshing}
              onRefresh={() => { setBannedRefreshing(true); fetchBannedUsers(true); }}
              tintColor={RED}
            />
          }
          onEndReached={() => bannedHasMore && !bannedLoading && fetchBannedUsers()}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            bannedLoading && !bannedRefreshing
              ? <ActivityIndicator style={styles.loader} color={RED} />
              : null
          }
          ListEmptyComponent={
            !bannedLoading
              ? <EmptyState label="Aucun utilisateur banni" icon="user-check" colors={colors} />
              : null
          }
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 17,
    letterSpacing: 0.2,
  },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    position: 'relative',
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    gap: 4,
  },
  tabLabel: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
  },
  countPill: {
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginLeft: 4,
  },
  countPillText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 11,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    width: '50%',
    height: 2.5,
    borderRadius: 2,
  },

  // List
  list: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  loader: { paddingVertical: 20 },

  // User card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  avatarText: {
    color: '#FFFFFF',
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
    flexWrap: 'wrap',
  },
  name: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 14.5,
    flexShrink: 1,
  },
  adminBadge: {
    backgroundColor: '#E8EEF9',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  adminBadgeText: {
    color: '#1A6B9A',
    fontFamily: 'OpenSans-Bold',
    fontSize: 10,
  },
  bannedBadge: {
    backgroundColor: '#FDECEA',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  bannedBadgeText: {
    color: '#E63946',
    fontFamily: 'OpenSans-Bold',
    fontSize: 10,
  },
  email: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 12.5,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 11.5,
  },
  banReason: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 11.5,
    color: '#E63946',
    marginTop: 4,
    fontStyle: 'italic',
  },

  // Unban button
  unbanBtn: {
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
    marginLeft: 10,
    flexShrink: 0,
  },
  unbanText: {
    color: '#FFFFFF',
    fontFamily: 'OpenSans-Bold',
    fontSize: 11,
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 15,
    textAlign: 'center',
  },
});
