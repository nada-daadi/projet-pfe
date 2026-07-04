import React, { useRef, useEffect } from 'react';
import {
  Animated,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome, FontAwesome5, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Image from '../Image';
import Text from '../Text';
import { useTheme, useTranslation, useData } from '../../hooks';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Toast } from '@ant-design/react-native';
import api from '../../redux/services/api';
import * as authActions from '../../redux/actions/auth/index';

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const NAVY = '#0B1F3A';
const RED = '#C8102E';

// ─── Avatar Helpers ────────────────────────────────────────────────────────────
const AVATAR_GRADIENTS = [
  ['#E63946', '#C1121F'],
  ['#1A6B9A', '#0B4F72'],
  ['#2D6A4F', '#1B4332'],
  ['#6D3B8C', '#4A2B6E'],
  ['#D4A017', '#9B7613'],
];

function pickGradient(name: string): string[] {
  const idx = name.charCodeAt(0) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[idx];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

interface ProfileHeaderProps {
  user?: {
    name?: string;
    email?: string;
    avatar_url?: string;
    bio?: string;
    role?: string;
  } | null;
  onSettingsPress?: () => void;
  onLogoutPress?: () => void;
  onRecordsPress?: () => void;
}

const ProfileHeader = ({ user, onSettingsPress, onLogoutPress, onRecordsPress }: ProfileHeaderProps) => {
  const { colors, assets } = useTheme();
  const { isDark } = useData();
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const avatarScale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.spring(avatarScale, {
        toValue: 1,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];

      // ── Optimistic update: show the chosen image immediately in the UI ──
      dispatch({
        type: 'EDITUSER',
        updatedUser: { ...user, avatar_url: asset.uri },
      });

      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        name: asset.fileName || `avatar_${Date.now()}.jpg`,
        type: asset.mimeType || 'image/jpeg',
      } as any);

      // Upload in the background — no blocking toast
      const { data } = await api.post('/api/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Replace optimistic URI with the real Cloudinary URL
      dispatch({
        type: 'EDITUSER',
        updatedUser: { ...user, avatar_url: data.avatar_url },
      });
    } catch (error) {
      console.error(error);
      // Rollback to old avatar on failure
      dispatch({ type: 'EDITUSER', updatedUser: user });
      Toast.info(t('profile.avatarUpdateFailed') || 'Échec de la mise à jour', 2);
    }
  };

  const avatarSource =
    user?.avatar_url && String(user.avatar_url).startsWith('http')
      ? { uri: user.avatar_url }
      : assets.logo;

  const displayName = user?.name || 'Utilisateur';
  const grad = pickGradient(displayName);
  const initials = getInitials(displayName);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}>

      {/* ── Avatar ── */}
      <Animated.View style={[styles.avatarShell, { transform: [{ scale: avatarScale }] }]}>
        <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8}>
          {user?.avatar_url ? (
            <Image source={avatarSource} style={styles.avatar} resizeMode="cover" />
          ) : (
            <View style={styles.avatarFallback}>
              <LinearGradient colors={grad} style={StyleSheet.absoluteFill} borderRadius={52} />
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>
          )}
          {/* Edit badge */}
          <View style={styles.editBadge}>
            <FontAwesome5 name="pen" size={10} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* ── Name & Bio ── */}
      <Text style={[styles.welcomeText, {color: colors.text}]} numberOfLines={2}>
        {t('common.welcome') || 'Bienvenue'},{'\n'}{displayName}
      </Text>

      {user?.bio ? (
        <Text style={[styles.bioText, {color: colors.secondary}]} numberOfLines={3}>
          {user.bio}
        </Text>
      ) : null}

      {/* ── Menu cards ── */}
      {user?.role !== 'admin' ? (
        <View style={styles.menuList}>

          {/* Mes enregistrements */}
          <TouchableOpacity
            style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]}
            activeOpacity={0.7}
            onPress={onRecordsPress}>
            <View style={[styles.iconCircle, { backgroundColor: '#E8EEF9' }]}>
              <FontAwesome name="microphone" size={20} color="#5B7FD4" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>{t('profile.records') || 'Mes enregistrements'}</Text>
              <Text style={[styles.menuSubtitle, {color: colors.secondary}]}>{t('profile.recordsSubtitle') || 'Vos messages vocaux'}</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

          {/* My Favorites */}
          <TouchableOpacity style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]} activeOpacity={0.7}>
            <View style={[styles.iconCircle, { backgroundColor: '#FDECEA' }]}>
              <Feather name="heart" size={20} color="#E53935" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>{t('profile.myFavorites') || 'My Favorites'}</Text>
              <Text style={[styles.menuSubtitle, {color: colors.secondary}]}>{t('profile.savedShows') || 'Saved shows & podcasts'}</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

          {/* My Downloads */}
          <TouchableOpacity style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]} activeOpacity={0.7}>
            <View style={[styles.iconCircle, { backgroundColor: '#EDEDED' }]}>
              <Feather name="download" size={20} color="#5A5A5A" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>{t('profile.myDownloads') || 'My Downloads'}</Text>
              <Text style={[styles.menuSubtitle, {color: colors.secondary}]}>{t('profile.offlineListening') || 'Offline listening library'}</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

        </View>
      ) : (
        <View style={styles.menuList}>
          <TouchableOpacity
            style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('AdminManageUsers')}>
            <View style={[styles.iconCircle, { backgroundColor: '#E8EEF9' }]}>
              <FontAwesome5 name="users" size={18} color="#5B7FD4" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>Manage Users</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('AdminModerateComments')}>
            <View style={[styles.iconCircle, { backgroundColor: '#FDECEA' }]}>
              <FontAwesome5 name="comments" size={18} color="#E53935" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>Moderate Comments</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('AdminStatistics')}>
            <View style={[styles.iconCircle, { backgroundColor: '#EAF6EC' }]}>
              <FontAwesome5 name="chart-bar" size={18} color="#388E3C" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>View Statistics</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuCard, {backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6'}]}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('AdminManageRatings')}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
              <FontAwesome5 name="star" size={18} color="#F57C00" />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, {color: colors.text}]}>Manage Article Ratings</Text>
            </View>
            <Feather name="chevron-right" size={18} color={isDark ? "rgba(255,255,255,0.3)" : "#B0B3BE"} />
          </TouchableOpacity>
        </View>
      )}

      {/* ── Spacer ── */}
      <View style={styles.spacer} />

      {/* ── Manage Account ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onSettingsPress}
        style={styles.manageBtn}>
        <Text style={styles.manageBtnText}>
          {t('common.manageAccount') || 'Manage Account'}
        </Text>
      </TouchableOpacity>


    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 4,
  },

  // ── Avatar
  avatarShell: {
    width: 104,
    height: 104,
    marginBottom: 22,
    position: 'relative',
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
  },
  avatarFallback: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 34,
    fontFamily: 'OpenSans-Bold',
    letterSpacing: 1,
  },
  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  // ── Text
  welcomeText: {
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 28,
    color: '#111827',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 8,
  },
  bioText: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },

  // ── Menu
  menuList: {
    width: '100%',
    gap: 10,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: '#111827',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    color: '#6B7280',
  },

  spacer: {
    height: 32,
  },

  // ── Buttons
  manageBtn: {
    width: '100%',
    height: 54,
    borderRadius: 14,
    backgroundColor: RED,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: RED,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  manageBtnText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  logoutBtn: {
    width: '100%',
    height: 54,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: RED,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: RED,
    letterSpacing: 0.3,
  },
});

export default ProfileHeader;
