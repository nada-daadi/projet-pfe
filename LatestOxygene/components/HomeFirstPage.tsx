import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import { useTheme, useTranslation } from '../hooks';
import { useData } from '../hooks';
import PrayerArticle from '../components/PrayerArticle';
import WeatherArticle from '../components/WeatherArticle';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import CarouselScreen from '../screens/Carousel';
import PubHolder from './PubHolder';
import Block from './Block';
import Text from './Text';
import Image from './Image';
import NewsHolder from './NewsHolder';
import cheerio from 'cheerio';
import { useDispatch, useSelector } from 'react-redux';
import * as homeActions from '../redux/actions/Language/index';
import FootballHome from './FootballHome';
import RecordHolder from './RecordHolder';
import WeatherWidget from './WeatherWidget';
import PrayerWidget from './PrayerWidget';
import SkeletonCard from './SkeletonCard';
import SkeletonList from './SkeletonList';
import SkeletonRect from './SkeletonRect';
import SkeletonText from './SkeletonText';
import AppSectionCard from './AppSectionCard';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
const EmissionHolder = React.lazy(() => import('./EmissionHolder'));
const NewsAccuiel = React.lazy(() => import('./NewsAccuiel'));

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

interface HomeFirstPageProps {
  onScroll?: any;
  headerHeight?: number;
}

const HomeFirstPage = ({ onScroll, headerHeight = 0 }: HomeFirstPageProps) => {
  const _translation = useTranslation();
  const t = _translation?.t ?? (() => '');
  const dispatch = useDispatch();
  const reduxObject = useSelector((state: any) => state.languageReducer);
  const [newsLoaded, setNewsLoaded] = useState(false);
  const [emissionLoaded, setEmissionLoaded] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [adLoaded, setAdLoaded] = useState(false);
  const { sizes, colors, assets } = useTheme();
  const { user } = useData();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [allPrayerTimes, setAllPrayerTimes] = useState({});
  const currentDate = moment().format('YYYY-MM-DD');
  const [nextPrayer, setNextprayer] = useState<string | undefined>(undefined);
  // const [prayerTime, setPrayerTime] = useState();
  const [topTeams, setTopTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const bottomOverlaySpace =
    70 + Math.max(insets.bottom, 16) + 60 + 12 + sizes.sm;

  const options = {
    method: 'GET',
    url: 'https://www.meteo.tn/horaire_gouvernorat/' + currentDate + '/361/634',
  };

  const isToday = async (storedData: any) => {
    const today = new Date();
    try {
      if (storedData) {
        return storedData.day === moment(today).format('DD/MM/YYYY');
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error retrieving data:', error);
      return false;
    }
  };

  const getValidTimes = (groupedTime: any, currentTime: number) => {
    const times = Object.entries(groupedTime)
      .map(([key, time]: [string, any]) => {
        const [hours, minutes] = String(time).split(':').map(Number);
        const timeInMinutes = hours * 60 + minutes;
        return { key, time, timeInMinutes };
      })
      .sort((a, b) => a.timeInMinutes - b.timeInMinutes); // Sort by time

    // Filter times greater than currentTime
    const validTimes = times.filter(
      ({ timeInMinutes }) => timeInMinutes > currentTime,
    );

    // If no valid times remain (e.g., after `isha`), return `sobh`
    if (validTimes.length === 0) {
      return [times.find(({ key }) => key === 'sobh')]; // Return only `sobh`
    }

    return validTimes;
  };

  const findNearestTime = (
    validTimes: Array<{ key: string; time: string }>,
    currentTime: number,
    groupedTime: any,
  ) => {
    let nearestTime = null;
    let minDifference = Infinity;

    for (const { key, time } of validTimes) {
      const [hours, minutes] = time.split(':').map(Number);
      const timeInMinutes = hours * 60 + minutes;
      const difference = timeInMinutes - currentTime;

      if (difference < minDifference) {
        nearestTime = { key, time };
        minDifference = difference;
      }
    }

    return nearestTime || { key: 'sobh', time: groupedTime?.sobh };
  };

  const fetchData = async () => {
    try {
      let groupedTime;
      const rawData = await AsyncStorage.getItem('groupedTimesData');
      const storedData = rawData ? JSON.parse(rawData) : undefined;
      const today = await isToday(storedData);

      // Use cached data if available and valid, otherwise fetch new data
      if (storedData && today) {
        groupedTime = storedData.groupedTimes;
      } else {
        const response = await axios.request(options);
        console.log('fetched');
        groupedTime = {
          isha: response.data.data.isha,
          sobh: response.data.data.sobh,
          dhohr: response.data.data.dhohr,
          aser: response.data.data.aser,
          maghrib: response.data.data.magreb,
        };

        // Store new data
        const dataToStore = {
          day: moment(new Date()).format('DD/MM/YYYY'),
          groupedTimes: groupedTime,
        };

        await AsyncStorage.setItem(
          'groupedTimesData',
          JSON.stringify(dataToStore),
        );
      }

      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes(); // Current time in minutes
      // Get valid times (times that haven't passed)
      const validTimes = getValidTimes(groupedTime, currentTime);
      // Find the nearest valid prayer time
      const nearestTime = findNearestTime(validTimes as any, currentTime, groupedTime);

      if (nearestTime.key !== nextPrayer) {
        console.log('Nearest time:', nearestTime.key);
        setNextprayer(nearestTime.key);
        // setPrayerTime(nearestTime.time);
        setAllPrayerTimes(groupedTime);
      }
    } catch (error) {
      console.log(error);
      const rawData = await AsyncStorage.getItem('groupedTimesData');
      const storedData = rawData ? JSON.parse(rawData) : undefined;

      if (storedData) {
        const groupedTime = storedData.groupedTimes;
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        // Get valid times and find the nearest time from the fallback
        const validTimes = getValidTimes(groupedTime, currentTime);
        const nearestTime = findNearestTime(validTimes as any, currentTime, groupedTime);

        if (nearestTime.key !== nextPrayer) {
          console.log('Nearest time:', nearestTime.key);
          setNextprayer(nearestTime.key);
          // setPrayerTime(nearestTime.time);
          setAllPrayerTimes(groupedTime);
        }
      }
    }
  };

  // const handleIconPress = async () => {
  //   const weather = await AsyncStorage.getItem('weatherValues');
  //   const prayerTimes = await AsyncStorage.getItem('prayerTimes');
  //   const audioListner = await AsyncStorage.getItem('audioListner');
  //   const actualitesListner = await AsyncStorage.getItem('actualitesListner');

  //   if (audioListner) {
  //     setAudioListner(JSON.parse(audioListner));
  //   }
  //   if (actualitesListner) {
  //     setActualitesListner(JSON.parse(actualitesListner));
  //   }
  //   if (weather) {
  //     setWeather(JSON.parse(weather));
  //   }
  //   if (prayerTimes) {
  //     setPrayer(JSON.parse(prayerTimes));
  //   }
  //   console.log(audioListner, actualitesListner, weather, prayerTimes, 'hiii');
  // };

  // const TestLoading = async () => {
  //   const weatherStorage = await AsyncStorage.getItem('weatherValues');
  //   const prayerTimesStorage = await AsyncStorage.getItem('prayerTimes');
  //   const audioListnerStorage = await AsyncStorage.getItem('audioListner');
  //   const actualitesListnerStorage = await AsyncStorage.getItem(
  //     'actualitesListner',
  //   );
  //   console.log(
  //     weatherStorage,
  //     prayerTimesStorage,
  //     audioListnerStorage,
  //     actualitesListnerStorage,
  //     '---',
  //     audioListner !== JSON.parse(audioListnerStorage),
  //     actualitesListner !== JSON.parse(actualitesListnerStorage),
  //     weather !== JSON.parse(weatherStorage),
  //     prayer !== JSON.parse(prayerTimesStorage),
  //   );

  //   if (
  //     audioListner !== JSON.parse(audioListnerStorage) ||
  //     actualitesListner !== JSON.parse(actualitesListnerStorage) ||
  //     weather !== JSON.parse(weatherStorage) ||
  //     prayer !== JSON.parse(prayerTimesStorage)
  //   ) {
  //     handleIconPress();
  //   }
  // };

  // useEffect(() => {
  //   TestLoading();
  // }, [isFocused]);

  useEffect(() => {
    fetchData();
  }, [reduxObject.prayer]);

  //Prayer Times
  const PrayerTimes = {
    image: require('../assets/images/Prayer_Times/sobh.jpg'),
    allPrayerTimes,
  };

  const [prayerTimes, setPrayerTimes] = useState(PrayerTimes);

  useEffect(() => {
    console.log(nextPrayer);
    if (nextPrayer) {
      const PrayerTimes = {
        image: require(`../assets/images/Prayer_Times/sobh.jpg`),
        nextPrayer,
        allPrayerTimes,
      };
      setPrayerTimes(PrayerTimes);
    }
  }, [allPrayerTimes]);

  const fetchNews = async (url: string) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const newsItems: any[] = [];

      $('ul.posts-items li.post-item').each((index, element) => {
        const postElement = $(element);
        const title = postElement.find('.post-title a').text();
        const description = postElement.find('.post-excerpt').text();
        let imageUrl = postElement.find('img').attr('data-src');
        if (imageUrl) {
          imageUrl = imageUrl.replace('-390x220', ''); // Remove '-390x220' from the URL
        }
        const author = postElement.find('.author-name').text();
        const authorLink = postElement.find('.author-name').attr('href');
        const date = postElement.find('.date').text();
        const views = postElement.find('.meta-views').text();
        const postLink = postElement.find('.post-title a').attr('href');
        newsItems.push({
          title,
          description,
          imageUrl,
          author,
          authorLink,
          date,
          views,
          postLink,
        });
      });
      if (reduxObject.news && reduxObject.news[0]) {
        if (newsItems[0].title !== reduxObject.news[0].title) {
          await (dispatch as any)(homeActions.news(newsItems));
          const lastKnownArticleIndex = newsItems.findIndex(
            (article) => article.title === reduxObject.news[0]?.title,
          );

          // Determine the start index for new articles
          const newArticlesToNotify = newsItems.slice(0, lastKnownArticleIndex);
          if (newArticlesToNotify.length > 0)
            await (dispatch as any)(
              homeActions.newsNotification(newArticlesToNotify.length),
            );
          console.log(newArticlesToNotify.length);
        }
      }
      // else {
      //   await dispatch(homeActions.news(newsItems));
      // }
      (dispatch as any)(homeActions.news(newsItems));
      setNewsLoaded(true);
    } catch (error) {
      console.log('Error fetching news:', error);

      if (reduxObject.news.length > 0) setNewsLoaded(true);
    }
  };
  const fetchTopTeams = async () => {
    try {
      // Retrieve the stored data once at the beginning
      const data = await AsyncStorage.getItem('teamsClassments');
      const storedData = data ? JSON.parse(data) : null;
      const today = await isToday(storedData);
      const currentHour = new Date().getHours(); // Get the current hour (0-23)

      // Check if the stored data is valid and up-to-date, and if no fetch is needed
      if (storedData && storedData.teamsData && today && currentHour <= 16) {
        return setTopTeams(storedData.teamsData); // Early exit if the data is valid
      }

      // Fetch fresh data if needed
      const urls = [
        'https://api.football-data.org/v4/competitions/PD/standings',
        'https://api.football-data.org/v4/competitions/PL/standings',
      ];
      const token = '86fd3b02d40e4780b85f3e006ac7f46f';

      const responses = await Promise.all(
        urls.map((url) =>
          fetch(url, {
            method: 'GET',
            headers: {
              'X-Auth-Token': token,
              'Content-Type': 'application/json',
            },
          }).then(async (response) => {
            const payload = await response.json();
            return response.ok ? payload : null;
          }),
        ),
      );

      const teamsLaLiga =
        responses[0]?.standings?.[0]?.table && Array.isArray(responses[0].standings[0].table)
          ? responses[0].standings[0].table
          : [];
      const teamsPL =
        responses[1]?.standings?.[0]?.table && Array.isArray(responses[1].standings[0].table)
          ? responses[1].standings[0].table
          : [];

      // Combine teams from both leagues into one array
      const combinedTeams = [
        { league: 'La Liga', teams: teamsLaLiga },
        { league: 'Premier League', teams: teamsPL },
      ];

      // Store the fetched data in AsyncStorage only if at least one league has data
      if (teamsLaLiga.length > 0 || teamsPL.length > 0) {
        const dataToStore = {
          day: moment(new Date()).format('DD/MM/YYYY'),
          teamsData: combinedTeams,
        };

        // Store data only if there is an actual update
        if (
          !storedData ||
          JSON.stringify(storedData.teamsData) !== JSON.stringify(combinedTeams)
        ) {
          await AsyncStorage.setItem(
            'teamsClassments',
            JSON.stringify(dataToStore),
          );
        }
      }

      // If we got any data from API, use it; otherwise use stored data as fallback
      if (teamsLaLiga.length > 0 || teamsPL.length > 0) {
        setTopTeams(combinedTeams);
      } else if (storedData?.teamsData) {
        setTopTeams(storedData.teamsData);
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      // Fallback to stored data if fetch fails
      const data = await AsyncStorage.getItem('teamsClassments');
      const storedData = data ? JSON.parse(data) : null;
      setTopTeams(storedData ? storedData.teamsData : []); // Return empty array if no stored data
    }
  };

  const fetchMatches = async () => {
    try {
      // Retrieve data from AsyncStorage only once
      const rawData = await AsyncStorage.getItem('matches');
      const storedData = rawData ? JSON.parse(rawData) : null;
      // const today = await isToday(storedData);
      // const currentHour = new Date().getHours(); // Get the current hour (0-23)

      // If stored data is valid and up-to-date, exit early
      // if (storedData && today && currentHour <= 16) {
      //   console.log(storedData.matchData);

      //   await setMatches(storedData.matchData); // Early return if data is valid
      //   return;
      // }

      // Fetch new data if no valid stored data or if it needs updating
      const url = 'https://api.football-data.org/v4/matches';
      const token = '86fd3b02d40e4780b85f3e006ac7f46f';
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-Auth-Token': token,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch matches');
      }

      const apiData = await response.json(); // Changed variable name from `data` to `apiData`
      const matchData = apiData.matches;

      if (matchData.length > 0) {
        const groupedMatches = matchData.reduce((acc: any, match: any) => {
          const league = match.competition.name;

          // Skip the Brazilian and English leagues
          if (
            league === 'Campeonato Brasileiro Série A' ||
            league === 'Championship'
          ) {
            return acc;
          }

          // Group the remaining matches
          if (!acc[league]) {
            acc[league] = [];
          }
          acc[league].push(match);
          return acc;
        }, {});
        const dataToStore = {
          day: moment(new Date()).format('DD/MM/YYYY'),
          matchData: groupedMatches,
        };

        // Store only if data has changed or no previous data exists
        if (
          !storedData ||
          JSON.stringify(storedData.matchData) !== JSON.stringify(matchData)
        ) {
          await AsyncStorage.setItem('matches', JSON.stringify(dataToStore));
        }

        setMatches(matchData); // Update the state with new match data
      }
    } catch (error) {
      console.log('Error fetching matches:', error);
      // Fallback to previously stored data in case of failure
      const rawData = await AsyncStorage.getItem('matches');
      const storedData = rawData ? JSON.parse(rawData) : null;
      setMatches(storedData ? storedData.matchData : []); // Set an empty array if no data is found
    }
  };

  const fetchEmission = async (url: string) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const emissionItems: any[] = [];

      $('ul.posts-items li.post-item').each((index, element) => {
        const postElement = $(element);
        const title = postElement.find('.post-title a').text();
        const description = postElement.find('.post-excerpt').text();
        const imageUrl = postElement.find('img').attr('data-src');
        const author = postElement.find('.author-name').text();
        const authorLink = postElement.find('.author-name').attr('href');
        const date = postElement.find('.date').text();
        const views = postElement.find('.meta-views').text();
        const postLink = postElement.find('.post-title a').attr('href');
        emissionItems.push({
          title,
          description,
          imageUrl,
          author,
          authorLink,
          date,
          views,
          postLink,
        });
      });
      if (reduxObject.emission && reduxObject.emission[0]) {
        if (emissionItems[0].title !== reduxObject.emission[0].title) {
          await (dispatch as any)(homeActions.emission(emissionItems));
        }
      } else {
        await (dispatch as any)(homeActions.emission(emissionItems));
      }
      setEmissionLoaded(true);
    } catch (error) {
      console.log('Error fetching emission:', error);
      if (reduxObject.emission.length > 0) setEmissionLoaded(true);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    setAdLoaded(false);
    fetchMatches();
    fetchTopTeams();
    await fetchEmission('https://www.radiooxygene.tn/category/emissions/');
    await fetchNews('https://www.radiooxygene.tn/category/actualites/');
    setRefreshing(false);
  };
  useEffect(() => {
    const initialiser = async () => {
      setPageLoading(true);
      await Promise.allSettled([
        fetchMatches(),
        fetchTopTeams(),
        fetchEmission('https://www.radiooxygene.tn/category/emissions/'),
        fetchNews('https://www.radiooxygene.tn/category/actualites/'),
      ]);
      setPageLoading(false);
    };
    initialiser();
  }, []);

  useEffect(() => {
    let adTimeout: NodeJS.Timeout;
    if (!pageLoading && !adLoaded) {
      adTimeout = setTimeout(() => {
        setAdLoaded(true);
      }, 5000);
    }
    return () => clearTimeout(adTimeout);
  }, [pageLoading, adLoaded]);

  const navigateToNews = useCallback(() => {
    (navigation as any).navigate(t('navigation.profile'));
  }, [navigation, t]);

  const navigateToCompetitions = useCallback(() => {
    (navigation as any).navigate('Competitions');
  }, [navigation]);

  const navigateToEmission = useCallback(() => {
    (navigation as any).navigate('Emissions');
  }, [navigation]);

  const sectionBlock = (
    title: string,
    component: React.ReactNode,
    options?: { flat?: boolean; actionLabel?: string; onActionPress?: () => void },
  ) => (
    <AppSectionCard
      title={title}
      actionLabel={options?.actionLabel}
      onActionPress={options?.onActionPress}
      contentStyle={options?.flat ? styles.sectionBodyFlat : styles.sectionBody}>
      {component}
    </AppSectionCard>
  );

  // Memoized: prevents rebuilding all 8 sections (and their JSX) on every
  // render. Without this, every setState (loading flags, ad, etc.) caused
  // FlatList to re-diff every row — which jammed the scroll thread.
  const dataItems = useMemo(() => [
    {
      id: 'pub',
      component: sectionBlock(
        t('Home_Menu.title5'),
        <View style={{ minHeight: 210 }}>
          {(pageLoading || !adLoaded) && (
            <SkeletonRect width={'100%'} height={210} borderRadius={24} />
          )}
          <View style={(pageLoading || !adLoaded) ? { opacity: 0, position: 'absolute', width: '100%', zIndex: -1 } : {}}>
            <PubHolder
              object={reduxObject}
              onAdLoaded={() => setAdLoaded(true)}
              onAdFailedToLoad={() => setAdLoaded(true)}
            />
          </View>
        </View>
      ),
    },
    {
      id: 'widgets',
      component: sectionBlock(
        t('common.utilities'),
        pageLoading ? (
          <Block row marginTop={sizes.sm}>
            <Block flex={1} paddingRight={sizes.sm / 2}>
              <SkeletonRect width={'100%'} height={136} borderRadius={22} />
            </Block>
            <Block flex={1} paddingLeft={sizes.sm / 2}>
              <SkeletonRect width={'100%'} height={136} borderRadius={22} />
            </Block>
          </Block>
        ) : (
          <Block row marginTop={sizes.sm}>
            <Block flex={1} paddingRight={sizes.sm / 2}>
              <WeatherWidget compact />
            </Block>
            <Block flex={1} paddingLeft={sizes.sm / 2}>
              <PrayerWidget
                nextPrayer={nextPrayer}
                allPrayerTimes={allPrayerTimes}
                compact
              />
            </Block>
          </Block>
        ),
      ),
    },
    {
      id: 'news',
      component: sectionBlock(
        t('common.latestNews'),
        pageLoading ? (
          <SkeletonList
            itemCount={3}
            contentPaddingHorizontal={0}
            contentPaddingVertical={0}
            renderItemSkeleton={() => (
              <View style={{ marginRight: sizes.sm }}>
                <SkeletonRect
                  width={reduxObject.dimension?.width * 0.68}
                  height={230}
                  borderRadius={22}
                />
              </View>
            )}
          />
        ) : (
          <NewsHolder object={reduxObject} />
        ),
        { actionLabel: t('common.showMore'), onActionPress: navigateToNews },
      ),
    },
    {
      id: 'football',
      component: sectionBlock(
        t('common.competitions'),
        pageLoading ? (
          <SkeletonList
            itemCount={2}
            contentPaddingHorizontal={0}
            contentPaddingVertical={sizes.sm}
            renderItemSkeleton={() => (
              <View
                style={{
                  marginBottom: sizes.sm,
                }}>
                <SkeletonRect width={'100%'} height={150} borderRadius={22} />
              </View>
            )}
          />
        ) : (
          <FootballHome
            reduxObject={reduxObject}
            matches={matches}
            topTeams={topTeams}
          />
        ),
        { actionLabel: t('common.showMore'), onActionPress: navigateToCompetitions },
      ),
    },
    {
      id: 'emissionHolder',
      component: sectionBlock(
        t('emission.emissionList'),
        pageLoading ? (
          <SkeletonList
            itemCount={2}
            contentPaddingHorizontal={0}
            contentPaddingVertical={sizes.sm}
            renderItemSkeleton={() => (
              <View style={{ marginBottom: sizes.sm }}>
                <SkeletonRect width={'100%'} height={172} borderRadius={22} />
              </View>
            )}
          />
        ) : (
          <Suspense fallback={<SkeletonCard withAvatar={false} imageHeight={130} />}>
            <EmissionHolder object={reduxObject} />
          </Suspense>
        ),
        { actionLabel: t('common.showMore'), onActionPress: navigateToEmission },
      ),
    },
    {
      id: 'newsSection',
      component: sectionBlock(
        t('common.newsTitle'),
        pageLoading ? (
          <SkeletonList
            itemCount={3}
            contentPaddingHorizontal={0}
            contentPaddingVertical={sizes.sm}
            renderItemSkeleton={() => (
              <View style={{ marginBottom: sizes.sm }}>
                <SkeletonRect width={'100%'} height={210} borderRadius={22} />
              </View>
            )}
          />
        ) : (
          <Suspense fallback={<SkeletonCard withAvatar={false} imageHeight={130} />}>
            <NewsAccuiel object={reduxObject} />
          </Suspense>
        ),
      ),
    },
    {
      id: 'record',
      component:
        !pageLoading &&
        sectionBlock(t('common.message'), <RecordHolder />, { flat: true }),
    },
    {
      id: 'footer',
      component: (
        <Text gray semibold marginBottom={5} marginTop={15} center size={10}>
          {'© ' +
            new Date().getFullYear() +
            ' ' +
            t('app.fullRadioName') +
            ', Inc. ' +
            t('home.CopyRights')}
        </Text>
      ),
    },
  ], [
    pageLoading, adLoaded, reduxObject, nextPrayer, allPrayerTimes,
    matches, topTeams, sizes, t,
    navigateToNews, navigateToCompetitions, navigateToEmission,
    setAdLoaded, refreshing,
  ]);

  // Stable reference: FlatList uses renderItem reference equality to decide
  // whether to re-render rows. A new function on every render = all rows
  // re-render during scroll. useCallback([]) gives a permanent stable ref.
  const renderItem = useCallback(({ item }: { item: any }) => {
    return item.component ?? null;
  }, []);

  return (
    <Block style={{ backgroundColor: colors.background }}>
      {/* Main Content in FlatList */}
      {refreshing ? (
        <SkeletonList
          itemCount={6}
          contentPaddingHorizontal={sizes.sm}
          contentPaddingVertical={sizes.s}
          renderItemSkeleton={() => (
            <View
              pointerEvents="none"
              style={styles.skeletonSection}>
              <SkeletonText lineCount={1} width={'40%'} style={{ marginBottom: 14 }} />
              <SkeletonRect width={'100%'} height={150} borderRadius={16} />
            </View>
          )}
        />
      ) : (
        <AnimatedFlatList
          onScroll={onScroll}
          scrollEventThrottle={16}
          onRefresh={refresh}
          refreshing={refreshing}
          showsVerticalScrollIndicator={false}
          data={dataItems}
          renderItem={renderItem}
          keyExtractor={(item: any) => item.id}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={7}
          removeClippedSubviews
          contentContainerStyle={{
            paddingTop: headerHeight + sizes.xs,
            paddingBottom: bottomOverlaySpace,
            paddingHorizontal: sizes.sm,
          }}
        />
      )}
    </Block>
  );
};

const styles = StyleSheet.create({
  homeHeader: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 12,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBody: {
    overflow: 'hidden',
  },
  sectionBodyFlat: {
    overflow: 'hidden',
  },
  skeletonSection: {
    paddingVertical: 20,
    borderTopWidth: 0.5,
    borderTopColor: '#E9ECEF',
    overflow: 'hidden',
  },
});

export default HomeFirstPage;
