import React, {useState, useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  View,
  Linking,
  RefreshControl,
} from 'react-native';
import axios from 'axios';
import cheerio from 'cheerio';
import {Block, Image, SkeletonList, SkeletonRect, SkeletonText, Text} from '../components';
import {FontAwesome} from '@expo/vector-icons';
import {useDispatch, useSelector} from 'react-redux';
import * as categorieActions from '../redux/actions/Language/index';
import {useData, useTheme, useTranslation} from '../hooks';
import {useNavigation} from '@react-navigation/native';

const Emission = (props) => {
  const [Emission, setEmission] = useState([]);
  const navigation = useNavigation();
  const {isDark} = useData();

  const [page, setPage] = useState(1);
  const dispatch = useDispatch();
  const dimensions = useSelector((state) => state.languageReducer.dimension);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const {sizes, colors} = useTheme();
  const flatListRef = useRef(null); // Ref for FlatList
  const {t} = useTranslation();

  // Function to fetch emissions
  const fetchEmission = async (url) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const emissionItems = [];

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
        const postLink = postElement.find('a.post-thumb').attr('href');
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

      // Add new items to existing list or replace if first page
      setEmission((prevEmission) =>
        url ===
        'https://www.radiooxygene.tn/category/emissions/%d8%a7%d9%84%d8%af%d8%a8%d8%a7%d8%b1%d8%a9'
          ? emissionItems
          : [...prevEmission, ...emissionItems],
      );
      setLoading(false);
    } catch (error) {
      setNotFound(true);
      console.log('Error fetching Emission:', error, ' - ', url);
    }
  };

  // Function to handle refreshing
  const onRefresh = async () => {
    setPage(0);
    setRefreshing(true);
    setEmission([]);
    await fetchEmission(props.route.params.postLink);
    setRefreshing(false);
  };

  // Function to load more data on end reached
  const handleEndReached = () => {
    if (!loading) {
      nextPage();
    }
  };

  // Function to navigate to the next page
  const nextPage = () => {
    setLoading(true);
    fetchEmission(`${props.route.params.postLink}page/${page + 1}/`);
    setPage(page + 1);
  };

  // Effect to fetch emissions on component mount
  useEffect(() => {
    fetchEmission(props.route.params.postLink);
  }, []);

  // Effect to dispatch category actions when emissions change
  useEffect(() => {
    if (Emission.length > 0) {
      console.log(Emission.length);
      dispatch(
        categorieActions.categorie({
          categorie: props.route.params.categorie,
          emission: Emission,
        }),
      );
    }
  }, [Emission]);

  const renderFooter = () => {
    if (Emission.length === 0 || loading) {
      if (notFound === true) {
        return (
          <Text color={'#C0C0C0'} marginTop={'15%'} bold center>
            <FontAwesome name="wechat" size={15} color="#C0C0C0" /> {/* Icon */}
            {t('app.fullRadioName') + ' ' + new Date().getFullYear()}
          </Text>
        );
      } else
        return (
          <ActivityIndicator
            color="#00FFFF"
            size="large"
            style={Emission.length === 0 && {marginVertical: 200}}
          />
        );
    }
    return (
      <TouchableOpacity
        onPress={() => {
          handleEndReached();
        }}>
        <Text center bold color={'#40E0D0'} marginTop={10}>
          {t('home.LoadingEpisodes')}
        </Text>
        <Block
          flex={0}
          height={1}
          gradient={['transparent', '#40E0D0', 'transparent']} // Turquoise to a darker teal gradient
          marginBottom={15}
        />
      </TouchableOpacity>
    );
  };

  const isInitialLoading = loading && Emission.length === 0 && !notFound;

  return (
    <Block>
      {isInitialLoading ? (
        <SkeletonList
          itemCount={4}
          contentPaddingHorizontal={sizes.s}
          contentPaddingVertical={sizes.s}
          renderItemSkeleton={() => (
            <Block color={colors.card} marginVertical={10} style={{borderRadius: 15, padding: 10}} pointerEvents="none">
              <SkeletonRect
                width="100%"
                height={!dimensions.rotated ? 230 : 250}
                borderRadius={12}
                style={{marginBottom: 10}}
              />
              <SkeletonText lineCount={2} width={['85%', '70%']} style={{marginBottom: 8}} />
              <SkeletonText lineCount={1} width={'65%'} height={10} />
            </Block>
          )}
        />
      ) : (
        <FlatList
          ref={flatListRef}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          data={Emission}
          keyExtractor={(item, index) => index.toString()}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{paddingBottom: sizes.l}}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          renderItem={({item, index}) => (
            <Block
              color={colors.card}
              marginVertical={10}
              style={{borderRadius: 15}}>
              <Image
                source={{
                  uri: item.imageUrl,
                }}
                style={{width: '100%', marginBottom: 10}}
                height={!dimensions.rotated ? 230 : 250}
                resizeMode="cover"
                radius={0}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: '60%',
                  right: '42.5%',
                  zIndex: 1,
                }}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('EmissionDetails', {
                      postLink: item.postLink,
                      categorie: props.route.params.categorie,
                    });
                  }}>
                  <FontAwesome name="play-circle" color={'white'} size={60} />
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 20,
                }}>
                <View style={{flex: 1}}>
                  <TouchableOpacity
                    onPress={() => {
                      navigation.navigate('EmissionDetails', {
                        postLink: item.postLink,
                        categorie: props.route.params.categorie,
                      });
                    }}>
                    <Text
                      align="right"
                      bold
                      marginTop={sizes.s}
                      marginLeft={sizes.xs}
                      h5>
                      {item.title.length > 80
                        ? item.title.slice(0, 80) + '...'
                        : item.title}
                    </Text>
                  </TouchableOpacity>
                  <Text
                    align="right"
                    color={isDark ? '#b9157e' : '#d7369d'}
                    style={{fontStyle: 'italic', textAlign: 'right'}}>
                    <Text
                      color={isDark ? '#b9157e' : '#d7369d'}
                      style={{
                        textDecorationLine: 'underline',
                        fontStyle: 'italic',
                        marginBottom: -5,
                      }}>
                      <FontAwesome name="user-circle-o" />
                      {' Oxygéne FM'}
                    </Text>{' '}
                    | <FontAwesome name="clock-o" /> {item.date} |{' '}
                    <FontAwesome name="eye" /> {item.views}
                  </Text>
                </View>
                <View
                  style={{
                    alignItems: 'center',
                    marginHorizontal: 5,
                    marginTop: 10,
                  }}>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(props.route.params.postLink)}>
                    <Image
                      source={{
                        uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Radio-Oxygene-FM-3.png',
                        height: 60,
                        width: 60,
                      }}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </Block>
          )}
        />
      )}
    </Block>
  );
};

export default Emission;
