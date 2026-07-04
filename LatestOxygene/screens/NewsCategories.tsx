import React, {useState, useEffect} from 'react';
import {ActivityIndicator, FlatList, TouchableOpacity} from 'react-native';
import axios from 'axios';
import cheerio from 'cheerio';
import {
  Block,
  Button,
  Image,
  SkeletonList,
  SkeletonRect,
  SkeletonText,
  Text,
} from '../components';
import {useTheme, useTranslation} from '../hooks';
import {FontAwesome} from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import {Linking} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import * as newsActions from '../redux/actions/Language/index';
import {RefreshControl} from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

const NewsCategories = (name) => {
  const [news, setNews] = useState([]);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const newsList = useSelector((state) => state.languageReducer);
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    console.log('here');
    setRefreshing(true);
    setNews([]);
    await fetchNews(
      'https://www.radiooxygene.tn/category/actualites/' + category,
    );
    setRefreshing(false);
  };
  const {assets, colors, gradients, sizes} = useTheme();

  const fetchNews = async (url) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const newsItems = [];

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
      if (news.length === 0)
        dispatch(
          newsActions.newsStore({
            object: newsItems,
            type: name.route.params.name,
          }),
        );
      setNews((prevNews) => [...prevNews, ...newsItems]);
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    } catch (error) {
      console.log('Error fetching news:', error);
    }
  };

  useEffect(() => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected === false) {
        if (newsList.newsStore[name.route.params.name])
          setNews(newsList.newsStore[name.route.params.name]);
      }
    });
  }, []);

  useEffect(() => {
    const category = name.route.params.name;
    let categoryName = '';
    switch (category) {
      case 'Sports':
        setCategory('sport-actualites/');
        categoryName = 'sport-actualites/';
        break;
      case 'National':
        setCategory('national/');
        categoryName = 'national/';
        break;
      case 'Economy':
        setCategory('economie/');
        categoryName = 'economie/';
        break;
      case 'Weather':
        setCategory('environement/');
        categoryName = 'environement/';
        break;
      case 'Health':
        setCategory('sante/');
        categoryName = 'sante/';
        break;
      case 'Regional':
        setCategory('regional/');
        categoryName = 'regional/';
        break;
      case 'Technology':
        setCategory('technologie/');
        categoryName = 'technologie/';
        break;
      default:
        setCategory('/');
        categoryName = '/';
        break;
    }
    console.log('name= ', name.route.params.name);
    fetchNews(
      'https://www.radiooxygene.tn/category/actualites/' + categoryName,
    );
  }, []);
  const nextPage = () => {
    setLoading(true);
    fetchNews(
      'https://www.radiooxygene.tn/category/actualites/' +
        category +
        'page/' +
        (page + 1) +
        '/',
    );
    setPage(page + 1);
  };

  const renderFooter = () => {
    if (news.length === 0 || loading === true) {
      return (
        <ActivityIndicator
          color="#00FFFF"
          size="large"
          style={news.length === 0 && {marginVertical: 200}}
        />
      );
    } else {
      return (
        <TouchableOpacity
          onPress={() => {
            handleEndReached();
          }}>
          <Text center bold color={'#40E0D0'} marginTop={10}>
            {t('home.LoadingArticles')}
          </Text>
          <Block
            flex={0}
            height={1}
            gradient={['transparent', '#40E0D0', 'transparent']} // Turquoise to a darker teal gradient
            marginBottom={15}
          />
        </TouchableOpacity>
      );
    }
  };

  const handleEndReached = () => {
    if (!loading) {
      nextPage(); // Fetch more data when end of the list is reached
    }
  };

  const openWebsite = (url) => {
    Linking.openURL(url).catch((err) =>
      console.error('An error occurred', err),
    );
  };

  const isInitialLoading = loading && news.length === 0;

  return (
    <Block>
      <Block
        color={colors.card}
        style={
          news.length > 0
            ? {minHeight: newsList.dimension.rotated ? 48 : 80}
            : {maxHeight: 80}
        }
        paddingHorizontal={sizes.padding}>
        <Button
          style={{marginTop: newsList.dimension.rotated ? 0 : 30}}
          row
          flex={0}
          justify="flex-start"
          onPress={() => navigation.goBack()}>
          <Image
            radius={0}
            width={8}
            height={12}
            color={colors.text}
            source={assets.arrow}
            transform={[{rotate: '180deg'}]}
          />
          <Text h5 marginLeft={sizes.s}>
            {t('news.' + name.route.params.name)}
          </Text>
        </Button>
      </Block>

      {isInitialLoading ? (
        <SkeletonList
          itemCount={5}
          contentPaddingHorizontal={sizes.padding}
          contentPaddingVertical={sizes.sm}
          renderItemSkeleton={() => (
            <Block card padding={sizes.sm} marginTop={sizes.sm} pointerEvents="none">
              <SkeletonRect width="100%" height={170} borderRadius={12} style={{marginBottom: 10}} />
              <SkeletonText lineCount={2} width={['85%', '70%']} style={{marginBottom: sizes.s}} />
              <SkeletonText lineCount={2} width={['100%', '80%']} height={10} />
            </Block>
          )}
        />
      ) : (
        <FlatList
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          data={news}
          keyExtractor={(item, index) => index.toString()}
          ListFooterComponent={renderFooter}
          style={{paddingHorizontal: sizes.padding}}
          contentContainerStyle={{paddingBottom: sizes.l}}
          onEndReached={handleEndReached} // Handle end reached event
          onEndReachedThreshold={0.1}
          renderItem={({item}) => (
            <Block card padding={sizes.sm} marginTop={sizes.sm}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Details', {postLink: item.postLink})
                }>
                {parseInt(item.views.replace(/\s+/g, ''), 10) > 500 && (
                  <AnimatedLottieView
                    source={require('../assets/videos/TamedFireV2.json')}
                    autoPlay={true}
                    loop={true}
                    style={{
                      position: 'absolute',
                      zIndex: 5,
                      top: -8,
                      right: -8,
                      alignSelf: 'flex-end',
                      width: 55,
                      height: 55,
                    }}
                  />
                )}
                {item.views >= 100 && item.views < 500 && (
                  <AnimatedLottieView
                    source={require('../assets/videos/WildFire.json')}
                    autoPlay={true}
                    loop={true}
                    style={{
                      position: 'absolute',
                      zIndex: 5,
                      top: -5,
                      right: -5,
                      alignSelf: 'flex-end',
                      width: 45,
                      height: 45,
                    }}
                  />
                )}

                <Image
                  source={{
                    uri: item.imageUrl
                      ? item.imageUrl
                      : 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
                  }}
                  style={{width: '100%', marginBottom: 10}}
                  height={170}
                  resizeMode="cover"
                />
                <Text
                  marginTop={sizes.s}
                  marginLeft={sizes.xs}
                  marginBottom={sizes.sm}
                  h5>
                  {item.title}
                </Text>
                <Text>{item.description}</Text>
              </TouchableOpacity>
              <Text
                size={13}
                gradient={gradients.primary}
                style={{
                  fontStyle: 'italic',
                  marginTop: 5,
                  backgroundColor: 'transparent',
                }}>
                <TouchableOpacity onPress={() => openWebsite(item.authorLink)}>
                  <Text
                    size={13}
                    style={{
                      textDecorationLine: 'underline',
                      fontStyle: 'italic',
                      marginBottom: -5,
                    }}>
                    <FontAwesome name="user-circle-o" />
                    {' ' + item.author}
                  </Text>
                </TouchableOpacity>{' '}
                | <FontAwesome name="clock-o" /> {item.date} |{' '}
                <FontAwesome name="eye" /> {item.views}
              </Text>
            </Block>
          )}
        />
      )}
    </Block>
  );
};

export default NewsCategories;
