import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Image as RNImage,
} from 'react-native';
import { FontAwesome5, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme, useTranslation, useData } from '../hooks';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileGuestHeader from '../components/profile/ProfileGuestHeader';
import ProfileSkeleton from '../components/profile/ProfileSkeleton';
import BackButton from '../components/BackButton';
import api from '../redux/services/api';
import { logout } from '../redux/actions/auth';

// ─── Profile Screen ────────────────────────────────────────────────────────────
const ProfileScreen = () => {
  const { colors, sizes } = useTheme();
  const { isDark } = useData();
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const auth = useSelector((state: any) => state.authReducer);
  const isAuthenticated = Boolean(auth.token);

  const [userProfile, setUserProfile] = useState<any>(auth.user || null);
  const [loading, setLoading] = useState(false);

  // Fetch fresh profile when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const result = await api.get('/api/auth/me');
        setUserProfile(result.data);
        dispatch({ type: 'EDITUSER', updatedUser: result.data });
      } catch {
        // Fallback to cached user
        if (auth.user && Object.keys(auth.user).length > 0) {
          setUserProfile(auth.user);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated]);

  // Keep local profile in sync with redux
  useEffect(() => {
    if (auth.user && Object.keys(auth.user).length > 0) {
      setUserProfile(auth.user);
    }
  }, [auth.user]);

  const handleLogin = () => {
    (navigation as any).navigate('Login');
  };

  const handleRegister = () => {
    (navigation as any).navigate('Signup');
  };

  const handleSettings = () => {
    (navigation as any).navigate('AccountSettingsScreen');
  };

  const handleLogout = () => {
    (dispatch as any)(logout({ value: true, token: auth.token }));
  };

  // Top bar navigation

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>

      {/* ── Top Navigation Bar ── */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14), backgroundColor: colors.card, borderBottomColor: colors.light }]}>
        {/* Left: back button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backButton}>
          <FontAwesome5 name="chevron-left" size={20} color={String(colors.text)} />
        </TouchableOpacity>

        {/* Center: app title */}
        <Text style={[styles.topBarTitle, { color: colors.text }]}>{t('common.profile') || 'Profile'}</Text>

        {/* Right: search */}
        <TouchableOpacity
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.7}>
          <FontAwesome5 name="search" size={18} color={String(colors.text)} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 104 + Math.max(insets.bottom, 16),
        }}>

        {/* ── Header: authenticated vs guest ── */}
        {loading ? (
          <ProfileSkeleton />
        ) : isAuthenticated ? (
          <ProfileHeader
            user={userProfile}
            onSettingsPress={handleSettings}
            onLogoutPress={handleLogout}
            onRecordsPress={() => navigation.navigate('MyRecords' as never)}
          />
        ) : (
          <ProfileGuestHeader
            onLogin={handleLogin}
            onRegister={handleRegister}
          />
        )}

        {/* ── Body: scalable container for future sections ── */}
        <View style={styles.bodyContainer}>
          {/* Future sections go here (stats, activity feed, badges…) */}
        </View>

        {/* ── Bottom: reserved for future features ── */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  // ── Top navigation bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 18,
    color: '#111827',
    letterSpacing: 0.2,
  },

  bodyContainer: {
    // Intentionally empty — ready for future profile sections
  },
});

export default ProfileScreen;
