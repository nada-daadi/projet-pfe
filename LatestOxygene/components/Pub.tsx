import React, {useState} from 'react';
import {Dimensions} from 'react-native';
import Block from './Block';
import {useData, useTheme, useTranslation} from '../hooks';
import {FontAwesome} from '@expo/vector-icons';
import Text from './Text';
import PubAnnouncers from './PubAnnouncers';
import VideoListV3 from './YoutubeVideosV3';
import {TouchableOpacity} from 'react-native-gesture-handler';

const Pub = () => {
  const {sizes, colors} = useTheme();
  const {announcers} = useData();
  const products = announcers;
  const [square, setSquare] = useState(true);
  const windowWidth = Dimensions.get('window').width;

  const {t} = useTranslation();

  return (
    <Block scroll>
      <Block style={{paddingHorizontal: sizes.padding}}>
        <Block
          style={{
            width: windowWidth / 1.15,
            justifyContent: 'space-between',
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <Text marginTop={sizes.sm} h4>
            {t('publicity.announcers')}
          </Text>

          {square ? (
            <TouchableOpacity onPress={() => setSquare(!square)}>
              <FontAwesome color={colors.text} name="table" size={30} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setSquare(!square)}>
              <FontAwesome color={colors.text} name="th-list" size={30} />
            </TouchableOpacity>
          )}
        </Block>

        {square && (
          <Block row wrap="wrap" justify="space-between" marginTop={sizes.sm}>
            {products?.map((product) => (
              <PubAnnouncers {...product} key={`card-${product?.id}`} />
            ))}
          </Block>
        )}
      </Block>
      {!square && <VideoListV3 products={products} />}
    </Block>
  );
};
export default Pub;
