import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { Platform } from 'react-native';

declare const process:
  | {
    env?: Record<string, string | undefined>;
  }
  | undefined;

const PERSIST_ROOT_KEY = 'persist:root';

const resolveApiUrl = (): string => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!configuredUrl) {
    throw new Error('EXPO_PUBLIC_API_URL is not set in your .env file');
  }
  return configuredUrl.replace(/\/+$/, '');
};

export const API_URL = resolveApiUrl();

let authToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

const parsePersistedAuthToken = (rawPersistedState: string | null): string | null => {
  if (!rawPersistedState) {
    return null;
  }

  try {
    const rootState = JSON.parse(rawPersistedState) as Record<string, string>;
    const authState = rootState.authReducer
      ? (JSON.parse(rootState.authReducer) as { token?: string | null })
      : null;

    return authState?.token || null;
  } catch {
    return null;
  }
};

export const getStoredAuthToken = async (): Promise<string | null> => {
  if (authToken) {
    return authToken;
  }

  const persistedState = await AsyncStorage.getItem(PERSIST_ROOT_KEY);
  authToken = parsePersistedAuthToken(persistedState);
  return authToken;
};

export const setAuthToken = (token: string | null): void => {
  authToken = token;
};

export const clearPersistedAuthState = async (): Promise<void> => {
  authToken = null;

  const persistedState = await AsyncStorage.getItem(PERSIST_ROOT_KEY);
  if (!persistedState) {
    return;
  }

  try {
    const rootState = JSON.parse(persistedState) as Record<string, string>;
    const authState = rootState.authReducer
      ? (JSON.parse(rootState.authReducer) as Record<string, unknown>)
      : {};

    rootState.authReducer = JSON.stringify({
      ...authState,
      logout: true,
      token: null,
      tokenType: null,
      user: {},
    });

    await AsyncStorage.setItem(PERSIST_ROOT_KEY, JSON.stringify(rootState));
  } catch {
    await AsyncStorage.removeItem(PERSIST_ROOT_KEY);
  }
};

export const setUnauthorizedHandler = (handler: (() => void) | null): (() => void) => {
  unauthorizedHandler = handler;

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await getStoredAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await clearPersistedAuthState();
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  },
);

export default api;
