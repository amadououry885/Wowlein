import useTranslate from "../hooks/useTranslate";

const LANGUAGE_OPTIONS = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "ar", label: "AR" },
  { code: "de", label: "DE" },
  { code: "pt", label: "PT" },
  { code: "sw", label: "SW" },
];

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useTranslate();

  function handleChange(event) {
    const nextLang = event.target.value;
    setLanguage(nextLang);
  }

  return (
    <label className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100">
      <span className="uppercase tracking-[0.15em] text-slate-300">{t("interfaceLanguage")}</span>
      <select
        value={language || "en"}
        onChange={handleChange}
        aria-label={t("changeLanguage")}
        className="rounded-full bg-slate-900 px-2 py-1 text-xs text-white outline-none"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
