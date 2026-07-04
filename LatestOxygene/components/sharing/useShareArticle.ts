/**
 * useShareArticle.ts
 *
 * Custom hook that encapsulates the full auth-protected share flow:
 *  - Checks if the user is authenticated (token from Redux)
 *  - If authenticated → opens the native Share sheet + fires background tracking
 *  - If guest → shows the AuthGuardModal instead
 */

import {useCallback, useState} from 'react';
import {Platform, Share, DeviceEventEmitter} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {jwtDecode} from 'jwt-decode';
import {trackShare, normalizeUrl} from '../../redux/services/share.service';
import * as types from '../../redux/types/types';

export interface ShareArticlePayload {
  /** Raw article URL — will be normalized before sharing/tracking */
  articleUrl: string;
  /** Article title displayed in the share sheet */
  articleTitle: string;
  /** Short description (first ~120 chars) */
  articleDescription?: string;
}

export type SharePlatformHint =
  | 'whatsapp'
  | 'facebook'
  | 'messenger'
  | 'telegram'
  | 'email'
  | 'copy_link'
  | 'instagram_story'
  | 'other';

interface UseShareArticleReturn {
  /** Call this to trigger the share flow */
  handleShare: (payload: ShareArticlePayload) => Promise<void>;
  /** True while the native share dialog is preparing */
  isLoading: boolean;
  /** Controls visibility of the AuthGuardModal */
  showAuthModal: boolean;
  setShowAuthModal: (v: boolean) => void;
}

export const useShareArticle = (): UseShareArticleReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Token lives at state.authReducer.token
  const token: string | null = useSelector(
    (state: any) => state.authReducer?.token ?? null,
  );
  const dispatch = useDispatch();

  const handleShare = useCallback(
    async ({articleUrl, articleTitle, articleDescription = ''}: ShareArticlePayload) => {
      // ── Auth Guard ──────────────────────────────────────────────────────
      if (!token) {
        setShowAuthModal(true);
        return;
      }

      // Check for token expiration locally
      try {
        const decoded = jwtDecode(token);
        const now = Date.now() / 1000;
        if (decoded.exp && decoded.exp < now) {
          // Token expired -> silently logout, show toast, and block execution
          dispatch({ type: types.LOGOUT, logout: true });
          DeviceEventEmitter.emit('show_session_expired');
          return;
        }
      } catch (error) {
        // Invalid token format
        dispatch({ type: types.LOGOUT, logout: true });
        DeviceEventEmitter.emit('show_session_expired');
        return;
      }

      // ── Prepare share content ───────────────────────────────────────────
      const cleanUrl = normalizeUrl(articleUrl);
      const message =
        Platform.OS === 'android'
          ? `${articleTitle}\n\n${articleDescription}\n\n${cleanUrl}`
          : `${articleTitle}\n\n${articleDescription}`;

      try {
        setIsLoading(true);
        const result = await Share.share(
          {
            title: articleTitle,
            message,
            url: cleanUrl, // iOS only
          },
          {
            dialogTitle: articleTitle, // Android
          },
        );

        // ── Background tracking (fire-and-forget, never blocks UX) ────────
        if (result.action === Share.sharedAction) {
          // activityType is provided on iOS (e.g. "com.apple.UIKit.activity.PostToFacebook")
          const platform = resolvePlatform(result.activityType);
          trackShare(cleanUrl, articleTitle, platform).catch(() => {});
        }
      } catch (error: any) {
        // User cancelled or share sheet threw — swallow silently
        if (__DEV__) {
          console.warn('[useShareArticle] Share error:', error?.message);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [token],
  );

  return {handleShare, isLoading, showAuthModal, setShowAuthModal};
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Best-effort mapping from iOS activityType string → our platform enum.
 * On Android the activityType is undefined; the user maps it manually if needed.
 */
function resolvePlatform(activityType?: string): SharePlatformHint {
  if (!activityType) return 'other';
  const lower = activityType.toLowerCase();
  if (lower.includes('whatsapp')) return 'whatsapp';
  if (lower.includes('facebook') && lower.includes('messenger')) return 'messenger';
  if (lower.includes('facebook')) return 'facebook';
  if (lower.includes('telegram')) return 'telegram';
  if (lower.includes('mail') || lower.includes('email')) return 'email';
  if (lower.includes('copylink') || lower.includes('clipboard')) return 'copy_link';
  if (lower.includes('instagram')) return 'instagram_story';
  return 'other';
}
