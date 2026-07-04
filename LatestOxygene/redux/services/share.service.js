/**
 * share.service.js
 * API helpers for the Article Sharing feature.
 * Uses article_url (normalized) as the primary identifier — no article_id.
 */

import api from './api';

// ---------------------------------------------------------------------------
// URL normalizer (mirrors backend logic)
// ---------------------------------------------------------------------------

const TRACKING_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'ref', 'referrer', 'fbclid', 'gclid', 'mc_cid', 'mc_eid', 'source',
  '_ga', 'igshid',
]);

export const normalizeUrl = (rawUrl) => {
  try {
    const url = new URL(rawUrl.trim());
    TRACKING_PARAMS.forEach((param) => url.searchParams.delete(param));
    return url.toString();
  } catch {
    return rawUrl.trim();
  }
};

// ---------------------------------------------------------------------------
// API calls
// ---------------------------------------------------------------------------

/**
 * Track a share action — requires auth (token sent automatically via axios interceptor).
 * @param {string} articleUrl  - Raw article URL (will be normalized server-side too)
 * @param {string} articleTitle - Article title for analytics display
 * @param {string} platform    - whatsapp | facebook | messenger | telegram | email | copy_link | other
 */
export const trackShare = async (articleUrl, articleTitle = '', platform = 'other') => {
  try {
    const result = await api.post('/api/shares/track', {
      article_url: normalizeUrl(articleUrl),
      article_title: articleTitle,
      platform,
    });
    return result.data;
  } catch (err) {
    // Fire-and-forget — do not surface tracking errors to the user
    console.warn('[ShareService] trackShare failed silently:', err?.response?.status);
    return null;
  }
};

/**
 * Fetch share statistics for an article — public, no auth required.
 * @param {string} articleUrl
 */
export const getShareStats = async (articleUrl) => {
  try {
    const result = await api.get('/api/shares/stats', {
      params: { article_url: normalizeUrl(articleUrl) },
    });
    return result.data;
  } catch (err) {
    console.warn('[ShareService] getShareStats failed:', err?.response?.status);
    return { article_url: articleUrl, total_shares: 0, shares_by_platform: {} };
  }
};

/**
 * Generate a canonical shareable link for an article — requires auth.
 * @param {string} articleUrl
 */
export const generateShareLink = async (articleUrl) => {
  try {
    const result = await api.post('/api/shares/link', null, {
      params: { article_url: normalizeUrl(articleUrl) },
    });
    return result.data;
  } catch (err) {
    console.warn('[ShareService] generateShareLink failed:', err?.response?.status);
    return { article_url: articleUrl, share_url: articleUrl };
  }
};
