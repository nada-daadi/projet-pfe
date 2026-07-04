import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme, useTranslation } from '../hooks';
import Text from './Text';
import { useArticleRating, useRateArticle, useDeleteRating } from '../hooks/useArticleRating';
import AuthGuardCommentModal from './comments/AuthGuardCommentModal';
import { useSelector } from 'react-redux';

interface ArticleRatingProps {
    articleUrl: string;
}

const ArticleRating: React.FC<ArticleRatingProps> = ({ articleUrl }) => {
    const { colors, sizes } = useTheme();
    const _translation = useTranslation();
    const t = _translation?.t ?? (() => '');

    const token = useSelector((state: any) => state.authReducer?.token ?? null);
    const isAuthenticated = !!token;
    const [showAuthModal, setShowAuthModal] = useState(false);

    const { data: ratingData, isLoading, isError } = useArticleRating(articleUrl);
    const { mutate: submitRating, isPending: isSubmitting } = useRateArticle(articleUrl);
    const { mutate: deleteRating, isPending: isDeleting } = useDeleteRating(articleUrl);

    const handleRate = (rating: number) => {
        if (!isAuthenticated) {
            setShowAuthModal(true);
            return;
        }

        // If clicking the exact same rating that the user already gave, we could consider deleting it
        // But typical behavior is just updating it. Let's provide a clear way to remove if needed.
        if (ratingData?.user_rating === rating) {
            deleteRating();
        } else {
            submitRating(rating);
        }
    };

    if (isLoading || isError) {
        return null;
    }

    const userRating = ratingData?.user_rating || 0;

    return (
        <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.light }]}>
            {/* Header row */}
            <View style={styles.headerRow}>
                <Text size={14} semibold color={colors.text}>
                    {t('newsDetails.rateArticle') || 'تقييم المقال'}
                </Text>
                {ratingData?.average_rating ? (
                    <View style={styles.avgBadge}>
                        <FontAwesome name="star" size={11} color="#FFD700" style={{ marginRight: 3 }} />
                        <Text size={12} bold color={colors.text}>
                            {ratingData.average_rating.toFixed(1)}
                        </Text>
                        <Text size={11} color={colors.secondary}>
                            {` (${ratingData.total_ratings || 0})`}
                        </Text>
                    </View>
                ) : null}
            </View>

            {/* Stars row */}
            <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                        key={star}
                        activeOpacity={0.7}
                        onPress={() => handleRate(star)}
                        disabled={isSubmitting || isDeleting}
                        style={styles.starButton}
                    >
                        <FontAwesome
                            name={star <= userRating ? 'star' : 'star-o'}
                            size={30}
                            color={star <= userRating ? '#FFD700' : colors.secondary}
                        />
                    </TouchableOpacity>
                ))}
            </View>

            {(isSubmitting || isDeleting) && (
                <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
            )}

            {userRating > 0 && !isSubmitting && !isDeleting && (
                <Text size={11} color={colors.secondary} style={styles.helperText}>
                    {t('newsDetails.tapToRemoveRating') || 'اضغط على تقييمك مجدداً للإلغاء'}
                </Text>
            )}

            <AuthGuardCommentModal
                visible={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                mode="rating"

            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginVertical: 12,
        padding: 16,
        borderWidth: 1,
        borderRadius: 14,
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 14,
    },
    avgBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 215, 0, 0.10)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    starButton: {
        padding: 4,
    },
    loader: {
        marginTop: 10,
    },
    helperText: {
        marginTop: 10,
        textAlign: 'center',
    },
});

export default ArticleRating;
