import { useTranslation } from "react-i18next";

export default function VocabularySearchBar({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{t("searchVocabulary")}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("searchVocabularyPlaceholder")}
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300"
      />
    </label>
  );
}
