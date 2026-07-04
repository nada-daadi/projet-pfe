import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Block, Image, SkeletonList, SkeletonRect, SkeletonText, Text } from '.';
import { useTheme, useTranslation } from '../hooks';
import axios from 'axios';
import cheerio from 'cheerio';
import { useDispatch, useSelector } from 'react-redux';
import * as pushTokenActions from '../redux/actions/auth/index';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import IntelligentNewsFab from './IntelligentNewsFab';
import ShareButton from './sharing/ShareButton';
import CommentsSection from './comments/CommentsSection';
import { useComments } from './comments/useComments';
import CommentsModal from './comments/CommentsModal';
import ArticleRating from './ArticleRating';
import { aiService, SupportedLanguage } from '../services/aiService';
import SummaryModal from './ai/SummaryModal';
import TranslateBottomSheet from './ai/TranslateBottomSheet';
import AudioPlayerModal from './ai/AudioPlayerModal';
import AuthGuardAIModal from './ai/AuthGuardAIModal';

interface NewsDetailsItem {
  title: string;
  subtitle: string;
  imageUrl: string;
  description: string;
  date: string;
  views: string;
  readingTime: string;
}

interface NextPrevPost {
  url?: string;
  type: 'prev' | 'next';
  imageUrl?: string;
  title?: string;
}

const NewsDetails: React.FC = (props: any) => {
  const { colors, sizes } = useTheme();
  const { t, locale } = useTranslation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [news, setNews] = useState<NewsDetailsItem[]>([]);
  const [prevPost, setPrevPost] = useState<NextPrevPost | null>(null);
  const [nextPost, setNextPost] = useState<NextPrevPost | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentUrl, setCurrentUrl] = useState(props.route.params?.postLink || '');
  const articleUrl = currentUrl;
  const articleTitle = news[0]?.title || '';
  const commentsState = useComments(articleUrl, articleTitle);

  const token = useSelector((state: any) => state.authReducer?.token ?? null);
  const isAuthenticated = !!token;
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const listRef = useRef<FlatList>(null);

  const bottomOverlaySpace = Math.max(insets.bottom, sizes.s);

  // ── AI — Summary state ────────────────────────────────────────────────────
  const [showAuthGuardAI, setShowAuthGuardAI] = useState(false);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [summaryCached, setSummaryCached] = useState(false);

  // ── AI — Translation state ────────────────────────────────────────────────
  const [translateVisible, setTranslateVisible] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [translateLang, setTranslateLang] = useState<SupportedLanguage | null>(null);
  const [translateLoading, setTranslateLoading] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [translateCached, setTranslateCached] = useState(false);

  // ── AI — Audio state ──────────────────────────────────────────────────────
  const [audioVisible, setAudioVisible] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioCached, setAudioCached] = useState(false);



  const removeDuplicateLines = (text: string) => {
    const lines = text.split(/\n/).map((line) => line.trim());
    const seen: Record<string, boolean> = {};
    let uniqueText = '';

    lines.forEach((line) => {
      if (line && !seen[line]) {
        seen[line] = true;
        uniqueText += `${line}\n`;
      }
    });

    return uniqueText.trim();
  };

  const extractImageUrl = (style?: string) => {
    if (!style) return '';
    return style.replace(/^url\("?(.*?)"?\)$/, '$1');
  };

  const fetchNews = async (url?: string) => {
    if (!url) return;
    setCurrentUrl(url);

    try {
      setLoading(true);
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const title = $('.post-title.entry-title').text().trim();
      const subtitle = $('.entry-sub-title').text().trim();
      const imageUrl = $('.single-featured-image img').attr('data-src') || '';

      const parsedPrevPost: NextPrevPost = {
        url: $('.tie-col-xs-6.prev-post a').attr('href') || '',
        type: 'prev',
        imageUrl: extractImageUrl(
          $('.tie-col-xs-6.prev-post .post-thumb').css('background-image'),
        ),
        title: $('.tie-col-xs-6.prev-post .post-title').text().trim(),
      };

      const nextPostElement = $('.tie-col-xs-6.next-post');
      const parsedNextPost: NextPrevPost | null = nextPostElement.length
        ? {
          url: nextPostElement.find('a').attr('href') || '',
          type: 'next',
          imageUrl: extractImageUrl(
            nextPostElement.find('.post-thumb').css('background-image'),
          ),
          title: nextPostElement.find('.post-title').text().trim(),
        }
        : null;

      let description = '';

      const articleSummary = $('.article-summary').text().trim();
      if (articleSummary) {
        description += `${articleSummary}\n\n`;
      }

      const entryContent = $('.entry-content').text().trim();
      if (entryContent) {
        description += `${entryContent}\n\n`;
      }

      const articleMainContent = $('.article-main-content')
        .find('p')
        .toArray()
        .map((p) => $(p).text().trim())
        .join('\n\n');
      if (articleMainContent) {
        description += `${articleMainContent}\n\n`;
      }

      const articleTextContent = $('.article_text').find('p').text().trim();
      const articleTextDivContent = $('.article_text').find('div').text().trim();

      if (articleTextContent) {
        description += `${articleTextContent}\n\n`;
      }
      if (articleTextDivContent) {
        description += `${articleTextDivContent}\n\n`;
      }

      description = removeDuplicateLines(description);
      description = description.split(/\n|\. /).join('\n\n');

      const date = $('.entry-header-outer')
        .find('.date.meta-item.tie-icon')
        .text()
        .trim();

      const views = $('.entry-header-outer')
        .find('.single-post-meta .meta-views.meta-item.warm')
        .text()
        .trim();

      const readingTime = $('.entry-header-outer')
        .find('.single-post-meta .meta-reading-time.meta-item')
        .text()
        .trim();

      setNews([
        {
          title,
          subtitle,
          imageUrl,
          description,
          date,
          views,
          readingTime,
        },
      ]);

      setPrevPost(parsedPrevPost?.url ? parsedPrevPost : null);
      setNextPost(parsedNextPost?.url ? parsedNextPost : null);
    } catch (error) {
      console.log('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(props.route.params?.postLink);
  }, []);

  useEffect(() => {
    if (props.route.params?.postLink) {
      fetchNews(props.route.params?.postLink);
      (dispatch as any)(pushTokenActions.notification_redirect(undefined));
    }
  }, [props.route.params?.postLink]);

  const getCurrentArticle = () => news[0];


  // ── AI Handlers ───────────────────────────────────────────────────────────

  const handleSummarize = useCallback(async () => {
    if (!isAuthenticated) {
      setShowAuthGuardAI(true);
      return;
    }

    const article = getCurrentArticle();
    if (!article) return;

    setSummaryVisible(true);
    setSummaryLoading(true);
    setSummaryError(null);

    try {
      const result = await aiService.summarize({
        articleUrl,
        title: article.title,
        description: article.description,
      });
      setSummaryText(result.summary);
      setSummaryCached(result.cached);
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        'فشل توليد الملخص. يرجى المحاولة مجدداً.';
      setSummaryError(msg);
    } finally {
      setSummaryLoading(false);
    }
  }, [articleUrl, news]);

  const handleTranslate = useCallback(() => {
    if (!isAuthenticated) {
      setShowAuthGuardAI(true);
      return;
    }

    setTranslateVisible(true);
    setTranslatedText('');
    setTranslateLang(null);
    setTranslateError(null);
  }, []);

  const handleTranslateLangSelect = useCallback(
    async (lang: SupportedLanguage) => {
      const article = getCurrentArticle();
      if (!article) return;

      setTranslateLang(lang);
      setTranslateLoading(true);
      setTranslateError(null);
      setTranslatedText('');

      try {
        const result = await aiService.translate({
          articleUrl,
          title: article.title,
          description: article.description,
          targetLanguage: lang,
        });
        setTranslatedText(result.translatedText);
        setTranslateCached(result.cached);
      } catch (err: any) {
        const msg =
          err?.response?.data?.detail ||
          err?.message ||
          'فشلت الترجمة. يرجى المحاولة مجدداً.';
        setTranslateError(msg);
      } finally {
        setTranslateLoading(false);
      }
    },
    [articleUrl, news],
  );

  const handleReadAloud = useCallback(async () => {
    if (!isAuthenticated) {
      setShowAuthGuardAI(true);
      return;
    }

    const article = getCurrentArticle();
    if (!article) return;

    setAudioVisible(true);
    setAudioLoading(true);
    setAudioError(null);
    setAudioUrl(null);

    try {
      const result = await aiService.readArticle({
        articleUrl,
        title: article.title,
        description: article.description,
        language: 'ar',
      });
      setAudioUrl(result.audioUrl);
      setAudioDuration(result.duration);
      setAudioCached(result.cached);
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        'فشل إنشاء الصوت. يرجى المحاولة مجدداً.';
      setAudioError(msg);
    } finally {
      setAudioLoading(false);
    }
  }, [articleUrl, news]);



  if (loading) {
    return (
      <Block style={{ backgroundColor: colors.background }}>
        <SkeletonList
          itemCount={1}
          contentPaddingHorizontal={sizes.sm}
          contentPaddingVertical={Math.max(insets.top, sizes.s)}
          ListHeaderComponent={
            <View pointerEvents="none" style={{ marginBottom: sizes.s }}>
              {/* Hero image skeleton */}
              <SkeletonRect width={'100%'} height={220} borderRadius={0} style={{ marginBottom: 12 }} />

              {/* Author row skeleton */}
              <View style={[styles.skAuthorRow, { paddingHorizontal: 16 }]}>
                <SkeletonRect width={44} height={44} borderRadius={22} />
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <SkeletonRect width={'40%'} height={13} borderRadius={6} />
                  <SkeletonRect width={'28%'} height={11} borderRadius={5} style={{ marginTop: 5 }} />
                </View>
                <SkeletonRect width={72} height={30} borderRadius={15} />
              </View>

              {/* Title skeleton */}
              <View style={{ paddingHorizontal: 16, marginTop: 14 }}>
                <SkeletonText lineCount={2} width={['95%', '80%']} height={18} />
              </View>

              {/* Body skeleton */}
              <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
                <SkeletonText lineCount={6} width={['100%', '95%', '98%', '96%', '90%', '82%']} />
              </View>

              {/* Meta row skeleton */}
              <View style={[styles.skMetaRow, { paddingHorizontal: 16 }]}>
                <SkeletonRect width={90} height={24} borderRadius={999} />
                <SkeletonRect width={80} height={24} borderRadius={999} />
                <SkeletonRect width={96} height={24} borderRadius={999} />
              </View>
            </View>
          }
          renderItemSkeleton={() => null}
        />
      </Block>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={listRef}
        data={news}
        keyExtractor={(item, index) => `${item.title}-${index}`}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: bottomOverlaySpace + 16,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View>
            {/* ── Hero Image — full bleed with floating header + FABs ── */}
            <View style={[styles.heroWrapper, { height: 260 + insets.top }]}>
              <Image
                source={{
                  uri:
                    item.imageUrl ||
                    'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
                }}
                style={styles.heroImage}
                resizeMode="cover"
              />

              {/* Dark gradient scrim at top so header text is readable */}
              <View style={styles.heroScrim} />

              {/* ── Floating top header bar ─────────────────────────── */}
              <View style={[styles.floatingHeader, { paddingTop: insets.top + 6 }]}>
                {/* Back button */}
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  style={styles.floatingBackBtn}
                  activeOpacity={0.85}>
                  <FontAwesome
                    name={locale === 'ar' ? 'chevron-right' : 'chevron-left'}
                    size={14}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>

                {/* Centered title */}
                <RNText
                  style={[
                    styles.floatingTitle,
                    { writingDirection: locale === 'ar' ? 'rtl' : 'ltr' }
                  ]}
                  numberOfLines={1}>
                  {t('navigation.newsDetails') || 'تفاصيل الخبر'}
                </RNText>

                {/* Share FAB */}
                <ShareButton
                  articleUrl={articleUrl}
                  articleTitle={articleTitle}
                  size={16}
                  color="#FFFFFF"
                  showLabel={false}
                  customIconName="share-alt"
                  style={styles.floatingShareBtn}
                />
              </View>

              {/* Refresh FAB — bottom-right of image */}
              <TouchableOpacity
                style={[styles.heroFabBtn, styles.heroRefreshFab]}
                onPress={() => fetchNews(currentUrl)}
                activeOpacity={0.8}>
                <View style={styles.heroFabGradient}>
                  <FontAwesome name="refresh" size={15} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* ── Author row ──────────────────────────────────────────── */}
            <View style={[styles.authorRow, { paddingHorizontal: 16 }]}>
              <View style={[styles.authorAvatar, { backgroundColor: '#E63946' }]}>
                <FontAwesome name="user" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.authorInfo}>
                <Text
                  size={14}
                  semibold
                  color={colors.text}
                  numberOfLines={1}>
                  {t('app.fullRadioName') || 'Oxygène FM'}
                </Text>
                <Text size={11} color={colors.secondary}>
                  {item.date || t('newsDetails.today') || 'منذ لحظة'}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.followBtn, { borderColor: colors.primary }]}
                activeOpacity={0.8}>
                <Text size={12} semibold color={colors.primary}>
                  {t('newsDetails.follow') || 'متابعة'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* ── Title ───────────────────────────────────────────────── */}
            <View style={[styles.titleBlock, { paddingHorizontal: 16 }]}>
              <Text
                size={22}
                bold
                color={colors.text}
                style={styles.titleText}>
                {item.title}
              </Text>

              {!!item.subtitle && (
                <Text
                  size={14}
                  color={colors.secondary}
                  style={styles.subtitleText}>
                  {item.subtitle}
                </Text>
              )}
            </View>

            {/* ── Meta chips ───────────────────────────────────────────── */}
            {(!!item.date || !!item.views || !!item.readingTime) && (
              <View style={[styles.metaRow, { paddingHorizontal: 16 }]}>
                {!!item.date && (
                  <View style={[styles.metaChip, { backgroundColor: colors.background, borderColor: colors.light }]}>
                    <FontAwesome name="clock-o" size={10} color={colors.primary} />
                    <Text size={11} semibold color={colors.secondary} marginLeft={5}>
                      {item.date}
                    </Text>
                  </View>
                )}
                {!!item.views && (
                  <View style={[styles.metaChip, { backgroundColor: colors.background, borderColor: colors.light }]}>
                    <FontAwesome name="eye" size={10} color={colors.primary} />
                    <Text size={11} semibold color={colors.secondary} marginLeft={5}>
                      {item.views}
                    </Text>
                  </View>
                )}
                {!!item.readingTime && (
                  <View style={[styles.metaChip, { backgroundColor: colors.background, borderColor: colors.light }]}>
                    <FontAwesome name="bookmark-o" size={10} color={colors.primary} />
                    <Text size={11} semibold color={colors.secondary} marginLeft={5}>
                      {item.readingTime}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* ── Body ─────────────────────────────────────────────────── */}
            <View style={[styles.bodyBlock, { paddingHorizontal: 16 }]}>
              {/* Split body into paragraphs — render first batch as normal text,
                  one paragraph as a blockquote for visual interest */}
              {(() => {
                const paras = item.description
                  .split(/\n+/)
                  .map((p) => p.trim())
                  .filter(Boolean);

                return paras.map((para, idx) => {
                  // Render the middle paragraph (roughly) as a blockquote
                  const mid = Math.floor(paras.length / 2);
                  if (idx === mid && paras.length > 2) {
                    return (
                      <View
                        key={idx}
                        style={[styles.blockquote, { borderLeftColor: colors.primary, backgroundColor: colors.card }]}>
                        <Text
                          size={15}
                          semibold
                          color={colors.text}
                          style={styles.blockquoteText}>
                          {para}
                        </Text>
                      </View>
                    );
                  }
                  return (
                    <Text
                      key={idx}
                      size={15}
                      color={colors.text}
                      style={styles.bodyParagraph}>
                      {para}
                    </Text>
                  );
                });
              })()}
            </View>

            {/* ── Article Rating ───────────────────────────────────────── */}
            <ArticleRating articleUrl={articleUrl} />

            {/* ── Comments Section ─────────────────────────────────────── */}
            <CommentsSection
              articleUrl={articleUrl}
              articleTitle={articleTitle}
              commentsState={commentsState}
              isAuthenticated={isAuthenticated}
              onCommentPress={() => setShowCommentsModal(true)}
            />

            {/* ── Prev / Next navigation ──────────────────────────────── */}
            {(prevPost || nextPost) && (
              <View style={[styles.navigationRow, { paddingHorizontal: 16 }]}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={!prevPost?.url}
                  onPress={() => fetchNews(prevPost?.url)}
                  style={[
                    styles.navCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.light,
                      opacity: prevPost?.url ? 1 : 0.4,
                    },
                  ]}>
                  <FontAwesome name="chevron-right" size={13} color={colors.primary} />
                  <Text size={12} semibold color={colors.text} marginLeft={6} numberOfLines={1}
                    style={{ flex: 1 }}>
                    {prevPost?.title || t('newsDetails.previous') || 'Précédent'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.navSpacer} />

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={!nextPost?.url}
                  onPress={() => fetchNews(nextPost?.url)}
                  style={[
                    styles.navCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.light,
                      opacity: nextPost?.url ? 1 : 0.4,
                    },
                  ]}>
                  <Text size={12} semibold color={colors.text} marginRight={6} numberOfLines={1}
                    style={{ flex: 1, textAlign: 'right' }}>
                    {nextPost?.title || t('newsDetails.next') || 'Suivant'}
                  </Text>
                  <FontAwesome name="chevron-left" size={13} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {/* ── Footer ──────────────────────────────────────────────── */}
            <Text center size={12} color={colors.secondary} style={styles.footer}>
              <FontAwesome name="wechat" size={13} color={colors.secondary} />{' '}
              {t('app.fullRadioName')} {new Date().getFullYear()}
            </Text>
          </View>
        )}
      />

      <CommentsModal
        visible={showCommentsModal}
        onClose={() => setShowCommentsModal(false)}
        articleUrl={articleUrl}
        articleTitle={articleTitle}
        commentsState={commentsState}
        isAuthenticated={isAuthenticated}
      />

      <AuthGuardAIModal
        visible={showAuthGuardAI}
        onClose={() => setShowAuthGuardAI(false)}
      />

      {/* ── Intelligent AI FAB — floats above all content ── */}
      <IntelligentNewsFab
        bottom={bottomOverlaySpace + 16}
        right={18}
        onSummarize={handleSummarize}
        onTranslate={handleTranslate}
        onReadAloud={handleReadAloud}
      />

      {/* ── Summary Modal ─────────────────────────────────────── */}
      <SummaryModal
        visible={summaryVisible}
        onClose={() => setSummaryVisible(false)}
        summary={summaryText}
        loading={summaryLoading}
        error={summaryError}
        cached={summaryCached}
        onRetry={handleSummarize}
      />

      {/* ── Translate Bottom Sheet ────────────────────────────── */}
      <TranslateBottomSheet
        visible={translateVisible}
        onClose={() => setTranslateVisible(false)}
        originalText={news[0]?.description ?? ''}
        translatedText={translatedText}
        selectedLanguage={translateLang}
        loading={translateLoading}
        error={translateError}
        cached={translateCached}
        onLanguageSelect={handleTranslateLangSelect}
      />

      {/* ── Audio Player Modal ────────────────────────────────── */}
      <AudioPlayerModal
        visible={audioVisible}
        onClose={() => setAudioVisible(false)}
        audioUrl={audioUrl}
        title={news[0]?.title ?? ''}
        estimatedDuration={audioDuration}
        loading={audioLoading}
        error={audioError}
        cached={audioCached}
        onRetry={handleReadAloud}
      />
    </KeyboardAvoidingView>

  );
};

const styles = StyleSheet.create({
  // ── Skeleton helpers
  skAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  skMetaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },

  // ── Hero
  heroWrapper: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  // Subtle dark-to-transparent scrim at the top for header readability
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0,0,0,0.32)',
  },
  // Floating header bar overlaid on the image
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  floatingBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  floatingTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.2,
    writingDirection: 'rtl',
    marginHorizontal: 10,
  },
  floatingShareBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E63946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFabBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    shadowColor: '#C1121F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },
  heroFabGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E63946',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  heroRefreshFab: {
    position: 'absolute',
    bottom: 14,
    right: 16,
  },

  // ── Author row
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 4,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  authorInfo: {
    flex: 1,
  },
  followBtn: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },

  // ── Title
  titleBlock: {
    marginTop: 14,
    marginBottom: 10,
  },
  titleText: {
    lineHeight: 34,
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'OpenSans-ExtraBold',
  },
  subtitleText: {
    marginTop: 6,
    lineHeight: 22,
    textAlign: 'right',
    writingDirection: 'rtl',
  },

  // ── Meta
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  metaChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },

  // ── Body
  bodyBlock: {
    marginBottom: 4,
  },
  bodyParagraph: {
    lineHeight: 28,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 14,
    fontFamily: 'OpenSans-Regular',
  },
  blockquote: {
    borderLeftWidth: 4,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginVertical: 16,
  },
  blockquoteText: {
    lineHeight: 26,
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: 'OpenSans-SemiBold',
  },

  // ── Navigation
  navigationRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  navCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  navSpacer: {
    width: 10,
  },

  // ── Footer
  footer: {
    marginTop: 24,
    marginBottom: 8,
    lineHeight: 20,
    fontFamily: 'OpenSans-Regular',
  },
});

export default NewsDetails;
