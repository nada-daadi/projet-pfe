/**
 * CommentsModal.tsx
 *
 * Facebook/Instagram-style full-screen comments modal.
 * Opens with a Reanimated spring slide-up over a fade backdrop.
 *
 * ── Keyboard handling ────────────────────────────────────────────────────────
 * KeyboardAvoidingView is imported from react-native-keyboard-controller (NOT
 * react-native). This is required because App.tsx wraps the whole app in
 * <KeyboardProvider> from the same library, which intercepts keyboard events
 * at the native/Reanimated level. The library's own KAV is context-aware and
 * works on both iOS and Android — including Android edge-to-edge (API 35+)
 * where adjustResize is disabled.
 *
 * behavior="padding" is used on BOTH platforms with no Platform.OS switch.
 * The library is Reanimated-driven, not OS-layout-mode-driven, so there is no
 * double-compensation from softwareKeyboardLayoutMode="resize" in app.json.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
  View,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import { useTheme } from '../../hooks';
import CommentItem from './CommentItem';
import CommentInput from './CommentInput';
import AuthGuardCommentModal from './AuthGuardCommentModal';
import { UseCommentsReturn } from './useComments';

import { useKeyboardHandler } from 'react-native-keyboard-controller';

// ─── Constants ────────────────────────────────────────────────────────────────

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.92;
const RED = '#E63946';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CommentsModalProps {
  visible: boolean;
  onClose: () => void;
  articleUrl: string;
  articleTitle: string;
  commentsState: UseCommentsReturn;
  isAuthenticated: boolean;
}

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState: React.FC<{ colors: any }> = ({ colors }) => (
  <View style={emStyles.container}>
    <View style={emStyles.iconWrap}>
      <FontAwesome name="comments-o" size={36} color={RED} />
    </View>
    <RNText style={[emStyles.title, { color: colors.text }]}>
      Aucun commentaire pour l'instant
    </RNText>
    <RNText style={[emStyles.subtitle, { color: colors.secondary }]}>
      Soyez le premier à commenter !
    </RNText>
  </View>
);

const emStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(230,57,70,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    marginBottom: 5,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  subtitle: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});

// ─── Skeleton placeholder ─────────────────────────────────────────────────────

const SkeletonComment: React.FC<{ colors: any }> = ({ colors }) => (
  <View style={skStyles.row}>
    <View style={[skStyles.avatar, { backgroundColor: colors.light }]} />
    <View style={skStyles.lines}>
      <View style={[skStyles.line, { width: '30%', backgroundColor: colors.light }]} />
      <View style={[skStyles.line, { width: '80%', backgroundColor: colors.light, marginTop: 7 }]} />
      <View style={[skStyles.line, { width: '60%', backgroundColor: colors.light, marginTop: 5 }]} />
    </View>
  </View>
);

const skStyles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 20, paddingHorizontal: 18 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
  lines: { flex: 1, justifyContent: 'center' },
  line: { height: 10, borderRadius: 6 },
});

// ─── Main Component ───────────────────────────────────────────────────────────

const CommentsModal: React.FC<CommentsModalProps> = ({
  visible,
  onClose,
  articleUrl,
  articleTitle,
  commentsState,
  isAuthenticated,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Whether the Modal node is in the tree (separate from visible so we can
  // animate out before unmounting)
  const [isRendered, setIsRendered] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const listRef = useRef<FlatList>(null);
  const prevCommentCount = useRef(0);

  const currentUserId: string | null = useSelector(
    (state: any) =>
      state.authReducer?.user?.id || state.authReducer?.user?._id || null,
  );
  
  const isBanned = useSelector((state: any) => state.authReducer?.user?.is_banned || false);
  const banReason = useSelector((state: any) => state.authReducer?.user?.ban_reason || '');

  const {
    comments,
    loading,
    loadingMore,
    refreshing,
    hasMore,
    total,
    error,
    submitting,
    submitComment,
    deleteComment,
    editComment,
    refresh,
    loadMore,
  } = commentsState;

  // ── Reanimated shared values ─────────────────────────────────────────────
  const sheetY = useSharedValue(SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const keyboardHeight = useSharedValue(0);

  useKeyboardHandler(
    {
      onStart: (e) => {
        'worklet';
        keyboardHeight.value = e.height;
      },
      onMove: (e) => {
        'worklet';
        keyboardHeight.value = e.height;
      },
      onEnd: (e) => {
        'worklet';
        keyboardHeight.value = e.height;
      },
    },
    []
  );

  const keyboardPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, keyboardHeight.value),
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  // ── Animation helpers ────────────────────────────────────────────────────
  const slideIn = useCallback(() => {
    sheetY.value = withSpring(0, { damping: 22, stiffness: 200, mass: 0.8 });
    backdropOpacity.value = withTiming(1, { duration: 260 });
  }, []);

  const slideOut = useCallback((done: () => void) => {
    sheetY.value = withTiming(SHEET_HEIGHT, { duration: 280 });
    backdropOpacity.value = withTiming(0, { duration: 240 }, finished => {
      if (finished) runOnJS(done)();
    });
  }, []);

  // ── Mount/unmount cycle ──────────────────────────────────────────────────
  useEffect(() => {
    if (visible) {
      // Reset animation values before mounting so the first frame is correct
      sheetY.value = SHEET_HEIGHT;
      backdropOpacity.value = 0;
      setIsRendered(true);
    }
  }, [visible]);

  // Animate in after the modal node mounts (16 ms ensures it's in the tree)
  useEffect(() => {
    if (!isRendered || !visible) return;
    const timer = setTimeout(slideIn, 16);
    return () => clearTimeout(timer);
  }, [isRendered, visible]);

  // Scroll to top whenever a new comment is prepended (optimistic or confirmed)
  useEffect(() => {
    if (comments.length > prevCommentCount.current) {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
    prevCommentCount.current = comments.length;
  }, [comments.length]);

  const handleClose = useCallback(() => {
    slideOut(() => {
      setIsRendered(false);
      onClose();
    });
  }, [slideOut, onClose]);

  // ── FlatList callbacks ───────────────────────────────────────────────────
  const handleEndReached = useCallback(() => {
    if (hasMore && !loadingMore) loadMore();
  }, [hasMore, loadingMore, loadMore]);

  const renderItem = useCallback(
    ({ item }: any) => (
      <CommentItem
        comment={item}
        isOwner={!!currentUserId && item.user_id === currentUserId}
        onDelete={deleteComment}
        onEdit={editComment}
      />
    ),
    [currentUserId, deleteComment, editComment],
  );

  const keyExtractor = useCallback((item: any) => item.id, []);

  const ListFooter = useCallback(
    () =>
      loadingMore ? (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={RED} />
        </View>
      ) : null,
    [loadingMore],
  );

  // Not yet mounted — render nothing
  if (!isRendered) return null;

  return (
    <Modal
      transparent
      visible={isRendered}
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}>

      {/* ── Backdrop ──────────────────────────────────────────────────── */}
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
      </Animated.View>

      {/* ── Sheet ─────────────────────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.sheet,
          {
            height: SHEET_HEIGHT,
            backgroundColor: colors.card,
            paddingBottom: insets.bottom,
          },
          sheetStyle,
        ]}>

        {/* Drag handle */}
        <View style={[styles.dragHandle, { backgroundColor: colors.light }]} />

        {/* ── Header ─────────────────────────────────────────────────── */}
        <View style={[styles.header, { borderBottomColor: colors.light }]}>
          <View style={styles.headerLeft}>
            <RNText style={[styles.headerTitle, { color: colors.text }]}>
              Commentaires
            </RNText>
            {total > 0 && (
              <View style={styles.countBadge}>
                <RNText style={styles.countBadgeText}>{total}</RNText>
              </View>
            )}
          </View>

          <TouchableOpacity
            id="comments-modal-close-btn"
            onPress={handleClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={[styles.closeBtn, { backgroundColor: colors.background }]}>
            <FontAwesome name="times" size={16} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Error banner */}
        {!!error && (
          <View style={styles.errorBanner}>
            <FontAwesome
              name="exclamation-circle"
              size={12}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <RNText style={styles.errorText}>{error}</RNText>
          </View>
        )}

        {/*
         * ── Keyboard-aware content area ──────────────────────────────────
         *
         * We use useKeyboardHandler from react-native-keyboard-controller to
         * manually animate the paddingBottom. This guarantees it works inside
         * the Android Modal window where adjustResize is disabled.
         */}
        <Animated.View style={[{ flex: 1 }, keyboardPaddingStyle]}>

          {/* Comment list */}
          {loading ? (
            <View style={{ flex: 1, paddingTop: 16 }}>
              {[0, 1, 2, 3].map(i => (
                <SkeletonComment key={i} colors={colors} />
              ))}
            </View>
          ) : (
            <FlatList
              ref={listRef}
              data={comments}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              onRefresh={refresh}
              refreshing={refreshing}
              onEndReached={handleEndReached}
              onEndReachedThreshold={0.4}
              ListEmptyComponent={<EmptyState colors={colors} />}
              ListFooterComponent={<ListFooter />}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
            />
          )}

          {/* CommentInput — pinned at the bottom */}
          <CommentInput
            isAuthenticated={isAuthenticated}
            isBanned={isBanned}
            banReason={banReason}
            submitting={submitting}
            onSubmit={submitComment as any}
            onGuestTap={() => setShowAuthModal(true)}
          />
        </Animated.View>
      </Animated.View>

      {/*
       * AuthGuardCommentModal must sit at the root of <Modal> so it renders
       * above the sheet's z-order.
       */}
      <AuthGuardCommentModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </Modal>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 20,
  },
  dragHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    marginTop: 10,
    marginBottom: 4,
  },
  // ── Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 18,
    letterSpacing: 0.1,
  },
  countBadge: {
    backgroundColor: '#1877F2',
    borderRadius: 12,
    minWidth: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  countBadgeText: {
    color: '#FFFFFF',
    fontFamily: 'OpenSans-Bold',
    fontSize: 12,
    letterSpacing: 0.2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  // ── List
  listContent: {
    paddingTop: 4,
    paddingBottom: 8,
    flexGrow: 1,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  // ── Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RED,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  errorText: {
    color: '#fff',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    flex: 1,
  },
});

export default CommentsModal;
