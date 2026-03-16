import { useTranslation } from "react-i18next";

export default function VocabularyCategoryFilter({ value, onChange }) {
  const { t } = useTranslation();
  const categories = [
    { value: "", label: t("all") },
    { value: "greetings", label: t("greetings") },
    { value: "daily_life", label: t("dailyLife") },
    { value: "food", label: t("food") },
    { value: "travel", label: t("travel") },
    { value: "market", label: t("market") },
    { value: "family", label: t("family") },
    { value: "numbers", label: t("numbers") },
    { value: "emotions", label: t("emotions") },
    { value: "work", label: t("work") },
  ];

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-200">{t("category")}</p>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const active = value === category.value;
          return (
            <button
              key={category.value || "all"}
              type="button"
              onClick={() => onChange(category.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                active
                  ? "bg-emerald-300 text-slate-900"
                  : "bg-white/10 text-slate-100 hover:bg-white/20"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
