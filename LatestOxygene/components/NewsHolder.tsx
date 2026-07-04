import React, {useMemo} from 'react';
import {
  FlatList,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Text from './Text';
import AppCard from './AppCard';
import {useTheme, useTranslation} from '../hooks';
import ShareButton from './sharing/ShareButton';
import { useArticleRating } from '../hooks/useArticleRating';

const fallbackImage =
  'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png';

const NewsHolder = ({object}: {object: any}) => {
  const {colors} = useTheme();
  const {t} = useTranslation();
  const navigation = useNavigation();

  const images = useMemo(
    () => [
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Regional.webp',
        },
        name: 'Regional',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Economy.webp',
        },
        name: 'Economy',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Football.webp',
        },
        name: 'Sports',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Weather.webp',
        },
        name: 'Weather',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Health.webp',
        },
        name: 'Health',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Technologie.webp',
        },
        name: 'Technology',
      },
      {
        path: {
          uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/National.webp',
        },
        name: 'National',
      },
    ],
    [],
  );

  const modifyUrl = (url: string) => {
    if (!url) return fallbackImage;

    const {performance} = object;
    if (performance === 'performance') return url;

    const dotIndex = url.lastIndexOf('.');
    const suffix =
      performance === 'balanced'
        ? '-390x220'
        : performance === 'low'
        ? '-220x150'
        : '';

    return `${url.slice(0, dotIndex)}${suffix}${url.slice(dotIndex)}`;
  };

  const cardWidth = Math.max(Math.min(object?.dimension?.width * 0.68, 320), 240);

  return (
    <View>
      <FlatList
        horizontal
        data={images}
        keyExtractor={(item) => item.name}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        renderItem={({item}) => (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => {
              (navigation as any).navigate('News', {name: item.name});
            }}
            style={styles.categoryPressable}>
            <ImageBackground
              source={item.path}
              resizeMode="cover"
              style={styles.categoryCard}
              imageStyle={styles.categoryImage}>
              <LinearGradient
                colors={['rgba(0,0,0,0.08)', 'rgba(0,0,0,0.58)']}
                start={[0, 0]}
                end={[0, 1]}
                style={styles.fill}
              />
              <Text white bold size={13} numberOfLines={1}>
                {t('news.' + item.name)}
              </Text>
            </ImageBackground>
          </TouchableOpacity>
        )}
      />

      <FlatList
        horizontal
        data={object?.news || []}
        keyExtractor={(item, index) => `${item?.postLink || item?.title}-${index}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.newsList}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        renderItem={({item}) => {
const NewsCardItem = ({ item, modifyUrl, fallbackImage, cardWidth, t, colors, navigation }: any) => {
  const { data: ratingData } = useArticleRating(item?.postLink || '');
  const imageUri = item?.imageUrl ? modifyUrl(item.imageUrl) : fallbackImage;

  return (
    <AppCard
      radius={24}
      onPress={() =>
        (navigation as any).navigate('Details', {
          postLink: item.postLink,
        })
      }
      style={[styles.newsCardOuter, {width: cardWidth}]}
      contentStyle={styles.newsCard}>
      <ImageBackground
        source={{uri: imageUri}}
        resizeMode="cover"
        style={styles.newsImage}
        imageStyle={styles.newsImageRadius}>
        <LinearGradient
          colors={[
            'rgba(0,0,0,0)',
            'rgba(0,0,0,0.2)',
            'rgba(0,0,0,0.74)',
          ]}
          start={[0, 0]}
          end={[0, 1]}
          style={styles.fill}
        />
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={[styles.metaPill, {backgroundColor: colors.card}]}>
            <FontAwesome name="clock-o" size={11} color={colors.primary} />
            <Text
              semibold
              size={10}
              color={colors.text}
              numberOfLines={1}
              style={styles.metaText}>
              {item.date || t('common.latestNews')}
            </Text>
          </View>
          {!!ratingData?.total_ratings && ratingData.total_ratings > 0 && (
            <View style={[styles.metaPill, {backgroundColor: colors.card, marginLeft: 6}]}>
              <FontAwesome name="star" size={11} color="#FFD700" />
              <Text
                semibold
                size={10}
                color={colors.text}
                style={styles.metaText}>
                {ratingData.average_rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
      </ImageBackground>

      <View style={styles.newsContent}>
        <Text bold size={16} lineHeight={22} color={colors.text} numberOfLines={2}>
          {item.title}
        </Text>
        <Text
          size={12}
          lineHeight={18}
          color={colors.secondary}
          numberOfLines={2}
          style={styles.description}>
          {item.description}
        </Text>
        <View style={styles.readMoreRow}>
          <View style={styles.readMoreLeft}>
            <Text semibold size={12} color={colors.primary}>
              Read more
            </Text>
            <FontAwesome
              name="long-arrow-right"
              size={13}
              color={colors.primary}
              style={styles.readMoreIcon}
            />
          </View>
          <ShareButton
            articleUrl={item.postLink || ''}
            articleTitle={item.title || ''}
            articleDescription={item.description || ''}
            size={16}
            color={colors.primary.toString()}
          />
        </View>
      </View>
    </AppCard>
  );
};

          return (
            <NewsCardItem 
              item={item} 
              modifyUrl={modifyUrl} 
              fallbackImage={fallbackImage} 
              cardWidth={cardWidth} 
              t={t} 
              colors={colors} 
              navigation={navigation} 
            />
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
  },
  categoryList: {
    paddingBottom: 14,
  },
  categoryPressable: {
    width: 112,
    height: 74,
    marginRight: 10,
  },
  categoryCard: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
    overflow: 'hidden',
  },
  categoryImage: {
    borderRadius: 18,
  },
  newsList: {
    paddingVertical: 4,
  },
  newsCardOuter: {
    marginRight: 14,
  },
  newsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  newsImage: {
    height: 150,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: 12,
  },
  newsImageRadius: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  metaPill: {
    minHeight: 28,
    borderRadius: 14,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    marginLeft: 5,
    maxWidth: 130,
  },
  newsContent: {
    padding: 14,
  },
  description: {
    marginTop: 7,
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  readMoreLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreIcon: {
    marginLeft: 6,
  },
});

export default NewsHolder;
