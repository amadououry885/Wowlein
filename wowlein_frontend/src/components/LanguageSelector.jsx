import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { LANGUAGE_OPTIONS } from "../lib/languages";

export default function LanguageSelector({ languages = LANGUAGE_OPTIONS }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  function handleSelect(language) {
    navigate(`/languages/${encodeURIComponent(language.slug)}`);
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("chooseLanguage")}</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">{t("learnByListeningTitle")}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        {t("learnByListeningSubtitle")}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {languages.map((language) => (
          <button
            key={language.slug}
            type="button"
            onClick={() => handleSelect(language)}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-base font-semibold text-white transition hover:border-emerald-300 hover:bg-emerald-400/10"
          >
            {language.name}
          </button>
        ))}
      </div>
    </section>
  );
}
