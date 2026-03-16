import { useLanguage } from "../context/LanguageContext";

export default function useTranslate() {
  return useLanguage();
}
