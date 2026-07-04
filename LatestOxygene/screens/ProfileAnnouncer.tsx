import React, {useCallback} from 'react';
import {Linking, StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome, Ionicons} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/core';
import {Block, Button, Image, Text} from '../components';
import {useData, useTheme, useTranslation} from '../hooks';
import {ResizeMode, Video} from 'expo-av';
import {useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const ProfileAnnouncer = (props: any) => {
  const {image, title, website, facebook, name, video, phone, gps} =
    props.route.params;

  const {user} = useData();
  const {t} = useTranslation();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const rotated = useSelector(
    (state: any) => state.languageReducer.dimension.rotated,
  );

  const {assets, colors, sizes} = useTheme();

  const bottomOverlaySpace =
    70 + Math.max(insets.bottom, 16) + 60 + 12 + sizes.sm;

  const handleSocialLink = useCallback(
    (type: 'facebook' | 'siteweb' | 'googleMaps' | 'phone') => {
      const urlMap = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        gps,
      )}`;
      const phoneNumber = `tel:+216${phone}`;
      const url =
        type === 'facebook'
          ? facebook
          : type === 'googleMaps'
          ? urlMap
          : type === 'siteweb'
          ? website
          : phoneNumber;

      if (!url) return;

      Linking.openURL(url).catch(() => {
        alert(`Cannot open URL: ${url}`);
      });
    },
    [facebook, website, gps, phone],
  );

  const ActionChip = ({
    icon,
    family,
    onPress,
    label,
  }: {
    icon: string;
    family: 'ion' | 'fa';
    onPress: () => void;
    label: string;
  }) => (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.actionChip,
        {backgroundColor: colors.background, borderColor: colors.light},
      ]}>
      {family === 'ion' ? (
        <Ionicons name={icon as any} size={14} color={colors.primary} />
      ) : (
        <FontAwesome name={icon as any} size={14} color={colors.primary} />
      )}
      <Text size={12} semibold color={colors.secondary} marginLeft={6}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Block style={{backgroundColor: colors.background}}>
      <Block
        scroll
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, sizes.s),
          paddingHorizontal: sizes.sm,
          paddingBottom: bottomOverlaySpace,
        }}>
        <View
          style={[
            styles.topCard,
            {backgroundColor: colors.card, borderColor: colors.light},
          ]}>
          <Button row flex={0} justify="flex-start" onPress={() => navigation.goBack()}>
            <Image
              radius={0}
              width={10}
              height={18}
              color={colors.text}
              source={assets.arrow}
              transform={[{rotate: '180deg'}]}
            />
            <Text p marginLeft={sizes.s} color={colors.text}>
              {t('common.goBack')}
            </Text>
          </Button>

          <Image
            source={{
              uri:
                image ||
                'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          <View style={styles.profileRow}>
            <Image
              width={52}
              height={52}
              radius={26}
              source={{uri: user?.avatar || image}}
            />
            <View style={{flex: 1, marginLeft: 10}}>
              <Text h5 semibold color={colors.text} numberOfLines={1}>
                {name}
              </Text>
              <Text size={12} color={colors.secondary} numberOfLines={1}>
                {t('app.native')}
              </Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            {!!gps && (
              <ActionChip
                icon="location"
                family="ion"
                label="Maps"
                onPress={() => handleSocialLink('googleMaps')}
              />
            )}
            {!!facebook && (
              <ActionChip
                icon="logo-facebook"
                family="ion"
                label="Facebook"
                onPress={() => handleSocialLink('facebook')}
              />
            )}
            {!!website && (
              <ActionChip
                icon="logo-dribbble"
                family="ion"
                label="Website"
                onPress={() => handleSocialLink('siteweb')}
              />
            )}
            {!!phone && (
              <ActionChip
                icon="phone"
                family="fa"
                label="Call"
                onPress={() => handleSocialLink('phone')}
              />
            )}
          </View>
        </View>

        <View
          style={[
            styles.sectionCard,
            {backgroundColor: colors.card, borderColor: colors.light},
          ]}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionDot, {backgroundColor: colors.primary}]} />
            <Text semibold size={15} color={colors.text}>
              {t('profile.aboutMe')}
            </Text>
          </View>
          <Text p lineHeight={24} color={colors.secondary}>
            {title}
          </Text>
        </View>

        {!!video && (
          <View
            style={[
              styles.sectionCard,
              {backgroundColor: colors.card, borderColor: colors.light},
            ]}>
            <View style={styles.sectionTitleRow}>
              <View style={[styles.sectionDot, {backgroundColor: colors.primary}]} />
              <Text semibold size={15} color={colors.text}>
                {t('common.video')}
              </Text>
            </View>

            <Video
              source={{uri: video}}
              useNativeControls
              style={styles.listVideo}
              resizeMode={ResizeMode.COVER}
              shouldPlay={false}
            />
          </View>
        )}
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  topCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  heroImage: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    marginTop: 10,
  },
  profileRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  listVideo: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
  },
});

export default ProfileAnnouncer;
