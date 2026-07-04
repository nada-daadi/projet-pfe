/**
 * AI Service — frontend layer for the Oxygène FM AI module.
 *
 * Wraps the three backend endpoints:
 *   POST /api/ai/summarize
 *   POST /api/ai/translate
 *   POST /api/ai/read
 *
 * Uses the shared axios instance from redux/services/api.ts so that
 * the base URL comes from EXPO_PUBLIC_API_URL automatically.
 * Timeout is raised to 60 s for AI operations (Gemini can be slow).
 */

import api from '../redux/services/api';

// ── Types ────────────────────────────────────────────────────────────────────

export type SupportedLanguage = 'ar' | 'fr' | 'en';

export interface SummarizeRequest {
  articleUrl: string;
  title: string;
  description: string;
}

export interface SummarizeResult {
  summary: string;
  cached: boolean;
  generatedAt: string;
}

export interface TranslateRequest {
  articleUrl: string;
  title: string;
  description: string;
  targetLanguage: SupportedLanguage;
}

export interface TranslateResult {
  translatedText: string;
  language: SupportedLanguage;
  cached: boolean;
}

export interface ReadRequest {
  articleUrl: string;
  title: string;
  description: string;
  language?: SupportedLanguage;
}

export interface ReadResult {
  audioUrl: string;
  duration: number | null;
  cached: boolean;
}

// ── AI timeout (60 s — Gemini / TTS can be slow on first call) ───────────────

const AI_TIMEOUT = 60_000;

// ── Service ──────────────────────────────────────────────────────────────────

export const aiService = {
  /**
   * Request a bullet-point Arabic summary from Gemini.
   * Returns from cache on subsequent calls (no Gemini cost).
   */
  summarize: async (payload: SummarizeRequest): Promise<SummarizeResult> => {
    const response = await api.post<SummarizeResult>('/api/ai/summarize', payload, {
      timeout: AI_TIMEOUT,
    });
    return response.data;
  },

  /**
   * Translate the article to the requested language.
   * Cache is keyed by (articleUrl, targetLanguage).
   */
  translate: async (payload: TranslateRequest): Promise<TranslateResult> => {
    const response = await api.post<TranslateResult>('/api/ai/translate', payload, {
      timeout: AI_TIMEOUT,
    });
    return response.data;
  },

  /**
   * Generate (or retrieve cached) Edge-TTS audio for the article.
   * Returns a Cloudinary MP3 URL ready to be played by expo-av.
   */
  readArticle: async (payload: ReadRequest): Promise<ReadResult> => {
    const response = await api.post<ReadResult>('/api/ai/read', payload, {
      timeout: AI_TIMEOUT,
    });
    return response.data;
  },
};
