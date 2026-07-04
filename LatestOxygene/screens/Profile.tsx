import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AppCard, Image, Text} from '../components';
import {useData, useTheme, useTranslation} from '../hooks';

const Profile = () => {
  const {user} = useData();
  const {assets, colors, sizes} = useTheme();
  const {t} = useTranslation();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const avatarSource = useMemo(() => {
    if (user?.avatar && String(user.avatar).startsWith('http')) {
      return {uri: user.avatar};
    }

    return assets.logo;
  }, [assets.logo, user?.avatar]);

  const displayName =
    user?.name && !String(user.name).toLowerCase().startsWith('article')
      ? user.name
      : t('app.fullRadioName');

  const stats = [
    {label: 'Favorites', value: '24', icon: 'heart'},
    {label: 'Messages', value: '12', icon: 'envelope'},
    {label: 'Listening time', value: '8h', icon: 'headphones'},
  ];

  const menuItems = [
    {label: 'Account', icon: 'user-circle-o'},
    {label: 'Notifications', icon: 'bell-o', route: 'Settings'},
    {label: 'Language', icon: 'language', route: 'Settings'},
    {label: 'Appearance', icon: 'adjust', route: 'Settings'},
    {label: 'Privacy', icon: 'lock', route: 'Privacy'},
    {label: 'About', icon: 'info-circle', route: 'Signup'},
    {label: 'Settings', icon: 'cog', route: 'Settings'},
    {label: 'Logout', icon: 'sign-out', route: 'Login', danger: true},
  ];

  const handleMenuPress = (route?: string) => {
    if (route) {
      (navigation as any).navigate(route);
    }
  };

  return (
    <View style={[styles.screen, {backgroundColor: colors.background}]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: Math.max(insets.top, 16), paddingHorizontal: sizes.sm, paddingBottom: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: String(colors.primary) + '15', borderRadius: 20 }}>
          <FontAwesome5 name="chevron-left" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: sizes.sm,
          paddingTop: sizes.sm,
          paddingBottom: 104 + Math.max(insets.bottom, 16),
        }}>
        <AppCard radius={28} contentStyle={styles.headerCard}>
          <View style={styles.avatarShell}>
            <Image source={avatarSource} style={styles.avatar} resizeMode="cover" />
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleMenuPress('Settings')}
              style={[styles.editBadge, {backgroundColor: colors.primary}]}>
              <FontAwesome name="pencil" size={13} color={colors.white} />
            </TouchableOpacity>
          </View>

          <Text bold size={24} lineHeight={30} center color={colors.text} style={styles.name}>
            {displayName}
          </Text>
          <Text semibold size={13} center color={colors.secondary}>
            contact@radiooxygene.tn
          </Text>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => handleMenuPress('Settings')}
            style={[styles.editButton, {backgroundColor: colors.primary}]}>
            <FontAwesome name="edit" size={14} color={colors.white} />
            <Text white bold size={13} style={styles.editText}>
              Edit profile
            </Text>
          </TouchableOpacity>
        </AppCard>

        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <AppCard
              key={item.label}
              radius={22}
              contentStyle={[
                styles.statCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.light,
                },
              ]}>
              <View style={[styles.statIcon, {backgroundColor: String(colors.primary) + '14'}]}>
                <FontAwesome name={item.icon as any} size={16} color={colors.primary} />
              </View>
              <Text bold size={19} color={colors.text} style={styles.statValue}>
                {item.value}
              </Text>
              <Text semibold size={10} color={colors.secondary} center numberOfLines={2}>
                {item.label}
              </Text>
            </AppCard>
          ))}
        </View>

        <AppCard radius={24} contentStyle={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              activeOpacity={0.84}
              onPress={() => handleMenuPress(item.route)}
              style={[
                styles.menuRow,
                index < menuItems.length - 1 && {
                  borderBottomColor: colors.light,
                  borderBottomWidth: 1,
                },
              ]}>
              <View
                style={[
                  styles.menuIcon,
                  {
                    backgroundColor: item.danger
                      ? String(colors.danger) + '14'
                      : String(colors.primary) + '12',
                  },
                ]}>
                <FontAwesome
                  name={item.icon as any}
                  size={17}
                  color={item.danger ? colors.danger : colors.primary}
                />
              </View>
              <Text
                semibold
                size={14}
                color={item.danger ? colors.danger : colors.text}
                style={styles.menuLabel}>
                {item.label}
              </Text>
              <FontAwesome5
                name="chevron-right"
                size={12}
                color={item.danger ? colors.danger : colors.secondary}
              />
            </TouchableOpacity>
          ))}
        </AppCard>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  avatarShell: {
    width: 108,
    height: 108,
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: 34,
  },
  editBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 16,
  },
  editButton: {
    minHeight: 44,
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  editText: {
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 14,
  },
  statCard: {
    width: '31.5%',
    minHeight: 116,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    marginTop: 9,
  },
  menuCard: {
    padding: 4,
  },
  menuRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    marginLeft: 12,
  },
});

export default Profile;
