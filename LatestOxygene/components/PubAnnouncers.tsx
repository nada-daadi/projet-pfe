import React, {useMemo} from 'react';
import {TouchableOpacity} from 'react-native';
import Block from './Block';
import Image from './Image';
import Text from './Text';
import {IProduct} from '../constants/types';
import {useTheme, useTranslation} from '../hooks';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';

const PubAnnouncers = ({
  image,
  title,
  type,
  linkLabel,
  website,
  facebook,
  name,
  video,
  phone,
  gps,
}: IProduct) => {
  const {t} = useTranslation();
  const {assets, colors, sizes} = useTheme();
  const navigation = useNavigation();
  const {dimension} = useSelector((state) => state.languageReducer);

  // Determine whether the layout is horizontal or vertical
  const isHorizontal = type !== 'vertical';

  // Calculate the card width once
  const CARD_WIDTH = useMemo(
    () => (dimension.width - sizes.padding * 2 - sizes.sm) / 2,
    [dimension.width, sizes.padding, sizes.sm],
  );

  return (
    <Block
      card
      flex={0}
      row={isHorizontal}
      marginBottom={sizes.sm}
      width={isHorizontal ? CARD_WIDTH * 2 + sizes.sm : CARD_WIDTH}>
      <Image
        resizeMode="cover"
        source={{uri: image}}
        style={{
          height: dimension.rotated
            ? dimension.width * 0.25
            : dimension.width * 0.35,
          width: !isHorizontal ? '100%' : dimension.width / 2.435,
        }}
      />
      <Block
        paddingTop={sizes.s}
        justify="space-between"
        paddingLeft={isHorizontal ? sizes.sm : 0}
        paddingBottom={isHorizontal ? sizes.s : 0}>
        <Text p marginBottom={sizes.s}>
          {title.length > 40
            ? title.substring(0, dimension.rotated ? 150 : 40) + '...'
            : title}{' '}
        </Text>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('Announcer', {
              image,
              title,
              website,
              facebook,
              name,
              video,
              gps,
              phone,
            });
          }}>
          <Block row flex={0} align="center">
            <Text
              p
              color={colors.link}
              semibold
              size={sizes.linkSize}
              marginRight={sizes.s}>
              {linkLabel || t('common.readArticle')}
            </Text>
            <Image source={assets.arrow} color={colors.link} />
          </Block>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default PubAnnouncers;
