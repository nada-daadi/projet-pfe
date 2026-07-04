import {FontAwesome} from '@expo/vector-icons';
import React, {useState, useEffect} from 'react';
import {View, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import Block from './Block';
import Image from './Image';
import Text from './Text';
import {useData, useTheme, useTranslation} from '../hooks';
import Roulette from './Roulette';
import Prize from '../screens/Prize';
import Button from './Button';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {Toast} from '@ant-design/react-native';
import moment from 'moment';
import * as spinsActions from '../redux/actions/auth/index';

const windowWidth = Dimensions.get('window').width;

const Games = () => {
  const {colors, assets, sizes} = useTheme();
  const {isDark} = useData();
  const auth = useSelector((state) => state.authReducer);
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const {t} = useTranslation();

  const rouletteReset = () => {
    if (auth.user && auth.user.updatedAt) {
      const updatedAtMoment = moment(auth.user.updatedAt);
      const today = moment();

      if (updatedAtMoment.isBefore(today, 'day')) {
        console.log('The updated date is before today.');
        dispatch(spinsActions.resetSpin({_id: auth.user._id}));
      }
    }
  };

  useEffect(() => {
    rouletteReset();
  }, []);

  const [selected, setSelected] = useState(null);
  const choice = (data) => {
    if (data === 'Roulette') {
      if (auth.token !== null) {
        setSelected(data);
      } else {
        Toast.info({
          content: (
            <View style={{marginHorizontal: 10}}>
              <Text color={'lime'} marginVertical={10} center semibold>
                {t('games.LoginTitle')}
              </Text>
              <Text marginVertical={10} color={'lime'} center semibold>
                {t('games.LoginDescription')}
              </Text>
              <Text marginTop={5} color={'lime'} center semibold>
                <FontAwesome name="info-circle" size={20} />
              </Text>
            </View>
          ),
          mask: false,
          duration: 4,
        });
        navigation.navigate('Login');
      }
    } else {
      setSelected(data);
      return true;
    }
  };

  return (
    <>
      {selected === null && (
        <Block scroll padding={sizes.padding}>
          <TouchableOpacity
            style={{marginBottom: 15}}
            onPress={() => {
              choice('Roulette');
            }}>
            <Image
              background
              resizeMode="cover"
              radius={sizes.cardRadius}
              source={require('../assets/images/Roulette.jpg')}
              style={[styles.image, {height: 200, width: '100%'}]}>
              <Block padding={sizes.padding}>
                <Text h3 center white marginVertical={sizes.sm}>
                  {t('games.rouletteTitle1')}
                </Text>
                <Text center h3 color={'red'}>
                  {t('games.rouletteTitle2')}
                </Text>
              </Block>
            </Image>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              choice('Vote');
            }}>
            <Text
              bold
              h5
              color={'lime'}
              style={{
                position: 'absolute',
                top: 5,
                right: 10,
                zIndex: 1,
                borderRadius: 5,
              }}>
              200 TDN <FontAwesome name="tag" size={20} color={'lime'} />
            </Text>
            <Text
              bold
              color={'lime'}
              style={{
                position: 'absolute',
                top: 30,
                right: 10,
                zIndex: 1,
                borderRadius: 5,
              }}>
              À gagner
            </Text>
            <Image
              background
              resizeMode="cover"
              radius={sizes.cardRadius}
              source={require('../assets/images/Vote.jpg')}
              style={[styles.image, {height: 170, width: '100%'}]}>
              <Block padding={sizes.padding}>
                <Text h2 center white marginBottom={sizes.sm}>
                  {t('games.voteTitle1')}
                </Text>
                <Text center h2 color={colors.success}>
                  {t('games.voteTitle2')}
                </Text>
              </Block>
            </Image>
          </TouchableOpacity>
        </Block>
      )}
      {selected !== null && (
        <Button row flex={0} justify="flex-start" onPress={() => choice(null)}>
          <Image
            radius={0}
            width={10}
            height={18}
            color={isDark ? colors.white : colors.dark}
            source={assets.arrow}
            transform={[{rotate: '180deg'}]}
          />
          <Text bold marginLeft={sizes.s}>
            {t('common.goBack')}
          </Text>
        </Button>
      )}
      {selected === 'Roulette' ? (
        <Roulette choice={choice} />
      ) : selected === 'Vote' ? (
        <Block marginTop={20}>
          <Prize />
        </Block>
      ) : (
        <></>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  image: {
    width: windowWidth - 40,
  },
});
export default Games;
