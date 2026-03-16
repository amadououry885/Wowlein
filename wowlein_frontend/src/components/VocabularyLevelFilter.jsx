import { useTranslation } from "react-i18next";

export default function VocabularyLevelFilter({ value, onChange }) {
  const { t } = useTranslation();
  const levels = [
    { value: "", label: t("allLevels") },
    { value: "beginner", label: t("beginner") },
    { value: "intermediate", label: t("intermediate") },
    { value: "advanced", label: t("advanced") },
  ];

  return (
    <label className="block max-w-xs">
      <span className="mb-2 block text-sm font-medium text-slate-200">{t("level")}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300"
      >
        {levels.map((level) => (
          <option key={level.value || "all-levels"} value={level.value} className="bg-slate-900">
            {level.label}
          </option>
        ))}
      </select>
    </label>
  );
}
