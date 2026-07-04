import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import axios from 'axios';
import cheerio from 'cheerio';
import {
  Block,
  Image,
  SkeletonList,
  SkeletonRect,
  SkeletonText,
  Text,
} from '../components';
import {useTheme, useTranslation} from '../hooks';
import {FontAwesome} from '@expo/vector-icons';
import {Linking} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import * as newsActions from '../redux/actions/Language/index';
import NetInfo from '@react-native-community/netinfo';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

interface NewsItem {
  title: string;
  description: string;
  imageUrl: string;
  author: string;
  authorLink: string;
  date: string;
  views: string;
  postLink: string;
}

const News = ({route}: {route: any}) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [postIndex, setPostIndex] = useState(route?.params);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');

  const newsList = useSelector((state: any) => state.languageReducer);
  const dispatch = useDispatch();
  const flatListRef = useRef<FlatList<NewsItem>>(null);

  const {t} = useTranslation();
  const navigation = useNavigation();
  const {colors, sizes, assets} = useTheme();
  const insets = useSafeAreaInsets();

  const bottomOverlaySpace =
    70 + Math.max(insets.bottom, 16) + 60 + 12 + sizes.sm;

  const parseViews = (value?: string) => {
    if (!value) return 0;
    const parsed = parseInt(String(value).replace(/\s+/g, ''), 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const categories = [
    { id: '', label: t('common.all') || 'All' },
    { id: 'national', label: t('news.National') || 'National' },
    { id: 'sport-actualites', label: t('news.Sports') || 'Sports' },
    { id: 'economie', label: t('news.Economy') || 'Economy' },
    { id: 'environement', label: t('news.Weather') || 'Environment' },
    { id: 'sante', label: t('news.Health') || 'Health' },
    { id: 'regional', label: t('news.Regional') || 'Regional' },
    { id: 'technologie', label: t('news.Technology') || 'Tech' },
  ];

  const getCategoryUrl = (cat: string, pageNum = 1) => {
    const base = `https://www.radiooxygene.tn/category/actualites/${cat ? cat + '/' : ''}`;
    if (pageNum > 1) {
      return `${base}page/${pageNum}/`;
    }
    return base;
  };

  const fetchNews = async (url: string, isRefresh = false) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const newsItems: NewsItem[] = [];

      $('ul.posts-items li.post-item').each((_, element) => {
        const postElement = $(element);
        const title = postElement.find('.post-title a').text().trim();
        const description = postElement.find('.post-excerpt').text().trim();
        let imageUrl = postElement.find('img').attr('data-src') || '';
        if (imageUrl) {
          imageUrl = imageUrl.replace('-390x220', '');
        }

        newsItems.push({
          title,
          description,
          imageUrl,
          author: postElement.find('.author-name').text().trim(),
          authorLink: postElement.find('.author-name').attr('href') || '',
          date: postElement.find('.date').text().trim(),
          views: postElement.find('.meta-views').text().trim(),
          postLink: postElement.find('.post-title a').attr('href') || '',
        });
      });

      if (isRefresh) {
        setNews(newsItems);
        if (!activeCategory) {
          (dispatch as any)(newsActions.news(newsItems));
        }
      } else {
        setNews((prevNews) => [...prevNews, ...newsItems]);
      }

      if (newsList.newsNotification > 0) {
        await (dispatch as any)(newsActions.newsNotification(-1));
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log('Error fetching news:', error);
    }
  };

  useEffect(() => {
    setPage(1);
    setLoading(true);
    fetchNews(getCategoryUrl(activeCategory, 1), true);
  }, [activeCategory]);

  useEffect(() => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected === false) {
        setNews(newsList.news || []);
        setLoading(false);
      }
    });
  }, []);

  const onRefresh = async () => {
    setPage(1);
    setRefreshing(true);
    await fetchNews(getCategoryUrl(activeCategory, 1), true);
    setRefreshing(false);
  };

  const nextPage = () => {
    if (news.length !== 0) {
      setLoading(true);
      fetchNews(getCategoryUrl(activeCategory, page + 1), false);
      setPage(page + 1);
    }
  };

  const handleEndReached = () => {
    if (!loading) {
      nextPage();
    }
  };

  const openWebsite = (url: string) => {
    if (!url) return;
    Linking.openURL(url).catch((err) =>
      console.error('An error occurred', err),
    );
  };

  const scrollToFifthItem = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({index: 4, animated: true});
      setPostIndex(undefined);
    }
  };

  useEffect(() => {
    if (news.length > 0 && postIndex) scrollToFifthItem();
  }, [news, postIndex]);

  useEffect(() => {
    if (route?.params) {
      setPostIndex(route.params);
    }
  }, [route?.params]);

  const handleScrollToIndexFailed = () => {
    setTimeout(() => {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({offset: 0, animated: true});
      }
    }, 300);
  };

  const renderFooter = () => {
    if (loading) {
      return (
        <View style={styles.footerLoading}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }

    return (
      <TouchableOpacity onPress={handleEndReached} style={styles.loadMoreButton}>
        <Text semibold color={colors.primary}>
          {t('home.LoadingArticles')}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderNewsCard = ({item}: {item: NewsItem}) => {
    const viewsNumber = parseViews(item.views);
    const trendLabel =
      viewsNumber > 500 ? 'Featured' : viewsNumber >= 100 ? 'Trending' : null;

    return (
      <TouchableOpacity
        activeOpacity={0.86}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.light,
          },
        ]}
        onPress={() =>
          (navigation as any).navigate('Details', {postLink: item.postLink})
        }>
        <Image
          source={{
            uri:
              item.imageUrl ||
              'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
          }}
          style={styles.coverImage}
          resizeMode="cover"
        />

        <View style={styles.cardContent}>
          <Text semibold size={16} color={colors.text} numberOfLines={2}>
            {item.title}
          </Text>

          {!!item.description && (
            <Text size={13} color={colors.secondary} numberOfLines={3} marginTop={8}>
              {item.description}
            </Text>
          )}

          <View style={styles.metaRow}>
            {!!item.author && (
              <TouchableOpacity onPress={() => openWebsite(item.authorLink)}>
                <View style={[styles.metaChip, {backgroundColor: colors.background, borderColor: colors.light}]}> 
                  <FontAwesome name="user-o" size={11} color={colors.primary} />
                  <Text size={11} color={colors.secondary} marginLeft={6} semibold>
                    {item.author}
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {!!item.date && (
              <View style={[styles.metaChip, {backgroundColor: colors.background, borderColor: colors.light}]}> 
                <FontAwesome name="clock-o" size={11} color={colors.primary} />
                <Text size={11} color={colors.secondary} marginLeft={6} semibold>
                  {item.date}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.bottomRow}>
            <View style={[styles.viewsBadge, {backgroundColor: colors.background, borderColor: colors.light}]}> 
              <FontAwesome name="eye" size={11} color={colors.primary} />
              <Text size={11} color={colors.secondary} marginLeft={6} semibold>
                {item.views || '0'}
              </Text>
            </View>

            {!!trendLabel && (
              <View style={[styles.trendingBadge, {backgroundColor: colors.primary}]}> 
                <Text size={10} white semibold>
                  {trendLabel}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const isInitialLoading = loading && news.length === 0 && !refreshing;

  if (isInitialLoading) {
    return (
      <Block style={{backgroundColor: colors.background}}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.light,
              paddingTop: Math.max(insets.top, 10),
            },
          ]}>
          <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
        </View>

        <SkeletonList
          itemCount={5}
          contentPaddingHorizontal={sizes.sm}
          contentPaddingVertical={sizes.sm}
          renderItemSkeleton={() => (
            <View
              pointerEvents="none"
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.light,
                  padding: 12,
                },
              ]}>
              <SkeletonRect width="100%" height={180} borderRadius={12} />
              <View style={styles.cardContent}>
                <SkeletonText lineCount={2} width={['88%', '62%']} height={14} />
                <SkeletonText
                  lineCount={2}
                  width={['96%', '80%']}
                  height={10}
                  style={{marginTop: 8}}
                />
              </View>
            </View>
          )}
        />
      </Block>
    );
  }

  const renderTabs = () => (
    <View style={[styles.tabsContainer, { backgroundColor: 'transparent', borderBottomWidth: 0 }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScrollContent}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              onPress={() => {
                if (!isActive) {
                  setNews([]); // Clear immediately for snappier UI feel
                  setActiveCategory(cat.id);
                }
              }}
              style={[
                styles.tabItem,
                isActive ? [styles.tabItemActive, { backgroundColor: colors.primary }] : { backgroundColor: colors.card, borderColor: colors.light, borderWidth: 1 }
              ]}>
              <Text
                semibold
                size={13}
                color={isActive ? colors.white : colors.text}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <Block style={{backgroundColor: colors.background}}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.light,
            paddingTop: Math.max(insets.top, 10),
          },
        ]}>
        <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
      </View>

      <FlatList
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ref={flatListRef}
        data={news}
        keyExtractor={(item, index) => `${item.postLink || item.title}-${index}`}
        ListHeaderComponent={renderTabs}
        ListFooterComponent={renderFooter}
        contentContainerStyle={{
          paddingHorizontal: sizes.sm,
          paddingTop: 0, // removed padding top so tabs sit flush
          paddingBottom: bottomOverlaySpace,
        }}
        ItemSeparatorComponent={() => <View style={{height: sizes.s}} />}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.25}
        onScrollToIndexFailed={handleScrollToIndexFailed}
        showsVerticalScrollIndicator={false}
        renderItem={renderNewsCard}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  logo: {
    width: 128,
    height: 34,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: 180,
  },
  cardContent: {
    padding: 12,
  },
  metaRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bottomRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewsBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendingBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  footerLoading: {
    paddingVertical: 16,
  },
  loadMoreButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  tabsContainer: {
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  tabsScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabItemActive: {
    borderWidth: 0,
  },
});

export default News;
