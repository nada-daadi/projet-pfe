import React, {useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Text} from '../components';
import {useTheme, useTranslation} from '../hooks';
import * as loginActions from '../redux/actions/auth/index';
import {resetToMain} from '../navigation/navigationRef';

import UpdateProfileModal from '../components/profile/UpdateProfileModal';
import ChangePasswordModal from '../components/profile/ChangePasswordModal';

const NAVY = '#0B1F3A';
const RED = '#E63946';

const AccountSettingsScreen = () => {
  const {t} = useTranslation();
  const {colors, sizes} = useTheme();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const auth = useSelector((state: any) => state.authReducer);

  const [isUpdateProfileVisible, setIsUpdateProfileVisible] = useState(false);
  const [isChangePasswordVisible, setIsChangePasswordVisible] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      t('logout.confirmTitle') || 'Déconnexion',
      t('logout.confirmMessage') || 'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: t('common.cancel') || 'Annuler', style: 'cancel' },
        {
          text: t('common.logout') || 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            try {
              // Dispatch Redux logout action to clear credentials
              await dispatch(loginActions.logout({ token: auth.token, value: true }) as any);
              // Navigate to Main (guest mode) — onboarding stays completed
              resetToMain();
            } catch (error) {
              console.error('Logout failed:', error);
              resetToMain();
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.screen, {backgroundColor: colors.background}]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: sizes.sm,
          paddingTop: insets.top + 8,
          paddingBottom: 40 + Math.max(insets.bottom, 16),
        }}>

        <Text bold size={24} color={colors.text} marginBottom={20} marginTop={10} style={{paddingHorizontal: 8}}>
          {t('common.account') || 'Gestion du compte'}
        </Text>

        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.light}]}>
          
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsUpdateProfileVisible(true)}
            style={styles.actionRow}>
            <View style={[styles.iconWrapper, {backgroundColor: String(colors.primary) + '15'}]}>
              <FontAwesome name="edit" size={18} color={colors.primary} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text bold color={colors.text} size={15}>
                {t('profile.updateProfile') || 'Mettre à jour le profil'}
              </Text>
              <Text color={colors.secondary} size={12}>
                {t('profile.updateProfileDesc') || 'Modifier vos informations personnelles'}
              </Text>
            </View>
            <FontAwesome name="angle-right" size={20} color={colors.gray} />
          </TouchableOpacity>

          {auth?.user?.provider !== 'google' && (
            <>
              <View style={styles.divider} />

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsChangePasswordVisible(true)}
                style={styles.actionRow}>
                <View style={[styles.iconWrapper, {backgroundColor: String(colors.primary) + '15'}]}>
                  <FontAwesome name="key" size={18} color={colors.primary} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text bold color={colors.text} size={15}>
                    {t('profile.changePassword') || 'Changer le mot de passe'}
                  </Text>
                  <Text color={colors.secondary} size={12}>
                    {t('profile.changePasswordDesc') || "Sécuriser l'accès à votre compte"}
                  </Text>
                </View>
                <FontAwesome name="angle-right" size={20} color={colors.gray} />
              </TouchableOpacity>
            </>
          )}

        </View>

        <View style={styles.logoutContainer}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.84}
            onPress={handleLogout}
            style={styles.logoutButton}>
            <FontAwesome name="sign-out" size={18} color="#FFFFFF" />
            <Text bold size={15} style={styles.logoutText} color="#FFFFFF">
              {t('common.logout') || "Se déconnecter"}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {isUpdateProfileVisible && (
        <UpdateProfileModal
          visible={isUpdateProfileVisible}
          onClose={() => setIsUpdateProfileVisible(false)}
        />
      )}
      {isChangePasswordVisible && (
        <ChangePasswordModal
          visible={isChangePasswordVisible}
          onClose={() => setIsChangePasswordVisible(false)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    shadowColor: NAVY,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(127,127,127,0.15)',
    marginVertical: 4,
    marginLeft: 60,
  },
  logoutContainer: {
    paddingHorizontal: 8,
    marginTop: 12,
  },
  logoutButton: {
    backgroundColor: RED,
    minHeight: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: RED,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  logoutText: {
    marginLeft: 10,
    letterSpacing: 0.5,
  },
});

export default AccountSettingsScreen;
