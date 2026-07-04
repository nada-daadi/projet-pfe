import React, {useCallback} from 'react';
import {Platform, Linking} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Block, Button, Image, Text} from '.';
import {useData, useTheme, useTranslation} from '../hooks';

const isAndroid = Platform.OS === 'android';

const Radio = () => {
  const {user} = useData();
  const {t} = useTranslation();
  const {colors, sizes} = useTheme();

  const handleSocialLink = useCallback(
    (type: 'facebook' | 'siteweb' | 'googleMaps' | 'instagram') => {
      const placeName = 'Radio Oxygene FM'; // Specify the name of the place

      const urlMap = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        placeName,
      )}`;

      const url =
        type === 'facebook'
          ? `fb://facewebmodal/f?href=https://www.facebook.com/oxygenebizerte`
          : type === 'googleMaps'
          ? urlMap
          : type === 'instagram'
          ? 'https://www.instagram.com/oxygenefm/'
          : `https://www.radiooxygene.tn/`;

      try {
        Linking.openURL(url);
      } catch (error) {
        alert(`Cannot open URL: ${url}`);
      }
    },
    [user],
  );

  return (
    <Block safe marginTop={5}>
      <Block
        scroll
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: sizes.padding}}>
        <Block flex={0}>
          <Image
            background
            resizeMode="stretch"
            padding={sizes.sm}
            paddingBottom={sizes.l}
            radius={sizes.cardRadius}
            source={require('../assets/images/Cover/Anniversaire.jpg')}
            // source={assets.oxygene_background}
          >
            <Block
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.3)', // Adjust opacity as needed
                borderRadius: sizes.cardRadius,
              }}
            />

            <Text bold p white marginLeft={sizes.s}>
              Radio Oxygene FM
            </Text>

            <Block flex={0} align="center">
              <Block marginVertical={20}></Block>
              <Block row marginVertical={sizes.m}>
                <Button
                  shadow={false}
                  radius={sizes.m}
                  marginHorizontal={sizes.sm}
                  color="rgba(255,255,255,0.2)"
                  outlined={String(colors.white)}
                  onPress={() => handleSocialLink('googleMaps')}>
                  <Ionicons size={18} name="location" color={colors.white} />
                </Button>
                <Button
                  shadow={false}
                  radius={sizes.m}
                  color="rgba(255,255,255,0.2)"
                  outlined={String(colors.white)}
                  onPress={() => handleSocialLink('instagram')}>
                  <Ionicons
                    size={18}
                    name="logo-instagram"
                    color={colors.white}
                  />
                </Button>
                <Button
                  shadow={false}
                  radius={sizes.m}
                  marginHorizontal={sizes.sm}
                  color="rgba(255,255,255,0.2)"
                  outlined={String(colors.white)}
                  onPress={() => handleSocialLink('facebook')}>
                  <Ionicons
                    size={18}
                    name="logo-facebook"
                    color={colors.white}
                  />
                </Button>
                <Button
                  shadow={false}
                  radius={sizes.m}
                  color="rgba(255,255,255,0.2)"
                  outlined={String(colors.white)}
                  onPress={() => handleSocialLink('siteweb')}>
                  <Ionicons
                    size={18}
                    name="logo-dribbble"
                    color={colors.white}
                  />
                </Button>
              </Block>
            </Block>
          </Image>

          {/* profile: stats */}
          <Block
            flex={0}
            radius={sizes.sm}
            shadow={!isAndroid} // disabled shadow on Android due to blur overlay + elevation issue
            marginTop={-sizes.l}
            marginHorizontal="8%"
            color="rgba(255,255,255,0.2)">
            <Block
              row
              blur
              flex={0}
              intensity={100}
              radius={sizes.sm}
              overflow="hidden"
              tint={colors.blurTint}
              justify="space-evenly"
              paddingVertical={sizes.sm}
              renderToHardwareTextureAndroid>
              <Block align="center">
                <Text h5>+50k</Text>
                <Text>{t('profile.posts')}</Text>
              </Block>
              <Block align="center">
                <Text h5>893k</Text>
                <Text>{t('profile.followers')}</Text>
              </Block>
              <Block align="center">
                <Text h5>718k</Text>
                <Text>{t('profile.following')}</Text>
              </Block>
            </Block>
          </Block>

          {/* profile: about me */}
          <Block paddingHorizontal={sizes.sm}>
            <Text h5 semibold marginBottom={sizes.s} marginTop={sizes.sm}>
              {t('profile.aboutMe')}
            </Text>
            <Text p lineHeight={26}>
              {t('common.introduction')}
            </Text>
          </Block>

          {/* profile: photo album */}
        </Block>
      </Block>
    </Block>
  );
};
export default Radio;
