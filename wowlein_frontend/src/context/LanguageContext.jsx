import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import i18n from "../i18n/config";

const LANGUAGE_STORAGE_KEY = "wowlein_i18n_language";

const LanguageContext = createContext(null);

function getInitialLanguage() {
  if (typeof window === "undefined") {
    return i18n.resolvedLanguage || i18n.language || "en";
  }

  return (
    window.localStorage.getItem(LANGUAGE_STORAGE_KEY) ||
    i18n.resolvedLanguage ||
    i18n.language ||
    "en"
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);

  useEffect(() => {
    i18n.changeLanguage(language);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  }, [language]);

  useEffect(() => {
    function onLanguageChanged(nextLanguage) {
      setLanguageState(nextLanguage || "en");
    }

    i18n.on("languageChanged", onLanguageChanged);
    return () => {
      i18n.off("languageChanged", onLanguageChanged);
    };
  }, []);

  const setLanguage = useCallback((nextLanguage) => {
    setLanguageState(nextLanguage || "en");
  }, []);

  const t = useCallback((key, options) => i18n.t(key, options), []);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
