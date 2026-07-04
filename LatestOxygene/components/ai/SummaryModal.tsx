/**
 * SummaryModal — displays a Gemini-generated article summary.
 *
 * Features:
 *  • Scrollable content
 *  • Loading skeleton while generating
 *  • Copy-to-clipboard button
 *  • Error state with retry
 *  • Matches the app's #E63946 red accent
 */

import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '..';
import { useTheme } from '../../hooks';

interface Props {
  visible: boolean;
  onClose: () => void;
  summary: string;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  cached?: boolean;
}

const SummaryModal: React.FC<Props> = ({
  visible,
  onClose,
  summary,
  loading,
  error,
  onRetry,
  cached = false,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const handleCopy = useCallback(async () => {
    if (summary) {
      await Clipboard.setStringAsync(summary);
    }
  }, [summary]);

  // Parse bullet points
  const bullets = summary
    ? summary
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    : [];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* ── Backdrop ─── */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* ── Sheet ─── */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {/* ── Header ─── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.iconBadge, { backgroundColor: '#E63946' }]}>
              <FontAwesome name="magic" size={14} color="#FFFFFF" />
            </View>
            <Text bold size={17} color={colors.text} marginLeft={10}>
              ملخص ذكي
            </Text>
            {cached && (
              <View style={[styles.cachedBadge, { borderColor: colors.light }]}>
                <FontAwesome name="bolt" size={9} color={colors.secondary} />
                <Text size={10} color={colors.secondary} marginLeft={3}>
                  مخزّن
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[styles.closeBtn, { backgroundColor: colors.background }]}
          >
            <FontAwesome name="times" size={14} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* ── Divider ─── */}
        <View style={[styles.divider, { backgroundColor: colors.light }]} />

        {/* ── Content ─── */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#E63946" />
            <Text size={13} color={colors.secondary} style={{ marginTop: 14 }}>
              جارٍ توليد الملخص…
            </Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <FontAwesome name="exclamation-circle" size={40} color="#E63946" />
            <Text
              size={13}
              color={colors.secondary}
              style={{ marginTop: 12, textAlign: 'center', lineHeight: 20 }}
            >
              {error}
            </Text>
            {onRetry && (
              <TouchableOpacity
                onPress={onRetry}
                style={[styles.retryBtn, { backgroundColor: '#E63946' }]}
              >
                <Text bold size={13} color="#FFFFFF">
                  إعادة المحاولة
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {bullets.map((bullet, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={[styles.bulletDot, { backgroundColor: '#E63946' }]} />
                <Text
                  size={14}
                  color={colors.text}
                  style={[styles.bulletText, { writingDirection: 'rtl' }]}
                >
                  {bullet.replace(/^[•\-–]\s*/, '')}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* ── Footer — copy button ─── */}
        {!loading && !error && summary ? (
          <TouchableOpacity
            onPress={handleCopy}
            style={[styles.copyBtn, { borderColor: colors.light }]}
          >
            <FontAwesome name="copy" size={14} color={colors.secondary} />
            <Text size={13} color={colors.secondary} marginLeft={8}>
              نسخ الملخص
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cachedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
    marginBottom: 4,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  scroll: {
    maxHeight: 360,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  bulletDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginLeft: 10,
  },
  bulletText: {
    flex: 1,
    lineHeight: 24,
    textAlign: 'right',
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 14,
  },
});

export default SummaryModal;
