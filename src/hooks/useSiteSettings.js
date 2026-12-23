'use client';

import { useSyncExternalStore } from 'react';
import { apiService } from '@/api/services/app/apiService';
import { ENDPOINTS } from '@/api/config';

/**
 * Shared public site settings (company name, logo, ACNC logo, social links...).
 *
 * - One request per page load, shared by every component that uses the hook.
 * - The last settings received are kept in localStorage, so repeat visits show
 *   the real logo straight away instead of a default one. They are refreshed
 *   from the API on every page load.
 * - status: 'loading' (nothing known yet), 'cached' (last known values shown
 *   while refreshing, or the refresh failed), 'ready' (fresh from the API),
 *   'error' (request failed and nothing cached).
 */

const CACHE_KEY = 'site-settings-cache-v1';
const SERVER_STATE = Object.freeze({ settings: [], status: 'loading' });

let state = SERVER_STATE;
let started = false;
const listeners = new Set();

const setState = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const readCache = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCache = (settings) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
  } catch {
    // Storage full or blocked: the settings still work, just without the cache
  }
};

const load = async () => {
  try {
    const response = await apiService.get(ENDPOINTS.COMMON.SETTINGS);
    if (response?.status !== 'success' || !Array.isArray(response.data)) {
      throw new Error(response?.message || 'Unexpected settings response');
    }
    writeCache(response.data);
    setState({ settings: response.data, status: 'ready' });
  } catch (error) {
    console.error('Error fetching site settings:', error);
    setState({
      settings: state.settings,
      status: state.settings.length ? 'cached' : 'error',
    });
  }
};

const start = () => {
  if (started || typeof window === 'undefined') return;
  started = true;
  const cached = readCache();
  if (cached) setState({ settings: cached, status: 'cached' });
  load();
};

const subscribe = (listener) => {
  listeners.add(listener);
  start();
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;
const getServerSnapshot = () => SERVER_STATE;

export function useSiteSettings() {
  const { settings, status } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const getSetting = (key) => settings.find((item) => item?.key === key)?.value || null;

  return {
    settings,
    status,
    // True once real values (cached or fresh) are known, or loading has failed
    isLoaded: status !== 'loading',
    getSetting,
  };
}
