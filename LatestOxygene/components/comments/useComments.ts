/**
 * useComments.ts
 *
 * Local hook that manages the full comment lifecycle for a single article:
 *  - Paginated fetch (infinite scroll)
 *  - Submit (optimistic + rollback on failure)
 *  - Delete (optimistic + rollback)
 *  - Edit
 *  - JWT expiry → silent logout + DeviceEventEmitter toast
 *
 * No Redux — comment state is ephemeral and screen-scoped.
 */

import { useCallback, useRef, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import api from '../../redux/services/api';
import * as types from '../../redux/types/types';

export interface Comment {
  id: string;
  user_id: string;
  username: string;
  article_url: string;
  article_title: string;
  content: string;
  status: string;
  created_at: string;
  updated_at: string | null;
}

interface UseCommentsState {
  comments: Comment[];
  loading: boolean;
  submitting: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  hasMore: boolean;
  total: number;
  error: string | null;
}

export interface UseCommentsReturn extends UseCommentsState {
  fetchComments: (reset?: boolean) => Promise<void>;
  submitComment: (content: string) => Promise<boolean>;
  deleteComment: (id: string) => Promise<void>;
  editComment: (id: string, content: string) => Promise<void>;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
}

const PAGE_SIZE = 20;

export function useComments(
  articleUrl: string,
  articleTitle: string,
): UseCommentsReturn {
  const dispatch = useDispatch();
  const token: string | null = useSelector(
    (state: any) => state.authReducer?.token ?? null,
  );

  const pageRef = useRef(1);
  const isFetchingRef = useRef(false);

  const [state, setState] = useState<UseCommentsState>({
    comments: [],
    loading: false,
    submitting: false,
    loadingMore: false,
    refreshing: false,
    hasMore: true,
    total: 0,
    error: null,
  });

  // ── Internal helpers ──────────────────────────────────────────────────────

  const checkTokenExpiry = (): boolean => {
    if (!token) return false;
    try {
      const decoded: any = jwtDecode(token);
      const now = Date.now() / 1000;
      if (decoded.exp && decoded.exp < now) {
        dispatch({ type: types.LOGOUT, logout: true });
        DeviceEventEmitter.emit('show_session_expired');
        return true;
      }
    } catch {
      dispatch({ type: types.LOGOUT, logout: true });
      DeviceEventEmitter.emit('show_session_expired');
      return true;
    }
    return false;
  };

  // ── Fetch ─────────────────────────────────────────────────────────────────

  const fetchComments = useCallback(
    async (reset = false) => {
      if (isFetchingRef.current) return;
      if (!articleUrl) return;

      isFetchingRef.current = true;

      const targetPage = reset ? 1 : pageRef.current;

      setState(prev => ({
        ...prev,
        loading: reset && targetPage === 1 && prev.comments.length === 0,
        loadingMore: !reset && targetPage > 1,
        refreshing: reset && prev.comments.length > 0,
        error: null,
      }));

      try {
        const response = await api.get('/api/comments/article', {
          params: { article_url: articleUrl, page: targetPage, page_size: PAGE_SIZE }
        });

        const { comments: fetched, total, has_more } = response.data;

        setState(prev => ({
          ...prev,
          comments: reset ? fetched : [...prev.comments, ...fetched],
          total,
          hasMore: has_more,
          loading: false,
          loadingMore: false,
          refreshing: false,
        }));

        pageRef.current = targetPage + 1;
      } catch (err: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          loadingMore: false,
          refreshing: false,
          error: 'Failed to load comments.',
        }));
      } finally {
        isFetchingRef.current = false;
      }
    },
    [articleUrl],
  );

  // ── Submit ────────────────────────────────────────────────────────────────

  const submitComment = useCallback(
    async (content: string): Promise<boolean> => {
      if (!token) return false;
      if (checkTokenExpiry()) return false;
      if (state.submitting) return false;

      const trimmed = content.trim();
      if (!trimmed || trimmed.length > 1000) return false;

      // Optimistic comment (temporary id)
      const tempId = `optimistic_${Date.now()}`;
      const optimistic: Comment = {
        id: tempId,
        user_id: 'me',
        username: '', // filled by backend response
        article_url: articleUrl,
        article_title: articleTitle,
        content: trimmed,
        status: 'approved',
        created_at: new Date().toISOString(),
        updated_at: null,
      };

      setState(prev => ({
        ...prev,
        submitting: true,
        comments: [optimistic, ...prev.comments],
        total: prev.total + 1,
      }));

      try {
        const response = await api.post('/api/comments/', {
          article_url: articleUrl,
          article_title: articleTitle,
          content: trimmed,
        });

        const created: Comment = response.data;

        // Replace optimistic entry with real one
        setState(prev => ({
          ...prev,
          submitting: false,
          comments: prev.comments.map(c => (c.id === tempId ? created : c)),
        }));
        return true;
      } catch (err: any) {
        if (err?.response?.status === 403 && err?.response?.data?.detail?.toLowerCase().includes('ban')) {
          dispatch({ 
            type: 'EDITUSER', 
            updatedUser: { is_banned: true, ban_reason: err?.response?.data?.detail } 
          });
        }
        
        // Rollback
        setState(prev => ({
          ...prev,
          submitting: false,
          comments: prev.comments.filter(c => c.id !== tempId),
          total: prev.total - 1,
          error:
            err?.response?.data?.detail || 'Failed to post comment.',
        }));
        return false;
      }
    },
    [token, articleUrl, articleTitle, state.submitting, dispatch],
  );

  // ── Delete ────────────────────────────────────────────────────────────────

  const deleteComment = useCallback(
    async (id: string) => {
      if (!token) return;
      if (checkTokenExpiry()) return;

      // Optimistic removal
      const snapshot = state.comments;
      setState(prev => ({
        ...prev,
        comments: prev.comments.filter(c => c.id !== id),
        total: Math.max(0, prev.total - 1),
      }));

      try {
        await api.delete(`/api/comments/comment/${id}`);
      } catch {
        // Rollback
        setState(prev => ({ ...prev, comments: snapshot }));
      }
    },
    [token, state.comments],
  );

  // ── Edit ──────────────────────────────────────────────────────────────────

  const editComment = useCallback(
    async (id: string, content: string) => {
      if (!token) return;
      if (checkTokenExpiry()) return;

      const trimmed = content.trim();
      if (!trimmed || trimmed.length > 1000) return;

      // Optimistic update
      const snapshot = state.comments;
      setState(prev => ({
        ...prev,
        comments: prev.comments.map(c =>
          c.id === id ? { ...c, content: trimmed, updated_at: new Date().toISOString() } : c,
        ),
      }));

      try {
        const response = await api.put(`/api/comments/comment/${id}`, { content: trimmed });
        const updated: Comment = response.data;
        setState(prev => ({
          ...prev,
          comments: prev.comments.map(c => (c.id === id ? updated : c)),
        }));
      } catch {
        // Rollback
        setState(prev => ({ ...prev, comments: snapshot }));
      }
    },
    [token, state.comments],
  );

  // ── Convenience ───────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    pageRef.current = 1;
    await fetchComments(true);
  }, [fetchComments]);

  const loadMore = useCallback(async () => {
    if (!state.hasMore || state.loadingMore || state.loading) return;
    await fetchComments(false);
  }, [state.hasMore, state.loadingMore, state.loading, fetchComments]);

  return {
    ...state,
    fetchComments,
    submitComment,
    deleteComment,
    editComment,
    refresh,
    loadMore,
  };
}
