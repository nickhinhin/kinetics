/**
 * Firebase app and Remote Config for group buy numbers (groupBuy1, groupbuy2, groupbuy3).
 * Set VITE_FIREBASE_* in .env, or paste apiKey + appId below (from Firebase Console > Project settings > Your apps > Web app).
 */
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import {
  getRemoteConfig,
  fetchAndActivate,
  getValue,
} from 'firebase/remote-config';

// Web app config (public in client bundle; safe per Firebase docs - security is via rules, not hiding apiKey)
const INLINE_CONFIG = {
  apiKey: 'AIzaSyDTaXrntW6C6fVY9pOsGkOAyFDCiEM8khM',
  appId: '1:393430554703:web:b44ba9e80d5c6152ecb23a',
  measurementId: 'G-TTKX4L9HS9',
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? INLINE_CONFIG.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'kinetics-befdb.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'kinetics-befdb',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'kinetics-befdb.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '393430554703',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? INLINE_CONFIG.appId,
  measurementId: INLINE_CONFIG.measurementId,
};

let remoteConfig = null;

export function isFirebaseConfigured() {
  return Boolean(import.meta.env.VITE_FIREBASE_API_KEY || firebaseConfig.apiKey);
}

export function getRemoteConfigInstance() {
  if (remoteConfig) return remoteConfig;
  if (!firebaseConfig.apiKey) return null;
  const app = initializeApp(firebaseConfig);
  if (typeof window !== 'undefined') getAnalytics(app);
  remoteConfig = getRemoteConfig(app);
  remoteConfig.settings.minimumFetchIntervalMillis = 3600000; // 1 hour for production
  remoteConfig.defaultConfig = {
    groupBuy1: '5/10',
    groupbuy2: '6/50',
    groupbuy3: '8/48',
  };
  return remoteConfig;
}

/**
 * Fetch latest Remote Config and return values for group buy cards.
 * Keys: groupBuy1, groupbuy2, groupbuy3 — value format "current/max" (e.g. "5/10").
 */
export async function fetchGroupBuyConfig() {
  const rc = getRemoteConfigInstance();
  if (!rc) return {};
  await fetchAndActivate(rc);
  return {
    groupBuy1: getValue(rc, 'groupBuy1').asString(),
    groupbuy2: getValue(rc, 'groupbuy2').asString(),
    groupbuy3: getValue(rc, 'groupbuy3').asString(),
  };
}

/**
 * Parse "current/max" string to { current, max, pct }.
 */
export function parseGroupBuyValue(str) {
  const parts = String(str).trim().split('/').map((s) => parseInt(s, 10));
  const current = Number.isFinite(parts[0]) ? parts[0] : 0;
  const max = Number.isFinite(parts[1]) ? parts[1] : 10;
  const pct = max > 0 ? Math.min(100, Math.round((current / max) * 100)) : 0;
  return { current, max, pct };
}
