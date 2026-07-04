/**
 * ShareButton.tsx
 *
 * Reusable share button for Oxygène FM articles.
 * Handles the full auth-protected share flow internally via useShareArticle.
 *
 * Usage:
 *   <ShareButton
 *     articleUrl={item.postLink}
 *     articleTitle={item.title}
 *     articleDescription={item.description}
 *     size={20}
 *     showLabel
 *   />
 */

import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import Text from '../Text';
import AuthGuardModal from './AuthGuardModal';
import {useShareArticle} from './useShareArticle';

// ─── Brand colours ────────────────────────────────────────────────────────────
const RED = '#E63946';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ShareButtonProps {
  /** Raw article URL — will be normalized before sharing */
  articleUrl: string;
  articleTitle: string;
  articleDescription?: string;
  /** Icon size (default 18) */
  size?: number;
  /** Icon / label colour (default brand red) */
  color?: string;
  /** Show a text label beside the icon */
  showLabel?: boolean;
  /** Additional container style */
  style?: ViewStyle;
  /** Compact pill style (border + padding) for use inside cards */
  pill?: boolean;
  /** Custom icon name from FontAwesome */
  customIconName?: any;
}

// ─── Component ────────────────────────────────────────────────────────────────

const ShareButton: React.FC<ShareButtonProps> = ({
  articleUrl,
  articleTitle,
  articleDescription = '',
  size = 18,
  color = RED,
  showLabel = false,
  style,
  pill = false,
  customIconName,
}) => {
  const {handleShare, isLoading, showAuthModal, setShowAuthModal} = useShareArticle();

  const onPress = () =>
    handleShare({
      articleUrl,
      articleTitle,
      articleDescription,
    });

  return (
    <>
      <TouchableOpacity
        id="share-article-btn"
        activeOpacity={0.75}
        onPress={onPress}
        disabled={isLoading}
        style={[pill ? styles.pill : styles.plain, style]}>
        {isLoading ? (
          <ActivityIndicator size="small" color={color} />
        ) : (
          <View style={styles.row}>
            <FontAwesome name={customIconName || "share-alt"} size={size} color={color} />
            {showLabel && (
              <Text style={[styles.label, {color, fontSize: size * 0.72}]}>
                Partager
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>

      {/* Auth guard modal — rendered inside button so it's self-contained */}
      <AuthGuardModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  plain: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RED,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontWeight: '600',
    marginLeft: 5,
  },
});

export default ShareButton;
