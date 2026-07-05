import { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  const [data, setData] = useState({
    landing: null,
    nav: null,
    footer: null,
    seo: null,
    visibility: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchSettings = async () => {
      try {
        const [landingSnap, navSnap, footerSnap, seoSnap, visibilitySnap] = await Promise.all([
          getDoc(doc(db, "settings", "landing")),
          getDoc(doc(db, "settings", "nav")),
          getDoc(doc(db, "settings", "footer")),
          getDoc(doc(db, "settings", "seo")),
          getDoc(doc(db, "settings", "visibility")),
        ]);

        if (isMounted) {
          setData({
            landing: landingSnap.exists() ? landingSnap.data() : null,
            nav: navSnap.exists() ? navSnap.data() : null,
            footer: footerSnap.exists() ? footerSnap.data() : null,
            seo: seoSnap.exists() ? seoSnap.data() : null,
            visibility: visibilitySnap.exists() ? visibilitySnap.data() : null,
          });
          setLoading(false);
        }
      } catch (err) {
        console.error("Error fetching global settings:", err);
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      }
    };

    fetchSettings();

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
