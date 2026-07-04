import React, { useEffect, useRef, useState } from 'react';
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
import { Block, SkeletonList, SkeletonRect, SkeletonText, Text } from '.';
import { useTheme, useTranslation } from '../hooks';
import axios from 'axios';
import cheerio from 'cheerio';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import ShareButton from './sharing/ShareButton';
import CommentsSection from './comments/CommentsSection';
import { useComments } from './comments/useComments';
import CommentsModal from './comments/CommentsModal';
import ArticleRating from './ArticleRating';
import WebView from 'react-native-webview';


interface IPTVEpisodeDetails {
    title: string;
    subtitle: string;
    imageUrl: string;
    description: string;
    date: string;
    views: string;
    readingTime: string;
    newUri: string;
}


const IPTVEmissionDetails: React.FC = (props: any) => {
    const { colors, sizes } = useTheme();
    const { t, locale } = useTranslation();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [news, setNews] = useState<IPTVEpisodeDetails[]>([]);

    const [loading, setLoading] = useState(true);
    const [currentUrl, setCurrentUrl] = useState(props.route.params?.postLink || '');
    const articleUrl = currentUrl;
    const articleTitle = news[0]?.title || '';
    const commentsState = useComments(articleUrl, articleTitle);

    const token = useSelector((state: any) => state.authReducer?.token ?? null);
    const isAuthenticated = !!token;
    const [showCommentsModal, setShowCommentsModal] = useState(false);

    const listRef = useRef<FlatList>(null);
    const webViewRef = useRef(null);
    const bottomOverlaySpace = Math.max(insets.bottom, sizes.s);
    const extractVideoID = (url: string) => {
        if (!url) return null;
        const decodedUrl = decodeURIComponent(url);
        const regex = /href=.*\/videos\/(\d+)/;
        const match = decodedUrl.match(regex);
        return match ? match[1] : null;
    };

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

            let description = '';
            const articleSummary = $('.article-summary').text().trim();
            if (articleSummary) {
                description += `${articleSummary}\n\n`;
            }
            const entryContent = $('.entry-content').text().trim();
            if (entryContent) {
                // Split based on breaks or points "."
                description += `${entryContent}\n\n`;
            }

            // Check if description is in article-main-content
            const articleMainContent = $('.article-main-content')
                .find('p')
                .toArray()
                .map((p) => $(p).text().trim())
                .join('\n\n');
            if (articleMainContent) {
                description += `${articleMainContent}\n\n`;
            }

            // Check if description is in article_text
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

            // Extract views number
            const views = $('.entry-header-outer')
                .find('.single-post-meta .meta-views.meta-item.warm')
                .text()
                .trim();

            // Extract reading time
            const readingTime = $('.entry-header-outer')
                .find('.single-post-meta .meta-reading-time.meta-item')
                .text()
                .trim();

            const iframeSrc = $('iframe').attr('src') || '';
            const extractedString = extractVideoID(iframeSrc);
            const newUri = `https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Foxygenebizerte%2Fvideos%2F${extractedString}?autoplay=false&fullscreen=true&allowfullscreen=true`;

            setNews([
                {
                    title,
                    subtitle,
                    imageUrl,
                    description,
                    date,
                    views,
                    readingTime,
                    newUri,
                },
            ]);
        } catch (error) {
            console.log('Error fetching episode details:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNews(props.route.params?.postLink);
    }, [props.route.params?.postLink]);

    const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.muted = false;
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });
              }
    })();
  `;

    if (loading) {
        return (
            <Block style={{ backgroundColor: colors.background }}>
                <SkeletonList
                    itemCount={1}
                    contentPaddingHorizontal={sizes.sm}
                    contentPaddingVertical={Math.max(insets.top, sizes.s)}
                    ListHeaderComponent={
                        <View pointerEvents="none" style={{ marginBottom: sizes.s }}>
                            {/* Video placeholder skeleton */}
                            <SkeletonRect width={'100%'} height={240} borderRadius={0} style={{ marginBottom: 12 }} />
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
                                <SkeletonText lineCount={4} width={['100%', '95%', '98%', '82%']} />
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
                        {/* ── Video Player (Hero Section) ── */}
                        <View style={[styles.heroWrapper, { height: 280 + insets.top, backgroundColor: '#000' }]}>

                            <WebView
                                ref={webViewRef}
                                injectedJavaScript={injectAutoplayScript}
                                showsVerticalScrollIndicator={false}
                                source={{ uri: item.newUri }}
                                style={{
                                    flex: 1,
                                    backgroundColor: '#000',
                                    marginTop: insets.top + 50,
                                }}
                                mediaPlaybackRequiresUserAction={false}
                                allowsInlineMediaPlayback={true}
                                allowsFullscreenVideo={true}
                            />
                            {/* ── Floating top header bar ── */}
                            <View style={[styles.floatingHeader, { paddingTop: insets.top + 6 }]}>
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
                                <RNText
                                    style={[
                                        styles.floatingTitle,
                                        { writingDirection: locale === 'ar' ? 'rtl' : 'ltr' }
                                    ]}
                                    numberOfLines={1}>
                                    {props.route.params?.categorie || t('emission.EmissionDetails')}
                                </RNText>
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
                        </View>
                        {/* ── Author row ── */}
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
                        </View>
                        {/* ── Title ── */}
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
                        {/* ── Meta chips ── */}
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
                        {/* ── Body ── */}
                        <View style={[styles.bodyBlock, { paddingHorizontal: 16 }]}>
                            {(() => {
                                const paras = item.description
                                    .split(/\n+/)
                                    .map((p) => p.trim())
                                    .filter(Boolean);
                                return paras.map((para, idx) => {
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
                        {/* ── Article Rating ── */}
                        <ArticleRating articleUrl={articleUrl} mode="rating" />
                        {/* ── Comments Section ── */}
                        <CommentsSection
                            articleUrl={articleUrl}
                            articleTitle={articleTitle}
                            commentsState={commentsState}
                            isAuthenticated={isAuthenticated}
                            onCommentPress={() => setShowCommentsModal(true)}
                        />
                        {/* ── Footer ── */}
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
        </KeyboardAvoidingView>
    );
};
const styles = StyleSheet.create({
    skAuthorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },
    heroWrapper: {
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
    },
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
        backgroundColor: 'rgba(0,0,0,0.6)',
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
    footer: {
        marginTop: 24,
        marginBottom: 8,
        lineHeight: 20,
        fontFamily: 'OpenSans-Regular',
    },
});

export default IPTVEmissionDetails;
