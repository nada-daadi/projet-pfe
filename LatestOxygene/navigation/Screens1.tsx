import React, { useEffect, useState } from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import {
  BottomTabBar,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { Articles, News, DrawerScreen } from '../screens';
import { useTheme, useTranslation } from '../hooks';
import CustomHeader from '../components/CustomHeader';
import { Dimensions, Linking, ScrollView, StyleSheet, Text as RNText, TouchableOpacity } from 'react-native';
import { Block, Image, Modal, Switch, Text, MiniPlayer, FloatingPillTabBar, FloatingTabBarWithPlayer } from '../components';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ONBOARDING_COMPLETED_KEY } from '../constants/storage';
import NewsDetails from '../components/NewsDetails';
import ProfileAnnouncer from '../screens/ProfileAnnouncer';
import Publicity from '../screens/Publicity';
import BackgroundTask from '../components/BackgroundTaskV0';
import NewsCategories from '../screens/NewsCategories';
import LiveScreen from '../screens/Live';
import NewMaps from '../screens/NewMaps';
import Login from '../screens/Login';
import RegisterOxygene from '../screens/RegisterOxygene';
import Onboarding from '../screens/Onboarding';
import Emission from '../screens/Emission';
import EmissionDetails from '../components/EmissionDetails';
import { useSelector } from 'react-redux';
import PrivacyPolicy from '../screens/PrivacyPolicy';
import FacebookReels from '../components/FacebookReels';
import FootballClassments from '@/components/FootballClassments';
import TeamDetails from '@/screens/TeamDetails';
import Competitions from '@/screens/Competitions';
import CompetitionsDetails from '@/screens/CompetitionsDetails';
import IPTV_Emission from '@/screens/IPTV_Emission';
import IPTV_Emission_Details from '@/screens/IPTV_Emission_Details';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AudioRecorder from '@/screens/AudioRecorder';
import IPTVEmissionDetails from '@/components/IPTVEmissionDetails';
import ForgotPassword from '@/screens/ForgotPassword';
import NewMapsPerson from '@/screens/NewMapsPerson';
import PrayerTimes from '@/screens/PrayerTimes';
import WeatherDetails from '@/screens/WeatherDetails';
import ProfileScreen from '../screens/ProfileScreen';
import AccountSettingsScreen from '../screens/AccountSettingsScreen';
import MyRecords from '../screens/MyRecords';
import AdminModerateComments from '../screens/AdminModerateComments';
import AdminManageUsers from '../screens/AdminManageUsers';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_BAR_HEIGHT = 56;

const MainNavigator = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [prayerTimes, setPrayerTimes] = useState(true);
  const [weather, setWeather] = useState(true);
  const [audioListner, setAudioListner] = useState(false);
  const windowWidth = Dimensions.get('window').width;

  const [actualitesListner, setActualitesListner] = useState(false);

  const { colors, sizes } = useTheme();

  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');

  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleHeaderPress = () => {
    const url = 'https://www.instagram.com/oxygenefm/'; // Replace with your website URL
    Linking.openURL(url).catch((err) =>
      console.error('An error occurred', err),
    );
  };

  const dimensions = useSelector((state: any) => state.languageReducer.dimension);
  const newsNotification = useSelector(
    (state: any) => state.languageReducer.newsNotification,
  );

  const handleWeather = async () => {
    const Weather = !weather;
    await AsyncStorage.setItem('weather', Weather.toString());
    setWeather(Weather);
  };

  const handlePrayerTimes = async () => {
    const PrayerTimes = !prayerTimes;
    await AsyncStorage.setItem('prayerTimes', PrayerTimes.toString());
    setPrayerTimes(PrayerTimes);
  };

  const handleAudio = async () => {
    const AudioListner = !audioListner;
    await AsyncStorage.setItem('audioListner', AudioListner.toString());
    setAudioListner(AudioListner);
  };

  const handleActualites = async () => {
    const AudioListner = !actualitesListner;
    await AsyncStorage.setItem('actualitesListner', AudioListner.toString());
    setActualitesListner(AudioListner);
  };

  const handleIconPress = () => {
    (navigation as any).navigate('ProfileScreen');
  };

  const Badge = ({ count }: { count: number }) => {
    return (
      <Block
        style={{
          position: 'absolute',
          right: -8,
          top: 0,
          backgroundColor: 'red',
          borderRadius: 9,
          width: 18,
          height: 18,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Text
          center
          marginTop={-2}
          marginRight={count > 8 ? -1 : 0}
          bold
          white
          size={11}>
          {count > 8 ? '9+' : count}
        </Text>
      </Block>
    );
  };

  return (
    <>
      <Modal
        id="ExampleModal"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text h3 center white paddingBottom={20}>
            {t('modal.title')}
          </Text>
          <Text h5 center white paddingBottom={40} paddingTop={10}>
            {t('modal.subTitle')}
          </Text>

          <Block
            style={{
              width: windowWidth - 60,
              justifyContent: 'space-between',
            }}
            row
            flex={0}
            align="center"
            paddingTop={20}>
            <Text h5 white style={{ maxWidth: windowWidth / 1.5 }}>
              {t('modal.option3')}
            </Text>
            <Switch
              style={{ marginLeft: 20 }}
              checked={audioListner}
              onPress={() => {
                handleAudio();
              }}
            />
          </Block>
          <Block
            style={{
              width: windowWidth - 60,
              justifyContent: 'space-between',
            }}
            row
            flex={0}
            align="center"
            paddingTop={20}>
            <Text h5 white style={{ maxWidth: windowWidth / 1.5 }}>
              Actualites
            </Text>
            <Switch
              style={{ marginLeft: 20 }}
              checked={actualitesListner}
              onPress={() => {
                handleActualites();
              }}
            />
          </Block>

          <Block
            flex={0}
            height={1}
            marginRight={sizes.md}
            marginVertical={sizes.sm}
            gradient={['rgba(255,255,255,0)', 'white', 'rgba(255,255,255,0)']}
          />
          <Block
            style={{
              width: windowWidth - 60,
              justifyContent: 'space-between',
            }}
            row
            flex={0}
            align="center"
            paddingTop={20}>
            <Text h5 white style={{ maxWidth: windowWidth / 1.5 }}>
              {t('modal.option1')}
            </Text>
            <Switch
              style={{ marginLeft: 20 }}
              checked={prayerTimes}
              onPress={() => {
                handlePrayerTimes();
              }}
            />
          </Block>
          <Block
            style={{
              width: windowWidth - 60,
              justifyContent: 'space-between',
            }}
            row
            flex={0}
            align="center"
            paddingTop={20}>
            <Text h5 white>
              {t('modal.option2')}
            </Text>
            <Switch
              style={{ marginLeft: 20 }}
              checked={weather}
              onPress={() => {
                handleWeather();
              }}
            />
          </Block>
          <Text white center paddingBottom={20} paddingTop={70}>
            <FontAwesome name="exclamation-circle" /> {t('modal.note') + ' '}
            <FontAwesome name="exclamation-circle" />
          </Text>
        </ScrollView>
      </Modal>
      <BackgroundTask />
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            elevation: 0,
          },
        }}
        tabBar={(props) => <FloatingTabBarWithPlayer {...props} />}>
        <Tab.Screen
          name="Home"
          component={Articles}
          options={{
            headerStyle: {
              backgroundColor: colors.card,
              elevation: 0,
              shadowOpacity: 0,
            },
            headerTitle: () => (
              <CustomHeader
                owner="home"
                title={t('home.title')}
                onPress={() => { handleHeaderPress(); }}
                onPressIcon={() => { handleIconPress(); }}
              />
            ),
            headerShown: false,
            tabBarLabel: t('screens.home') || 'Accueil',
            tabBarLabelStyle: { fontSize: 10 },
            tabBarActiveTintColor: colors.primary.toString(),
            tabBarInactiveTintColor: colors.text.toString(),
            tabBarIcon: ({ color, size }) => (
              <FontAwesome name="home" color={color} size={23} />
            ),
          }}
        />

        <Tab.Screen
          name="News"
          component={News}
          options={{
            headerShown: false,
            tabBarLabel: t('navigation.profile') || 'News',
            tabBarLabelStyle: { fontSize: 10 },
            tabBarActiveTintColor: colors.primary.toString(),
            tabBarInactiveTintColor: colors.text.toString(),
            tabBarIcon: ({ color, size }) => (
              <Block flex={0} align="center" justify="center">
                <FontAwesome
                  name="globe"
                  color={color}
                  size={23}
                />
                {newsNotification > 0 && <Badge count={newsNotification} />}
              </Block>
            ),
          }}
        />

        <Tab.Screen
          name="Live"
          component={LiveScreen}
          options={{
            headerShown: false,
            tabBarLabel: t('screens.components') || 'Live',
            tabBarActiveTintColor: colors.primary.toString(),
            tabBarInactiveTintColor: colors.text.toString(),
            tabBarIcon: ({ color, size }) => (
              <FontAwesome name="microphone" color={color} size={23} />
            ),
            tabBarLabelStyle: { fontSize: 10 },
          }}
        />

        <Tab.Screen
          name="Emissions"
          component={IPTV_Emission}
          options={{
            headerShown: false,
            tabBarLabel: t('publicity.record') || 'Émissions',
            tabBarLabelStyle: { fontSize: 10 },
            tabBarActiveTintColor: colors.primary.toString(),
            tabBarInactiveTintColor: colors.text.toString(),
            tabBarIcon: ({ color, size }) => (
              <FontAwesome5 name="video" color={color} size={23} />
            ),
          }}
        />

      </Tab.Navigator>
    </>
  );
};
const RootNavigator = () => {
  const _translation2 = useTranslation();
  const t = _translation2?.t ?? (() => '');
  const [initialRouteName, setInitialRouteName] = useState<'Onboarding' | 'Main' | null>(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const shown = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
        if (isMounted) {
          setInitialRouteName(shown === 'true' ? 'Main' : 'Onboarding');
        }
      } catch (error) {
        if (isMounted) {
          setInitialRouteName('Onboarding');
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!initialRouteName) {
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        ...TransitionPresets.ModalSlideFromBottomIOS, // or any other preset
      }}>
      <Stack.Screen
        name="Onboarding"
        component={Onboarding}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Main"
        component={MainNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={NewsDetails}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Announcer"
        component={ProfileAnnouncer}
        options={{ title: t('navigation.profile'), headerShown: false }}
      />
      <Stack.Screen
        name="Signup"
        component={RegisterOxygene}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPassword}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Publicity"
        component={NewMaps}
        options={{ title: t('navigation.pub'), headerShown: true }}
      />
      <Stack.Screen
        name="Emission"
        component={Emission}
        options={{ title: t('publicity.record'), headerShown: true }}
      />
      <Stack.Screen
        name="FootballClassments"
        component={FootballClassments}
        options={{
          title: t('emission.EmissionDetails'),
          headerShown: false,
          headerTransparent: false,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="Competitions"
        component={Competitions}
        options={{
          title: t('common.competitions'),
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="CompetitionDetails"
        component={CompetitionsDetails}
        options={{
          title: t('emission.EmissionDetails'),
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="TeamDetails"
        component={TeamDetails}
        options={{
          headerShown: false,
          headerTransparent: false,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="EmissionDetails"
        component={EmissionDetails}
        options={{
          title: t('emission.EmissionDetails'),
          headerShown: true,
          headerTransparent: true,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="IPTVEmissionDetails"
        component={IPTVEmissionDetails}
        options={{
          title: t('emission.EmissionDetails'),
          headerShown: false,
          headerTransparent: true,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="News"
        component={NewsCategories}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Pub"
        component={Publicity}
        options={{ title: t('navigation.pub'), headerShown: true }}
      />
      <Stack.Screen
        name="Privacy"
        component={PrivacyPolicy}
        options={{ title: t('emission.privacy'), headerShown: true }}
      />
      <Stack.Screen
        name="Reels"
        component={FacebookReels}
        options={{
          title: 'Reels',
          headerShown: true,
          headerTransparent: true,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="IPTV_Details"
        component={IPTV_Emission_Details}
        options={{
          title: '',
          headerShown: true,
          headerTransparent: true,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="AudioRecorder"
        component={AudioRecorder}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="NewMapsPerson"
        component={NewMapsPerson}
        options={{
          title: '',
          headerShown: true,
          headerTransparent: true,
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="PrayerTimes"
        component={PrayerTimes}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="WeatherDetails"
        component={WeatherDetails}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={DrawerScreen}
        options={{ title: t('navigation.settings'), headerShown: true }}
      />
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AccountSettingsScreen"
        component={AccountSettingsScreen}
        options={{
          title: t('common.account') || 'Gestion du compte',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="MyRecords"
        component={MyRecords}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminModerateComments"
        component={AdminModerateComments}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminManageUsers"
        component={AdminManageUsers}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
