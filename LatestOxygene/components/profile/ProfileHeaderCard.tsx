import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import Image from '../Image';
import Text from '../Text';
import {useGreeting, useTheme} from '../../hooks';
import ProfileInfoRow from './ProfileInfoRow';
import ProfileSkeleton from './ProfileSkeleton';

interface ProfileHeaderCardProps {
  user?: {
    id?: string | number;
    _id?: string | number;
    name?: string;
    email?: string;
    phone?: string;
    telephone?: string;
    avatar?: string;
    createdAt?: string;
    created_at?: string;
  } | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const formatDate = (value?: string) => {
  if (!value) return 'Member';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Member';
  return `Member since ${date.getFullYear()}`;
};

const ProfileHeaderCard = ({
  user,
  loading,
  error,
  onRetry,
}: ProfileHeaderCardProps) => {
  const {colors, assets} = useTheme();
  const greeting = useGreeting(user?.name);
  const avatarSource =
    user?.avatar && String(user.avatar).startsWith('http')
      ? {uri: user.avatar}
      : assets.logo;

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    // Show a soft, friendly "not authenticated" state — never a technical error card
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.light,
            shadowColor: colors.shadow,
          },
        ]}>
        <View style={[styles.errorIcon, {backgroundColor: String(colors.primary) + '10'}]}>
          <FontAwesome name="user-circle-o" size={28} color={colors.primary} />
        </View>
        <Text bold size={15} color={colors.text} center marginTop={12}>
          Oxygène FM
        </Text>
        <Text size={12} color={colors.secondary} center marginTop={6} style={{paddingHorizontal: 16, lineHeight: 18}}>
          Connectez-vous pour accéder à votre profil et personnaliser votre expérience.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
          shadowColor: colors.shadow,
        },
      ]}>
      <View style={styles.headerRow}>
        <View style={styles.avatarWrap}>
          {user?.avatar ? (
            <Image source={avatarSource} style={styles.avatar} resizeMode="cover" />
          ) : (
            <View style={[styles.avatarFallback, {backgroundColor: String(colors.primary) + '14'}]}>
              <FontAwesome name="user-circle" size={48} color={colors.primary} />
            </View>
          )}
        </View>

        <View style={styles.titleBlock}>
          <Text semibold size={12} color={colors.secondary} numberOfLines={1}>
            {greeting}
          </Text>
          <Text bold size={20} lineHeight={26} color={colors.text} numberOfLines={1}>
            {user?.name || 'Utilisateur'}
          </Text>
          <Text size={12} color={colors.secondary} numberOfLines={1}>
            {formatDate(user?.createdAt || user?.created_at)}
          </Text>
        </View>
      </View>

      <View style={styles.infoList}>
        <ProfileInfoRow
          icon="envelope-o"
          label="Email"
          value={user?.email || 'Non renseigné'}
        />
        <ProfileInfoRow
          icon="phone"
          label="Phone"
          value={user?.phone || user?.telephone || 'Non renseigné'}
        />
        <ProfileInfoRow
          icon="id-card-o"
          label="User ID"
          value={user?.id || user?._id ? String(user.id || user._id) : 'Non renseigné'}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    overflow: 'hidden',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
  },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    marginLeft: 14,
  },
  infoList: {
    marginTop: 14,
  },
  errorIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  retryButton: {
    minHeight: 42,
    borderRadius: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    alignSelf: 'center',
  },
});

export default ProfileHeaderCard;
