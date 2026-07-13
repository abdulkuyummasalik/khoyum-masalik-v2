// src/context/SettingsContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

const CACHE_KEY = "km_portfolio_global_settings_v2";
const CACHE_TIMESTAMP_KEY = "km_portfolio_global_settings_time_v2";

export const SettingsProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    // 1. Inisialisasi sinkron dari cache untuk LCP 0 milidetik pada kunjungan ulang
    try {
      const cachedData = localStorage.getItem(CACHE_KEY);
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        if (parsed && (parsed.seo || parsed.landing)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Gagal membaca cache sinkron:", e);
    }
    return {
      landing: null,
      nav: null,
      footer: null,
      seo: null,
      visibility: null,
    };
  });

  const [loading, setLoading] = useState(() => {
    try {
      return !localStorage.getItem(CACHE_KEY);
    } catch {
      return true;
    }
  });

  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    // 2. Fetch latar belakang ke Firestore menggunakan Promise.allSettled agar tahan terhadap kegagalan parsial
    const fetchSettingsFromFirestore = async () => {
      try {
        const results = await Promise.allSettled([
          getDoc(doc(db, "settings", "landing")),
          getDoc(doc(db, "settings", "nav")),
          getDoc(doc(db, "settings", "footer")),
          getDoc(doc(db, "settings", "seo")),
          getDoc(doc(db, "settings", "visibility")),
        ]);

        if (!isMounted) return;

        const [landingRes, navRes, footerRes, seoRes, visibilityRes] = results;

        const newData = {
          landing: landingRes.status === "fulfilled" && landingRes.value.exists() ? landingRes.value.data() : data.landing,
          nav: navRes.status === "fulfilled" && navRes.value.exists() ? navRes.value.data() : data.nav,
          footer: footerRes.status === "fulfilled" && footerRes.value.exists() ? footerRes.value.data() : data.footer,
          seo: seoRes.status === "fulfilled" && seoRes.value.exists() ? seoRes.value.data() : data.seo,
          visibility: visibilityRes.status === "fulfilled" && visibilityRes.value.exists() ? visibilityRes.value.data() : data.visibility,
        };

        setData(newData);
        setLoading(false);

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
          localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
        } catch (storageErr) {
          console.warn("Gagal menyimpan cache localStorage:", storageErr);
        }
      } catch (err) {
        console.error("Error fetching global settings from Firestore:", err);
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      }
    };

    fetchSettingsFromFirestore();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <SettingsContext.Provider value={{ ...data, loading, error }}>
      {children}
    </SettingsContext.Provider>
  );
};
