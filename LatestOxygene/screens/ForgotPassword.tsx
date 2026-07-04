import React, {useCallback, useEffect, useState} from 'react';
import {Platform} from 'react-native';
import {useNavigation} from '@react-navigation/core';

import {useTheme, useTranslation} from '../hooks';
import * as regex from '../constants/regex';
import {Block, Button, Input, Image, Text} from '../components';
import {useDispatch, useSelector} from 'react-redux';
import * as loginActions from '../redux/actions/auth/index';
import {FontAwesome} from '@expo/vector-icons';

const isAndroid = Platform.OS === 'android';

interface IRegistration {
  email: string;
  password: string;
}
interface IRegistrationValidation {
  email: boolean;
}

const ForgotPassword = () => {
  const {t} = useTranslation();

  const navigation = useNavigation();

  const rotated = useSelector(
    (state) => state.languageReducer.dimension.rotated,
  );

  const [isValid, setIsValid] = useState<IRegistrationValidation>({
    email: false,
  });
  const [registration, setRegistration] = useState<IRegistration>({
    email: '',
    password: '',
  });
  const {assets, colors, sizes} = useTheme();
  const auth = useSelector((state) => state.authReducer);

  const handleChange = useCallback(
    (value) => {
      setRegistration((state) => ({...state, ...value}));
    },
    [setRegistration],
  );

  const dispatch = useDispatch();

  useEffect(() => {
    setIsValid((state) => ({
      ...state,
      email: regex.email.test(registration.email),
    }));
  }, [registration, setIsValid]);

  const sendDataToApi = async (data) => {
    await dispatch(loginActions.passwordReset(data));
  };

  const sendData = () => {
    const {email} = registration;
    console.log(auth);
    sendDataToApi({email, token: auth.token})
      .then(() => {
        // Handle successful response data here
        console.log('send success');
      })
      .catch((error) => {
        // Handle error here
        console.log(error);
      });
  };

  return (
    <Block marginTop={rotated ? '1%' : '13%'}>
      <Block paddingHorizontal={sizes.s}>
        <Block flex={0} style={{zIndex: 0}}>
          <Image
            background
            resizeMode="cover"
            padding={sizes.sm}
            radius={sizes.cardRadius}
            source={assets.background}
            height={sizes.height * 0.3}>
            <Button
              row
              flex={0}
              justify="flex-start"
              onPress={() => navigation.goBack()}>
              <Image
                radius={0}
                width={10}
                height={18}
                color={colors.white}
                source={assets.arrow}
                transform={[{rotate: '180deg'}]}
              />
              <Text p white marginLeft={sizes.s}>
                {t('common.goBack')}
              </Text>
            </Button>
            <Text h4 center marginTop={20} white marginBottom={sizes.md}>
              mot de passe oubliée
            </Text>
          </Image>
        </Block>
        {/* register form */}
        <Block
          keyboard
          behavior={!isAndroid ? 'padding' : 'height'}
          marginTop={-(sizes.height * 0.2 - sizes.l)}>
          <Block
            flex={0}
            radius={sizes.sm}
            marginHorizontal="5%"
            shadow={!isAndroid} // disabled shadow on Android due to blur overlay + elevation issue
          >
            <Block
              blur
              flex={0}
              marginTop={45}
              intensity={90}
              radius={sizes.sm}
              overflow="hidden"
              justify="space-evenly"
              tint={colors.blurTint}
              paddingVertical={sizes.sm}>
              <Text size={10} marginHorizontal={15} p center>
                Si vous avez oublié votre mot de passe, entrez votre adresse
                e-mail pour recevoir un lien de réinitialisation.
              </Text>
              <Block paddingHorizontal={sizes.sm} marginTop={30}>
                <Input
                  autoCapitalize="none"
                  marginBottom={sizes.m}
                  label={t('common.email')}
                  keyboardType="email-address"
                  placeholder={t('common.emailPlaceholder')}
                  success={Boolean(registration.email && isValid.email)}
                  danger={Boolean(registration.email && !isValid.email)}
                  onChangeText={(value) => handleChange({email: value})}
                />
              </Block>
              {/* checkbox terms */}

              <Button
                primary
                outlined
                shadow={!isAndroid}
                marginVertical={sizes.m}
                marginHorizontal={sizes.sm}
                disabled={Boolean(registration.email === '' || !isValid.email)}
                onPress={() => sendData()}>
                <Text bold primary transform="uppercase">
                  <FontAwesome name="lock" size={17} /> Envoyer
                </Text>
              </Button>
            </Block>
          </Block>
        </Block>
      </Block>
    </Block>
  );
};

export default ForgotPassword;
