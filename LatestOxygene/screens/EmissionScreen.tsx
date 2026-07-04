import React, {useEffect, useState} from 'react';
import {
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  View,
} from 'react-native';
import {useTheme, useTranslation} from '../hooks';
import {
  Block,
  Image,
  SkeletonList,
  SkeletonRect,
  SkeletonText,
  Text,
} from '../components';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Carousel from '@demfabris/react-native-snap-carousel';
import {useSelector} from 'react-redux';
import EmissionHolderChild from '../components/EmissionHolderChild';
import EmissionHolderChildRotated from '../components/EmissionHolderChildRotated';
import axios from 'axios';
import cheerio from 'cheerio';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EmissionScreen = () => {
  const windowWidth = Dimensions.get('window').width;

  const reduxObject = useSelector((state) => state.languageReducer);
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const {t} = useTranslation();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [Emission, setEmission] = useState(reduxObject.emission);
  const [likedItems, setLikedItems] = useState([]);

  const {sizes} = useTheme();

  const updateLikedStatus = async (items) => {
    let likedImage = null;

    try {
      // Retrieve the entire liked items list once
      likedImage = await AsyncStorage.getItem('likedEmissions');
    } catch (error) {
      console.error('Error checking AsyncStorage:', error);
    }

    // If there's no liked items list, return the original items
    if (likedImage === null) {
      return items;
    }

    // Parse the likedImage to an array or object (depending on your storage structure)
    const likedItems = JSON.parse(likedImage);

    // Perform the normal search and update items
    const updatedItems = items.map((item) => {
      const {imageUrl} = item;

      if (likedItems?.includes(imageUrl)) {
        return {
          ...item,
          liked: true,
        };
      }

      return item;
    });

    return updatedItems;
  };

  const fetchData = async () => {
    const updatedItems = await updateLikedStatus(Emission);
    setLikedItems(updatedItems);
  };

  useEffect(() => {
    if (likedItems.length !== Emission.length) {
      fetchData();
    }
  }, [Emission]);

  const imageData = [
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Emission3.webp',
      title: 'Sahtek Awla',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'sahtek_awla',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/sahtek-awla/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Dbara-2.webp',
      title: 'Dbara',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'dbara',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/%d8%a7%d9%84%d8%af%d8%a8%d8%a7%d8%b1%d8%a9/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/453422362_789097776633297_5766786282772692140_n.webp',
      title: 'Santé Bien-être', // Assuming a title for the 3rd image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'health',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/%d8%b5%d8%ad%d8%aa%d9%83-%d8%a8%d9%8a%d9%86-%d8%a7%d9%8a%d8%af%d9%8a%d9%83/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Lezm-Lezm.webp',
      title: 'ELEZEM LEZM', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'lezm lezm',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/ellazem-lazem/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Bebe-1.webp',
      title: 'Mon Bébé Aziz et Ghali', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'ranya',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/mon-bebe-%d8%b9%d8%b2%d9%8a%d8%b2-%d9%88%d8%ba%d8%a7%d9%84%d9%8a/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Radar.jpg',
      title: 'RADAR', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'radar',
          postLink: 'https://www.radiooxygene.tn/category/emissions/radar/',
        }),
    },
  ];

  const _renderItem = ({item}) => (
    <TouchableOpacity onPress={item.onPress}>
      <Image
        source={{uri: item.uri}}
        resizeMode="stretch"
        radius={sizes.cardRadius} // Assuming you have a styles variable with cardRadius
        style={{
          height: reduxObject.dimension.rotated ? 250 : 200,
          width: '100%',
        }}
      />
      <FontAwesome
        name="th-list"
        size={30}
        color={'white'}
        style={
          item.title === 'RADAR'
            ? {position: 'absolute', top: 10, right: 10}
            : item.title === 'ELEZEM LEZM'
            ? {position: 'absolute', top: 10, right: 10}
            : {position: 'absolute', bottom: 10, right: 10}
        }
      />
    </TouchableOpacity>
  );

  const renderItem = ({item}) => (
    <Block marginLeft={20} marginBottom={10}>
      {reduxObject.dimension.rotated ? (
        <EmissionHolderChildRotated object={{item, width: windowWidth}} />
      ) : (
        <EmissionHolderChild object={{item, width: windowWidth}} />
      )}
    </Block>
  );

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
      console.log(emissionItems);
      setEmission((prevEmission) =>
        url ===
        'https://www.radiooxygene.tn/category/emissions/%d8%a7%d9%84%d8%af%d8%a8%d8%a7%d8%b1%d8%a9'
          ? emissionItems
          : [...prevEmission, ...emissionItems],
      );
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    } catch (error) {
      console.log('Error fetching Emission:', error);
    }
  };

  // Function to handle refreshing
  const onRefresh = async () => {
    setRefreshing(true);
    setEmission([]);
    setLikedItems([]);
    setPage(1);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await fetchEmission(`https://www.radiooxygene.tn/category/emissions/`);
    //setEmission(reduxObject.emission);
    setRefreshing(false);
  };

  // Function to load more data on end reached
  const handleEndReached = () => {
    if (!loading) {
      nextPage();
    }
  };

  // Function to navigate to the next page
  const nextPage = async () => {
    setLoading(true);
    await fetchEmission(
      `https://www.radiooxygene.tn/category/emissions/page/${page + 1}/`,
    );
    setPage(page + 1);
  };

  const renderFooter = () => {
    if (Emission.length === 0 || loading) {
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

  const isInitialLoading = loading && Emission.length === 0;

  return (
    <Block safe>
      {isInitialLoading ? (
        <SkeletonList
          itemCount={4}
          contentPaddingHorizontal={sizes.s}
          contentPaddingVertical={sizes.s}
          ListHeaderComponent={
            <View pointerEvents="none" style={{marginTop: 30, marginBottom: 15}}>
              <SkeletonText lineCount={1} width={'45%'} style={{marginHorizontal: 10, marginBottom: 15}} />
              <SkeletonRect
                width={windowWidth * 0.7}
                height={reduxObject.dimension.rotated ? 250 : 200}
                borderRadius={sizes.cardRadius}
                style={{alignSelf: 'center'}}
              />
              <SkeletonText lineCount={1} width={'35%'} style={{marginHorizontal: 10, marginTop: 20}} />
            </View>
          }
          renderItemSkeleton={() => (
            <Block marginLeft={20} marginBottom={10} pointerEvents="none">
              <Block card style={{padding: 12}}>
                <SkeletonRect
                  width={windowWidth - 80}
                  height={reduxObject.dimension.rotated ? 180 : 140}
                  borderRadius={12}
                  style={{marginBottom: 10}}
                />
                <SkeletonText lineCount={2} width={['80%', '60%']} />
              </Block>
            </Block>
          )}
        />
      ) : (
        <FlatList
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          data={likedItems || []}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderItem}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{paddingBottom: sizes.l}}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.1}
          ListHeaderComponent={
            <Block
              paddingHorizontal={sizes.s}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{paddingVertical: sizes.padding}}>
              <Block marginTop={30}></Block>
              <Text h4 bold marginHorizontal={10} marginBottom={15}>
                {t('emission.emissionList')}:
              </Text>
              <Carousel
                loop={true}
                data={imageData}
                renderItem={_renderItem}
                sliderWidth={windowWidth} // Set the desired carousel width
                itemWidth={windowWidth * 0.7} // Set the desired item width
              />
              <Block marginTop={20} paddingLeft={10}>
                <Text bold marginHorizontal={10} marginBottom={10}>
                  {t('publicity.record')}:
                </Text>
              </Block>
            </Block>
          }
        />
      )}
    </Block>
  );
};

export default EmissionScreen;
