import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./en.json";
import fr from "./fr.json";
import ar from "./ar.json";
import de from "./de.json";
import pt from "./pt.json";
import sw from "./sw.json";

const resources = {
  en: { translation: en },
  fr: { translation: fr },
  ar: { translation: ar },
  de: { translation: de },
  pt: { translation: pt },
  sw: { translation: sw },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: ["en", "fr", "ar", "de", "pt", "sw"],
    preload: ["en", "fr", "ar", "de", "pt", "sw"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // Prefer explicit user choice persisted in localStorage.
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "wowlein_i18n_language",
    },
    react: {
      useSuspense: false,
    },
  });

function applyDocumentLanguage(nextLanguage) {
  if (typeof document === "undefined") return;
  const isRtl = nextLanguage === "ar";
  document.documentElement.lang = nextLanguage;
  document.documentElement.dir = isRtl ? "rtl" : "ltr";
}

applyDocumentLanguage(i18n.resolvedLanguage || i18n.language || "en");
i18n.on("languageChanged", applyDocumentLanguage);

export default i18n;
