import React, {memo} from 'react';
import {
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {FontAwesome} from '@expo/vector-icons';
import AnimatedLottieView from 'lottie-react-native';
import {useNavigation} from '@react-navigation/native';
import Text from './Text';
import AppCard from './AppCard';
import {useTheme, useTranslation} from '../hooks';
import { useArticleRating } from '../hooks/useArticleRating';

const fallbackImage =
  'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png';

const NewsAccuiel = ({object}: {object: any}) => {
  const firstHalfItems = object?.news?.slice(0, Math.ceil(object?.news.length / 2)) || [];
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {colors} = useTheme();

  const modifyUrl = (url?: string) => {
    if (!url) return fallbackImage;

    const {performance} = object;
    if (performance === 'performance') return url;

    const dotIndex = url.lastIndexOf('.');
    const suffix =
      performance === 'balanced' || performance === 'low' ? '-390x220' : '';

    return `${url.slice(0, dotIndex)}${suffix}${url.slice(dotIndex)}`;
  };

  const navigateToDetails = (item: any) => {
    (navigation as any).navigate('Details', {postLink: item.postLink});
  };

  const FeedCard = memo(
    ({item, featured}: {item: any; featured?: boolean}) => {
      const views = parseInt(String(item?.views || '0').replace(/\s+/g, ''), 10);
      const hot = views > 500;
      const warm = views >= 100 && views <= 500;
      const { data: ratingData } = useArticleRating(item?.postLink || '');
      const imageUri = modifyUrl(item?.imageUrl);

      return (
        <AppCard
          radius={featured ? 24 : 20}
          onPress={() => navigateToDetails(item)}
          style={featured ? styles.featuredOuter : styles.smallOuter}
          contentStyle={featured ? styles.featuredCard : styles.smallCard}>
          <ImageBackground
            source={{uri: imageUri}}
            resizeMode="cover"
            style={featured ? styles.featuredImage : styles.smallImage}
            imageStyle={featured ? styles.featuredImageRadius : styles.smallImageRadius}>
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.76)']}
              start={[0, 0]}
              end={[0, 1]}
              style={StyleSheet.absoluteFill}
            />
            {warm || hot ? (
              <AnimatedLottieView
                source={
                  hot
                    ? require('../assets/videos/TamedFireV2.json')
                    : require('../assets/videos/WildFire.json')
                }
                autoPlay
                loop
                style={featured ? styles.hotFeatured : styles.hotSmall}
              />
            ) : null}
            <View style={featured ? styles.featuredText : styles.smallText}>
              <Text white bold size={featured ? 18 : 13} lineHeight={featured ? 24 : 18} numberOfLines={2}>
                {item.title}
              </Text>
              {featured ? (
                <Text white size={12} lineHeight={18} numberOfLines={2} style={styles.featuredDescription}>
                  {item.description}
                </Text>
              ) : null}
            </View>
          </ImageBackground>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <FontAwesome name="clock-o" size={11} color={colors.secondary} />
              <Text size={10} color={colors.secondary} numberOfLines={1} style={styles.metaText}>
                {item.date}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <FontAwesome name="eye" size={11} color={colors.secondary} />
              <Text size={10} color={colors.secondary} numberOfLines={1} style={styles.metaText}>
                {item.views}
              </Text>
            </View>
            {!!ratingData?.total_ratings && ratingData.total_ratings > 0 && (
              <View style={styles.metaItem}>
                <FontAwesome name="star" size={11} color="#FFD700" />
                <Text size={10} color={colors.secondary} numberOfLines={1} style={styles.metaText}>
                  {ratingData.average_rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
        </AppCard>
      );
    },
  );

  const firstItem = firstHalfItems[0];
  const restItems = firstHalfItems.slice(1);

  return (
    <View>
      {firstItem ? <FeedCard item={firstItem} featured /> : null}

      <View style={styles.grid}>
        {restItems.map((item: any, index: number) => (
          <FeedCard key={`${item?.postLink || item?.title}-${index}`} item={item} />
        ))}
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          (navigation as any).navigate(t('navigation.profile'), {postIndex: 5});
        }}
        style={[styles.ctaButton, {backgroundColor: colors.primary}]}>
        <Text center bold white size={12}>
          {t('home.LoadingArticles')}
        </Text>
        <FontAwesome
          name="long-arrow-right"
          size={13}
          color={colors.white}
          style={styles.ctaIcon}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  featuredOuter: {
    marginBottom: 12,
  },
  featuredCard: {
    padding: 0,
    overflow: 'hidden',
  },
  featuredImage: {
    minHeight: 230,
    justifyContent: 'flex-end',
    padding: 16,
  },
  featuredImageRadius: {
    borderRadius: 24,
  },
  featuredText: {
    paddingRight: 28,
  },
  featuredDescription: {
    marginTop: 8,
    opacity: 0.88,
  },
  hotFeatured: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 56,
    height: 56,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  smallOuter: {
    width: '48.2%',
    marginBottom: 12,
  },
  smallCard: {
    padding: 0,
    overflow: 'hidden',
  },
  smallImage: {
    height: 136,
    justifyContent: 'flex-end',
    padding: 10,
  },
  smallImageRadius: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  smallText: {
    minHeight: 42,
  },
  hotSmall: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 42,
    height: 42,
  },
  metaRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  metaText: {
    marginLeft: 4,
    maxWidth: 58,
  },
  ctaButton: {
    minHeight: 44,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 2,
  },
  ctaIcon: {
    marginLeft: 8,
  },
});

export default NewsAccuiel;
