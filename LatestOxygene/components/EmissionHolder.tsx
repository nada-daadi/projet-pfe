import React, {useEffect, useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {Block, Image, Text} from '.';
import {useTheme, useTranslation} from '../hooks';
import {useNavigation} from '@react-navigation/native';
import {ScrollView} from 'react-native';
import EmissionHolderChild from './EmissionHolderChild';
import EmissionHolderChildRotated from './EmissionHolderChildRotated';
import LottieView from 'lottie-react-native';
import {FontAwesome} from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppCard from './AppCard';

const EmissionHolder = ({object}) => {
  const halfLength = Math.ceil(object?.emission.length / 2); // Calculate half the length
  const firstHalfItems = object?.emission.slice(0, halfLength); // Get the first half
  const {colors} = useTheme();
  const {t} = useTranslation();
  const navigation = useNavigation<any>();
  const [closed, setClosed] = useState(false);
  const [closedRotation, setClosedRotation] = useState(0);
  const [likedHlafItems, setLikedHlafItems] = useState([]);
  const [showAll, setShowAll] = useState(false);

  const closeRotation = async () => {
    await AsyncStorage.setItem(
      'rotationAnimation',
      (closedRotation + 1).toString(),
    );
    setClosed(true);
  };

  const InitialClosedRotation = async () => {
    const rotationAnimation = await AsyncStorage.getItem('rotationAnimation');
    if (rotationAnimation) {
      setClosedRotation(parseInt(rotationAnimation, 10));
    } else {
      await AsyncStorage.setItem('rotationAnimation', '0');
    }
  };
  const updateLikedStatus = async (items) => {
    let likedImage = null;

    try {
      likedImage = await AsyncStorage.getItem('likedEmissions');
    } catch (error) {
      console.error('Error checking AsyncStorage:', error);
    }

    if (likedImage === null) {
      return items;
    }

    const likedItems = JSON.parse(likedImage);

    const updatedItems = items.map((item) => {
      const {title} = item;

      if (likedItems?.includes(title)) {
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
    const itemsToDisplay = showAll ? object?.emission : firstHalfItems;
    const updatedItems = await updateLikedStatus(itemsToDisplay);
    setLikedHlafItems(updatedItems);
  };

  useEffect(() => {
    fetchData();
  }, [firstHalfItems, showAll, object?.emission]);

  useEffect(() => {
    InitialClosedRotation();
  }, []);

  const imageData = [
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2025/09/Rendez-vous-Visa.jpg',
      title: 'Rendez-vous Visa', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'visa',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/rendez-vous-visa/',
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
    // {
    //   uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Emission3.webp',
    //   title: 'Sahtek Awla',
    //   onPress: () =>
    //     navigation.navigate('Emission', {
    //       categorie: 'sahtek_awla',
    //       postLink:
    //         'https://www.radiooxygene.tn/category/emissions/sahtek-awla/',
    //     }),
    // },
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
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Sbeh-Lkhir.png',
      title: 'Sbeh lKhir',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'gold',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/sbeh-lkhir/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Nharek-Zin1.png',
      title: 'Nharek Zin',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'chaanbi_nadia',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/nharek-zin/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Sahtk.webp',
      title: 'Santé Bien-être', // Assuming a title for the 3rd image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'health',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/%d8%b5%d8%ad%d8%aa%d9%83-%d8%a8%d9%8a%d9%86-%d8%a7%d9%8a%d8%af%d9%8a%d9%83/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Samedi-Club-1.png',
      title: 'Samedi Club', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'pink',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/samedi-club/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Mon-Bebe.webp',
      title: 'Mon Bébé Aziz et Ghali', // Assuming a title for the 4th image
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'ranya',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/mon-bebe-%d8%b9%d8%b2%d9%8a%d8%b2-%d9%88%d8%ba%d8%a7%d9%84%d9%8a/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Matinal.jpg',
      title: 'Matinal Sebt + Lahad',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'aouni_awatef',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/matinal-sebt/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Mise-A-Jour-1.png',
      title: 'Mise A Jour',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'saidani_farah',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/mise-a-jour/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Nabdh-Al-Falahin.png',
      title: 'Nabdh Al-Falahin',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'nabdh_AlFalahin',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/%d9%86%d8%a8%d8%b6-%d8%a7%d9%84%d9%81%d9%84%d8%a7%d8%ad%d9%8a%d9%86/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Recap-Sport.png',
      title: 'Recap Sport',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'recap_sport',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/recap-sport/', // No link provided, leave as empty string
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Studio-Sport.png',
      title: 'Studio Sport',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'sport',
          postLink:
            'https://www.radiooxygene.tn/category/emissions/studio-sport/',
        }),
    },
    {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Oxy-Fact.png',
      title: 'Oxy-Fact',
      onPress: () =>
        navigation.navigate('Emission', {
          categorie: 'daghar_rania',
          postLink: 'https://www.radiooxygene.tn/category/emissions/oxy_fact/', // No URL provided, left empty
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
  ];

  const imageComponents = imageData.map((image, index) => (
    <AppCard
      key={index}
      radius={24}
      onPress={image.onPress}
      style={styles.featuredOuter}
      contentStyle={styles.featuredCard}>
      <Image
        radius={24}
        background
        resizeMode="cover"
        source={{uri: image.uri}}
        style={styles.featuredImage}>
        <View style={styles.featuredOverlay} />
        <View style={[styles.playBadge, {backgroundColor: colors.primary}]}>
          <FontAwesome name="play" size={13} color={colors.white} />
        </View>
        <View style={styles.featuredText}>
          <Text white bold size={16} numberOfLines={2}>
            {image.title}
          </Text>
          <Text white semibold size={11} numberOfLines={1} style={styles.featuredMeta}>
            Featured show
          </Text>
        </View>
      </Image>
    </AppCard>
  ));

  const emissionComponents = likedHlafItems.map((item, index) => (
    <Block key={index}>
      <EmissionHolderChild
        object={{item, index, width: object.dimension.width}}
      />
    </Block>
  ));
  const emissionComponentsRotated = likedHlafItems.map((item, index) => (
    <Block key={index}>
      <EmissionHolderChildRotated
        object={{item, index, width: object.dimension.width}}
      />
    </Block>
  ));

  return (
    <Block>
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.featuredList}
        style={styles.container}
        contentOffset={{x: 0, y: 0}}
      >
        {imageComponents}
      </ScrollView>

      <View style={styles.episodeHeader}>
        <View>
          <Text bold size={16} color={colors.text}>
            {t('publicity.record')}
          </Text>
          <Text semibold size={11} color={colors.secondary}>
            Latest audio picks
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.84}
          onPress={() => {
            navigation.navigate('Emissions');
          }}
          style={[styles.smallAction, {backgroundColor: String(colors.primary) + '14'}]}>
          <Text bold color={colors.primary} size={11}>
            {t('common.showMore')}
          </Text>
        </TouchableOpacity>
      </View>

      <Block>
        {closedRotation <= 2 &&
          closed === false &&
          object.dimension.rotated === false && (
            <>
              <LottieView
                source={require('../assets/videos/Rotation.json')}
                autoPlay={true}
                loop={true}
                style={styles.rotationAnimation}
              />
              <TouchableOpacity
                onPress={() => {
                  closeRotation();
                }}
                style={styles.rotationClose}>
                <FontAwesome name="close" color={colors.text} size={20} />
              </TouchableOpacity>
            </>
          )}
        {object.dimension.rotated
          ? emissionComponentsRotated
          : emissionComponents}
        {!showAll && object?.emission?.length > firstHalfItems?.length && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setShowAll(true);
            }}
            style={[styles.ctaButton, {backgroundColor: colors.primary}]}>
            <Text center bold white size={12}>
              {t('home.LoadingEpisodes')}
            </Text>
            <FontAwesome
              name="long-arrow-right"
              size={13}
              color={colors.white}
              style={styles.ctaIcon}
            />
          </TouchableOpacity>
        )}
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: -2,
  },
  featuredList: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  featuredOuter: {
    width: 176,
    marginRight: 12,
  },
  featuredCard: {
    padding: 0,
    overflow: 'hidden',
  },
  featuredImage: {
    height: 176,
    justifyContent: 'space-between',
    padding: 12,
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.34)',
    borderRadius: 24,
  },
  playBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    paddingLeft: 2,
  },
  featuredText: {
    justifyContent: 'flex-end',
  },
  featuredMeta: {
    marginTop: 5,
    opacity: 0.86,
  },
  episodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 10,
  },
  smallAction: {
    minHeight: 34,
    borderRadius: 17,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotationAnimation: {
    position: 'absolute',
    zIndex: 5,
    alignSelf: 'center',
    width: 150,
    height: 150,
  },
  rotationClose: {
    position: 'absolute',
    zIndex: 5,
    right: '30%',
    top: '1%',
  },
  ctaButton: {
    minHeight: 44,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 4,
  },
  ctaIcon: {
    marginLeft: 8,
  },
});

export default EmissionHolder;
