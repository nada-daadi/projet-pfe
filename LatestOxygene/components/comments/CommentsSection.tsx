/**
 * CommentsSection.tsx
 *
 * This component now ONLY acts as the inline action bar in NewsDetails.tsx.
 * It displays the rating, comment count, and share button.
 * Tapping the comment icon opens the new CommentsModal.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View, TextInput, Animated, Keyboard } from 'react-native';
import { FontAwesome, Ionicons, Feather } from '@expo/vector-icons';
import { Text as RNText } from 'react-native';

import { useTheme } from '../../hooks';
import ShareButton from '../sharing/ShareButton';
import { UseCommentsReturn } from './useComments';
import { useArticleRating } from '../../hooks/useArticleRating';
import AuthGuardCommentModal from './AuthGuardCommentModal';

// ─── Avatar helpers (shared palette) ─────────────────────────────────────────
const AVATAR_GRADIENTS = [
    '#E63946', '#1A6B9A', '#2D6A4F', '#6D3B8C', '#D4A017',
];

function pickColor(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
}

function relativeTime(isoDate: string): string {
    const diff = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `منذ ${Math.floor(diff / 60)} د`;
    if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} س`;
    if (diff < 604800) return `منذ ${Math.floor(diff / 86400)} ي`;
    return new Date(isoDate).toLocaleDateString('ar');
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface CommentsSectionProps {
    articleUrl: string;
    articleTitle: string;
    commentsState: UseCommentsReturn;
    isAuthenticated: boolean;
    onRatingPress?: () => void;
    onCommentPress: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const CommentsSection: React.FC<CommentsSectionProps> = ({
    articleUrl,
    articleTitle,
    commentsState,
    isAuthenticated,
    onRatingPress,
    onCommentPress,
}) => {
    const { colors } = useTheme();
    const { data: ratingData } = useArticleRating(articleUrl);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const handleInlineInputPress = () => {
        if (!isAuthenticated) {
            setShowAuthModal(true);
            return;
        }
        onCommentPress();
    };

    const { total, comments, fetchComments, refresh } = commentsState;

    // Initial fetch of comment data to get the total count for the badge
    useEffect(() => {
        if (articleUrl) {
            fetchComments(true);
        }
    }, [articleUrl, fetchComments]);

    // Pick the first available comment for the inline preview
    const previewComment = comments && comments.length > 0 ? comments[0] : null;

    return (
        <View style={[styles.wrapper, { backgroundColor: colors.background }]}>

            {/* ── Section header ─────────────────────────────────────────────── */}
            <View style={styles.header}>
                {/* "عرض الكل" — left side (RTL layout) */}
                <TouchableOpacity
                    id="comments-view-all-btn"
                    onPress={onCommentPress}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <RNText style={styles.viewAll}>عرض الكل</RNText>
                </TouchableOpacity>

                {/* Title + count — right side */}
                <View style={styles.titleRow}>
                    <RNText style={[styles.sectionTitle, { color: colors.text }]}>
                        التعليقات
                    </RNText>
                    {total > 0 && (
                        <RNText style={[styles.sectionCount, { color: colors.text }]}>
                            {` (${total})`}
                        </RNText>
                    )}
                </View>
            </View>

            {/* ── Inline comment preview card ─────────────────────────────────── */}
            {previewComment ? (
                <TouchableOpacity
                    id="comments-preview-card"
                    activeOpacity={0.88}
                    onPress={onCommentPress}
                    style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.light }]}>

                    {/* Top row: time (left) + username + avatar (right) — RTL */}
                    <View style={styles.cardHeader}>
                        {/* Time on left */}
                        <RNText style={[styles.previewTime, { color: colors.secondary }]}>
                            {relativeTime(previewComment.created_at)}
                        </RNText>

                        {/* Username + avatar on right */}
                        <View style={styles.cardUserRow}>
                            <RNText style={[styles.previewUsername, { color: colors.text }]}>
                                {previewComment.username}
                            </RNText>
                            <View style={[styles.previewAvatar, { backgroundColor: pickColor(previewComment.username || 'U') }]}>
                                <RNText style={styles.previewAvatarText}>
                                    {getInitials(previewComment.username || 'U')}
                                </RNText>
                            </View>
                        </View>
                    </View>

                    {/* Comment text — RTL */}
                    <RNText
                        style={[styles.previewContent, { color: colors.text }]}
                        numberOfLines={3}>
                        {previewComment.content}
                    </RNText>
                </TouchableOpacity>
            ) : null}

            {/* ── Inline Input Field (Dummy Trigger) ────────────────────────── */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleInlineInputPress}
                style={[styles.inlineInputContainer, { backgroundColor: colors.card }]}
            >
                {/* Chat Icon */}
                <View style={styles.chatIconWrapper}>
                    <Ionicons name="chatbubble-outline" size={24} color={colors.secondary} />
                </View>

                {/* Input Bubble */}
                <View style={[styles.inputBubble, { backgroundColor: colors.background, borderColor: colors.light }]}>
                    <RNText style={[styles.textInput, { color: colors.secondary, paddingTop: 10 }]}>
                        اكتب تعليقك...
                    </RNText>
                    <View style={styles.attachBtn}>
                        <Feather name="paperclip" size={18} color={colors.secondary} />
                    </View>
                </View>

                {/* Send Button */}
                <View
                    style={[
                        styles.sendBtn,
                        { backgroundColor: colors.background }
                    ]}>
                    <Ionicons
                        name="send"
                        size={16}
                        color={colors.secondary}
                        style={{ marginLeft: -2 }}
                    />
                </View>
            </TouchableOpacity>
            <AuthGuardCommentModal
                visible={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                mode="comment"
            />

        </View>

    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    wrapper: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 4,
    },

    // ── Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        // RTL: title on right, link on left
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    sectionTitle: {
        fontFamily: 'OpenSans-Bold',
        fontSize: 16,
        writingDirection: 'rtl',
    },
    sectionCount: {
        fontFamily: 'OpenSans-Bold',
        fontSize: 16,
    },
    viewAll: {
        color: '#1877F2',
        fontFamily: 'OpenSans-SemiBold',
        fontSize: 13,
    },

    // ── Preview card
    previewCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    cardUserRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    previewUsername: {
        fontFamily: 'OpenSans-Bold',
        fontSize: 14,
        textAlign: 'right',
    },
    previewAvatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewAvatarText: {
        color: '#FFFFFF',
        fontFamily: 'OpenSans-Bold',
        fontSize: 13,
        letterSpacing: 0.5,
    },
    previewTime: {
        fontFamily: 'OpenSans-Regular',
        fontSize: 12,
    },
    previewContent: {
        fontFamily: 'OpenSans-Regular',
        fontSize: 14,
        lineHeight: 24,
        textAlign: 'right',
        writingDirection: 'rtl',
    },

    // ── Empty state
    emptyCard: {
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    emptyText: {
        fontFamily: 'OpenSans-SemiBold',
        fontSize: 14,
    },

    // ── Inline Input Styles ──
    inlineInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 24,
        marginTop: 8,
        gap: 8,
    },
    chatIconWrapper: {
        padding: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputBubble: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        borderWidth: 1,
        paddingHorizontal: 12,
        height: 42,
    },
    textInput: {
        flex: 1,
        fontFamily: 'OpenSans-Regular',
        fontSize: 13,
        textAlign: 'right', // RTL placeholder alignment
        paddingVertical: 8,
    },
    attachBtn: {
        padding: 6,
        marginLeft: 4,
    },
    sendBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 1, // slight shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
});

export default CommentsSection;
