import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Platform, View} from 'react-native';
import {useTheme, useTranslation} from '../hooks/';
import * as regex from '../constants/regex';
import {
  Block,
  Button,
  Input,
  Image,
  Text,
  Checkbox,
  Select,
  SkeletonRect,
  SkeletonText,
} from '../components/';
import axios from 'axios';
import Toast from 'react-native-easy-toast';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import CountdownTimer from '../components/PrizeCountdown';
import {useNavigation} from '@react-navigation/native';

const isAndroid = Platform.OS === 'android';

interface IRegistration {
  name: string;
  email: string;
  phone: string;
  select: string;
  agreed: boolean;
}
interface IRegistrationValidation {
  name: boolean;
  email: boolean;
  agreed: boolean;
  select: boolean;
  phone: boolean;
}

const Prize = () => {
  const toastRefSuccess = useRef(null);
  const toastRefError = useRef(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [loading, setLooading] = useState(true);
  const navigation = useNavigation();

  const [saved, setSaved] = useState(false);
  const [storedDate, setStoredDate] = useState(null);

  // Define your options
  const options = [
    {label: 'Nharek Zin', value: 'Nharek Zin'},
    {label: 'Sbeh lKhir', value: 'Sbeh lKhir'},
    {label: 'Evasion 4 Saisons', value: 'Evasion 4 Saisons'},
    {label: 'Elezem Lezm', value: 'Elezem lezm'},
    {label: 'Fi Ayedi Amina', value: 'Fi Ayedi Amina'},
    {label: 'Mostachar', value: 'Mostachar'},
    {label: 'Nabdh Lfalahin', value: 'Nabdh Lfalahin'},
    {label: 'Recap Sport', value: 'Recap Sport'},
    {label: 'Oto Root', value: 'Oto Root'},
    {label: 'Le Chantier', value: 'Le Chantier'},
    {label: 'Khmis Alikom', value: 'Khmis Alikom'},
    {label: 'Hdithna Sport', value: 'Hdithna Sport'},
    {label: 'Radar', value: 'Radar'},

    {label: 'Matinal Sebt', value: 'Matinal Sebt'},
    {label: 'Sahtek  Awla', value: 'Sahtek  Awla'},
    {label: 'Samedi Club', value: 'Samedi Club'},
    {label: 'Mise A Jour', value: 'Mise A Jour'},

    {label: 'Matinal Lahad', value: 'Matinal Lahad'},
    {label: 'Forum Lahad', value: 'Forum Lahad'},
    {label: 'Studio Sport', value: 'Studio Sport'},
  ];

  const showToastError = (message) => {
    toastRefError.current.show(message, 10); // Or DURATION.SHORT
  };

  const showToastSuccess = (message) => {
    toastRefSuccess.current.show(message, 10); // Or DURATION.SHORT
  };

  const {t} = useTranslation();
  const [isValid, setIsValid] = useState<IRegistrationValidation>({
    name: false,
    email: false,
    phone: false,
    agreed: false,
    select: false,
  });
  const [registration, setRegistration] = useState<IRegistration>({
    name: '',
    email: '',
    phone: '',
    select: '',
    agreed: false,
  });
  const {assets, colors, gradients, sizes} = useTheme();

  const handleChange = useCallback(
    (value) => {
      setRegistration((state) => ({...state, ...value}));
    },
    [setRegistration],
  );
  const handleSignUp = useCallback(async () => {
    if (!Object.values(isValid)?.includes(false)) {
      /** send/save registration data */
      try {
        const userData = registration;
        const response = await axios.post(
          'https://7qhcbncwbj.execute-api.us-east-1.amazonaws.com/dev/oxygenefm/app/user',
          userData,
        );
        console.log(response.data);
        showToastSuccess(t('common.success'));
        const dataToStore = {
          day: moment(new Date()).format('DD/MM/YYYY'),
        };

        await AsyncStorage.setItem('prize', JSON.stringify(dataToStore));
      } catch (error) {
        showToastError(t('common.error'));
      }
    }
  }, [isValid, registration]);

  const isToday = async () => {
    setLooading(true);
    const today = moment();

    AsyncStorage.getItem('prize')
      .then((data) => {
        const storedData = data ? JSON.parse(data) : null;
        if (storedData) {
          console.log(
            'heeeere',
            today.diff(moment(storedData.day, 'DD/MM/YYYY'), 'days') < 14,
          );

          setSaved(
            today.diff(moment(storedData.day, 'DD/MM/YYYY'), 'days') > 14,
          );
          setStoredDate(storedData.day);
        } else {
          setSaved(true);
        }
        setLooading(false);
      })
      .catch((error) => {
        setLooading(false);

        console.error('Error retrieving data:', error);
        setSaved(false);
      });
  };

  useEffect(() => {
    isToday();
  }, []);

  useEffect(() => {
    setIsValid((state) => ({
      ...state,
      name: regex.name.test(registration.name),
      email: regex.email.test(registration.email),
      phone: regex.phone.test(registration.phone),
      select: selectedValue !== null,
      agreed: registration.agreed,
    }));
  }, [registration, setIsValid]);

  return (
    <Block>
      {loading === true ? (
        <Block pointerEvents="none" style={{paddingHorizontal: sizes.s, paddingTop: sizes.l}}>
          <SkeletonRect
            width="100%"
            height={sizes.height * 0.25}
            borderRadius={sizes.cardRadius}
            style={{marginBottom: sizes.m}}
          />
          <View
            style={{
              borderRadius: sizes.sm,
              padding: sizes.sm,
              backgroundColor: colors.card,
            }}>
            <SkeletonText lineCount={1} width={'60%'} style={{marginBottom: sizes.m}} />
            <SkeletonRect width="100%" height={44} borderRadius={10} style={{marginBottom: sizes.s}} />
            <SkeletonRect width="100%" height={44} borderRadius={10} style={{marginBottom: sizes.s}} />
            <SkeletonRect width="100%" height={44} borderRadius={10} style={{marginBottom: sizes.s}} />
            <SkeletonRect width="100%" height={44} borderRadius={10} style={{marginBottom: sizes.m}} />
            <SkeletonRect width={'40%'} height={14} borderRadius={8} style={{marginBottom: sizes.s}} />
            <SkeletonRect width="100%" height={48} borderRadius={12} />
          </View>
        </Block>
      ) : (
        <Block>
          <Toast
            ref={toastRefError}
            style={{backgroundColor: '#DC143C', top: '120%'}}
            position="top"
            fadeInDuration={250}
            fadeOutDuration={10000}
            textStyle={{color: 'white', textAlign: 'center'}}
          />
          <Toast
            ref={toastRefSuccess}
            style={{backgroundColor: '#32CD32', top: '200%'}}
            position="top"
            fadeInDuration={250}
            fadeOutDuration={10000}
            textStyle={{color: 'white', textAlign: 'center'}}
          />
          {saved !== false ? (
            <>
              <Block flex={0} style={{zIndex: 0}}>
                <Image
                  background
                  resizeMode="cover"
                  padding={sizes.sm}
                  radius={sizes.cardRadius}
                  source={assets.background}
                  height={sizes.height * 0.3}>
                  <Text h4 center white marginBottom={sizes.md}>
                    {t('register.title')}
                  </Text>
                </Image>
              </Block>

              <Block
                keyboard
                behavior={!isAndroid ? 'padding' : 'height'}
                marginTop={-(sizes.height * 0.25 - sizes.l)}>
                <Text h6 center white>
                  {t('common.prizeMessage')}
                </Text>
                <Block
                  flex={0}
                  radius={sizes.sm}
                  marginHorizontal="8%"
                  shadow={!isAndroid} // disabled shadow on Android due to blur overlay + elevation issue
                >
                  <Block
                    blur
                    flex={0}
                    intensity={90}
                    radius={sizes.sm}
                    overflow="hidden"
                    justify="space-evenly"
                    tint={colors.blurTint}
                    paddingVertical={sizes.sm}>
                    {/* social buttons */}
                    <Block
                      row
                      flex={0}
                      align="center"
                      justify="center"
                      marginBottom={sizes.sm}
                      paddingHorizontal={sizes.xxl}>
                      <Block
                        flex={0}
                        height={1}
                        width="50%"
                        end={[1, 0]}
                        start={[0, 1]}
                        gradient={gradients.divider}
                      />
                      <Block
                        flex={0}
                        height={1}
                        width="50%"
                        end={[0, 1]}
                        start={[1, 0]}
                        gradient={gradients.divider}
                      />
                    </Block>
                    {/* form inputs */}
                    <Block paddingHorizontal={sizes.sm}>
                      <Input
                        autoCapitalize="none"
                        marginBottom={sizes.m}
                        label={t('common.name')}
                        placeholder={t('common.namePlaceholder')}
                        success={Boolean(registration.name && isValid.name)}
                        danger={Boolean(registration.name && !isValid.name)}
                        onChangeText={(value) => handleChange({name: value})}
                      />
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
                      <Input
                        autoCapitalize="none"
                        marginBottom={sizes.m}
                        label={t('common.phone')}
                        keyboardType="numeric"
                        placeholder={t('common.phonePlaceholder')}
                        success={Boolean(registration.phone && isValid.phone)}
                        danger={Boolean(registration.phone && !isValid.phone)}
                        onChangeText={(value) => handleChange({phone: value})}
                      />
                      <Select
                        label={t('common.select_title')}
                        options={options}
                        selectedValue={selectedValue}
                        onValueChange={(value) => {
                          setSelectedValue(value);
                          handleChange({select: value});
                        }}
                        primary // Customize styling as needed
                        marginBottom={10} // Example custom styling
                      />
                    </Block>
                    {/* checkbox terms */}
                    <Block
                      row
                      flex={0}
                      align="center"
                      paddingHorizontal={sizes.sm}>
                      <Checkbox
                        marginRight={sizes.sm}
                        checked={registration?.agreed}
                        onPress={(value) => handleChange({agreed: value})}
                      />
                      <Text paddingRight={sizes.s}>
                        {t('common.agree')}
                        <Text
                          semibold
                          onPress={() => {
                            navigation.navigate('Privacy');
                          }}>
                          {t('common.terms')}
                        </Text>
                      </Text>
                    </Block>
                    <Button
                      onPress={handleSignUp}
                      marginVertical={sizes.s}
                      marginHorizontal={sizes.sm}
                      gradient={gradients.primary}
                      style={{backgroundColor: 'transparent'}}
                      disabled={Object.values(isValid)?.includes(false)}>
                      <Text bold white transform="uppercase">
                        {t('common.submit')}
                      </Text>
                    </Button>
                  </Block>
                </Block>
              </Block>
            </>
          ) : (
            <>
              {/* <VideoPlayer /> */}
              <Block flex={0} style={{zIndex: 0}}>
                <Image
                  background
                  resizeMode="cover"
                  padding={sizes.sm}
                  radius={sizes.cardRadius}
                  source={assets.background}
                  height={sizes.height * 0.6}>
                  <Text h4 center white marginBottom={sizes.sm}>
                    {t('common.prizeTitle')}
                  </Text>
                  <Text h6 center white marginBottom={sizes.sm}>
                    {t('common.prizeCountdownTitle')}
                  </Text>
                </Image>
              </Block>
              <Block
                keyboard
                behavior={!isAndroid ? 'padding' : 'height'}
                marginTop={-(sizes.height * 0.35 - sizes.l)}>
                <Block
                  flex={0}
                  radius={sizes.sm}
                  marginHorizontal="8%"
                  shadow={!isAndroid} // disabled shadow on Android due to blur overlay + elevation issue
                >
                  <Block
                    blur
                    flex={0}
                    intensity={90}
                    radius={sizes.sm}
                    overflow="hidden"
                    justify="space-evenly"
                    tint={colors.blurTint}
                    paddingVertical={sizes.sm}>
                    {/* social buttons */}
                    <Block
                      row
                      flex={0}
                      align="center"
                      justify="center"
                      marginBottom={sizes.sm}
                      paddingHorizontal={sizes.xxl}>
                      <Block
                        flex={0}
                        height={1}
                        width="50%"
                        end={[1, 0]}
                        start={[0, 1]}
                        gradient={gradients.divider}
                      />
                      <Block
                        flex={0}
                        height={1}
                        width="50%"
                        end={[0, 1]}
                        start={[1, 0]}
                        gradient={gradients.divider}
                      />
                    </Block>
                    <Text h6 center marginHorizontal={sizes.sm}>
                      {t('common.prizeCountdown')}
                    </Text>
                    <Text></Text>
                    <Block paddingHorizontal={sizes.sm}>
                      <CountdownTimer storedDate={storedDate} />
                    </Block>
                  </Block>
                </Block>
              </Block>
            </>
          )}
        </Block>
      )}
    </Block>
  );
};

export default Prize;
