// src/context/SettingsContext.jsx
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getDocData } from "../lib/data";

const SettingsContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext);

// Cache localStorage berversi + TTL (stale-while-revalidate):
// - data < FRESH_MS      : dipakai, tetap direvalidasi di latar belakang
// - FRESH_MS..MAX_AGE_MS : dipakai (stale) sambil direvalidasi
// - > MAX_AGE_MS / versi lain / rusak : diabaikan
const CACHE_VERSION = 3;
const CACHE_KEY = "km_portfolio_global_settings";
const FRESH_MS = 10 * 60 * 1000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;

const EMPTY = { landing: null, nav: null, footer: null, seo: null, visibility: null };
const KEYS = Object.keys(EMPTY);

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.v !== CACHE_VERSION || !parsed.data) return null;
    const age = Date.now() - (parsed.at || 0);
    if (age > MAX_AGE_MS) return null;
    if (!(parsed.data.seo || parsed.data.landing)) return null;
    return { data: { ...EMPTY, ...parsed.data }, fresh: age < FRESH_MS };
  } catch {
    return null; // localStorage tidak tersedia / JSON rusak
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ v: CACHE_VERSION, at: Date.now(), data }));
  } catch {
    /* quota / private mode: abaikan */
  }
}

export const SettingsProvider = ({ children }) => {
  const initial = useRef(undefined);
  if (initial.current === undefined) initial.current = readCache();

  const [data, setData] = useState(initial.current ? initial.current.data : EMPTY);
  const [loading, setLoading] = useState(!initial.current);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const base = initial.current ? initial.current.data : EMPTY;

    const timeout = setTimeout(() => {
      // jangan biarkan loader menggantung jika Firestore lambat
      if (isMounted) setLoading(false);
    }, FETCH_TIMEOUT_MS);

    const revalidate = async () => {
      try {
        const results = await Promise.allSettled(KEYS.map((k) => getDocData("settings", k)));
        if (!isMounted) return;

        const next = { ...base };
        results.forEach((res, i) => {
          if (res.status === "fulfilled" && res.value) next[KEYS[i]] = res.value;
        });

        // Hindari render ulang bila isi sama dengan yang sudah tampil
        setData((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        writeCache(next);
      } catch (err) {
        console.error("Error fetching global settings from Firestore:", err);
        if (isMounted) setError(err);
      } finally {
        clearTimeout(timeout);
        if (isMounted) setLoading(false);
      }
    };

    revalidate();

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, []);

  const value = useMemo(() => ({ ...data, loading, error }), [data, loading, error]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
