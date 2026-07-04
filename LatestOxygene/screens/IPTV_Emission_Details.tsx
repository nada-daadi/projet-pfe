import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
import {
  Block,
  Image,
  SkeletonCircle,
  SkeletonList,
  SkeletonRect,
  SkeletonText,
  Text,
} from '../components';
import {FontAwesome} from '@expo/vector-icons';
import axios from 'axios';
import cheerio from 'cheerio';
import {useTheme, useTranslation} from '../hooks';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

interface EmissionSummary {
  title: string;
  count: number;
  uri: string;
  emission_url: string;
  animateur: string;
  theme: string;
  description?: string;
  escription?: string;
}

interface EmissionEpisode {
  title: string;
  description: string;
  imageUrl: string;
  author: string;
  date: string;
  views: string;
  postLink: string;
}

const IPTV_Emission_Details = ({navigation, route}: {navigation: any; route: any}) => {
  const {colors, sizes} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const emission: EmissionSummary = route?.params?.item;

  const [episodes, setEpisodes] = useState<EmissionEpisode[]>([]);
  const [page, setPage] = useState(1);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = useMemo(
    () => (emission?.emission_url ? emission.emission_url.replace(/\/+$/, '') : ''),
    [emission?.emission_url],
  );

  const fetchEmission = useCallback(
    async (targetPage: number) => {
      if (!baseUrl) {
        setInitialLoading(false);
        setHasMore(false);
        return;
      }

      if (targetPage === 1) {
        setInitialLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const url = targetPage === 1 ? baseUrl : `${baseUrl}/page/${targetPage}/`;
        const response = await axios.get(url);
        const html = response.data;
        const $ = cheerio.load(html);

        const parsedEpisodes: EmissionEpisode[] = [];

        $('ul.posts-items li.post-item').each((_, element) => {
          const postElement = $(element);

          parsedEpisodes.push({
            title: postElement.find('.post-title a').text().trim(),
            description: postElement.find('.post-excerpt').text().trim(),
            imageUrl:
              postElement.find('img').attr('data-src') ||
              postElement.find('img').attr('src') ||
              'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
            author: postElement.find('.author-name').text().trim(),
            date: postElement.find('.date').text().trim(),
            views: postElement.find('.meta-views').text().trim(),
            postLink: postElement.find('.post-title a').attr('href') || '',
          });
        });

        if (parsedEpisodes.length === 0) {
          setHasMore(false);
        }

        setEpisodes((prev) => {
          const merged = targetPage === 1 ? parsedEpisodes : [...prev, ...parsedEpisodes];
          const uniqueMap = new Map<string, EmissionEpisode>();

          merged.forEach((item) => {
            const key = item.postLink || item.title;
            if (!uniqueMap.has(key)) {
              uniqueMap.set(key, item);
            }
          });

          return Array.from(uniqueMap.values());
        });

        setPage(targetPage);
        setError(null);
      } catch (fetchError) {
        setError(t('iptv.loadEpisodesError'));
        if (targetPage > 1) {
          setHasMore(false);
        }
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
      }
    },
    [baseUrl],
  );

  useEffect(() => {
    fetchEmission(1);
  }, [fetchEmission]);

  const loadNextPage = () => {
    if (!loadingMore && hasMore && !initialLoading) {
      fetchEmission(page + 1);
    }
  };

  const renderEpisodeCard = ({item}: {item: EmissionEpisode}) => (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.episodeCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.light,
        },
      ]}
      onPress={() => {
        (navigation as any).navigate('IPTVEmissionDetails', {
          postLink: item.postLink,
          categorie: item.title,
        });
      }}>
      <Image source={{uri: item.imageUrl}} style={styles.episodeImage} resizeMode="cover" />

      <View style={styles.episodeContent}>
        <Text semibold color={colors.text} size={15} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.metaRow}>
          {!!item.date && (
            <Text size={12} color={colors.secondary} numberOfLines={1}>
              {item.date}
            </Text>
          )}
          {!!item.views && (
            <Text size={12} color={colors.secondary} numberOfLines={1} marginLeft={8}>
              • {item.views}
            </Text>
          )}
        </View>
      </View>

      <FontAwesome name="angle-right" size={22} color={colors.gray} />
    </TouchableOpacity>
  );

  const headerDescription = emission?.description || emission?.escription || '';

  return (
    <Block safe style={{backgroundColor: colors.background}}>
      {initialLoading && episodes.length === 0 ? (
        <SkeletonList
          itemCount={6}
          contentPaddingHorizontal={sizes.sm}
          contentPaddingVertical={Math.max(insets.top, sizes.s)}
          ListHeaderComponent={
            <View pointerEvents="none" style={{paddingTop: sizes.sm, paddingBottom: sizes.sm}}>
              <View
                style={[
                  styles.showCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.light,
                  },
                ]}>
                <SkeletonRect width={88} height={88} borderRadius={12} />

                <View style={styles.showContent}>
                  <SkeletonText lineCount={2} width={['85%', '65%']} />
                  <View style={styles.showMetaWrap}>
                    <SkeletonRect width={'70%'} height={22} borderRadius={999} style={{marginBottom: 6}} />
                    <SkeletonRect width={'60%'} height={22} borderRadius={999} />
                  </View>
                  <SkeletonText lineCount={1} width={'40%'} height={10} />
                </View>
              </View>

              <SkeletonText lineCount={2} width={['98%', '82%']} style={{marginTop: 10}} />
              <SkeletonText lineCount={1} width={'45%'} style={{marginTop: sizes.sm, marginBottom: sizes.s}} />
            </View>
          }
          renderItemSkeleton={() => (
            <View
              pointerEvents="none"
              style={[
                styles.episodeCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.light,
                },
              ]}>
              <SkeletonRect width={84} height={58} borderRadius={10} />
              <View style={styles.episodeContent}>
                <SkeletonText lineCount={2} width={['90%', '70%']} />
                <SkeletonText lineCount={1} width={'45%'} height={10} />
              </View>
              <SkeletonCircle size={18} />
            </View>
          )}
        />
      ) : (
        <FlatList
          data={episodes}
          keyExtractor={(item, index) => `${item.postLink || item.title}-${index}`}
          renderItem={renderEpisodeCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: sizes.sm,
            paddingBottom: sizes.xl,
            paddingTop: Math.max(insets.top, sizes.s),
          }}
          ItemSeparatorComponent={() => <View style={{height: sizes.s}} />}
          onEndReached={loadNextPage}
          onEndReachedThreshold={0.45}
          ListHeaderComponent={
            <View style={{paddingTop: sizes.sm, paddingBottom: sizes.sm}}>
              <View
                style={[
                  styles.showCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.light,
                  },
                ]}>
                <Image source={{uri: emission?.uri}} style={styles.showImage} resizeMode="cover" />

                <View style={styles.showContent}>
                  <Text h5 semibold color={colors.text} numberOfLines={2}>
                    {emission?.title}
                  </Text>

                  <View style={styles.showMetaWrap}>
                    <View style={[styles.chip, {backgroundColor: colors.background, borderColor: colors.light}]}>
                      <FontAwesome name="microphone" size={11} color={colors.primary} />
                      <Text size={11} semibold color={colors.secondary} marginLeft={6} numberOfLines={1}>
                        {emission?.animateur}
                      </Text>
                    </View>

                    <View style={[styles.chip, {backgroundColor: colors.background, borderColor: colors.light}]}>
                      <FontAwesome name="folder-open" size={11} color={colors.primary} />
                      <Text size={11} semibold color={colors.secondary} marginLeft={6} numberOfLines={1}>
                        {emission?.theme}
                      </Text>
                    </View>
                  </View>

                  <Text size={12} color={colors.secondary}>
                    {t('iptv.episodesCount', {count: emission?.count || 0})}
                  </Text>
                </View>
              </View>

              {!!headerDescription && (
                <Text size={13} color={colors.secondary} style={styles.description}>
                  {headerDescription}
                </Text>
              )}

              <Text semibold size={16} color={colors.text} marginTop={sizes.sm} marginBottom={sizes.s}>
                {t('iptv.latestEpisodes')}
              </Text>
            </View>
          }
          ListEmptyComponent={
            initialLoading ? null : (
              <View style={styles.emptyState}>
                <Text center color={colors.secondary}>
                  {error || t('iptv.noEpisodes')}
                </Text>
              </View>
            )
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <SkeletonRect width={'100%'} height={10} borderRadius={999} />
              </View>
            ) : null
          }
        />
      )}
    </Block>
  );
};

const styles = StyleSheet.create({
  showCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  showImage: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  showContent: {
    flex: 1,
    marginLeft: 12,
  },
  showMetaWrap: {
    marginTop: 8,
    marginBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 6,
    alignSelf: 'flex-start',
    maxWidth: '95%',
  },
  description: {
    marginTop: 10,
    lineHeight: 20,
  },
  episodeCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  episodeImage: {
    width: 84,
    height: 58,
    borderRadius: 10,
  },
  episodeContent: {
    flex: 1,
    marginHorizontal: 10,
  },
  metaRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 14,
  },
  fullLoader: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default IPTV_Emission_Details;
