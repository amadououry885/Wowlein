import { useMemo } from "react";
import { useTranslation } from "react-i18next";

function safePercent(progress) {
  if (!progress) return 0;
  if (typeof progress.completion_percent === "number") return Math.max(0, Math.min(100, progress.completion_percent));
  const total = progress.total_lessons || 0;
  if (total === 0) return 0;
  return Math.max(0, Math.min(100, Math.round((progress.lessons_completed_count / total) * 100)));
}

export default function LanguageProgressCard({ languageName, progress, isLoading, errorMessage }) {
  const { t } = useTranslation();
  const percent = useMemo(() => safePercent(progress), [progress]);

  return (
    <section className="rounded-[2rem] border border-emerald-300/20 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("yourJourney", { language: languageName })}</p>
          <h2 className="mt-2 text-2xl font-bold text-white">{t("progress")}: {percent}%</h2>
        </div>
        <span className="rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
          🔥 {progress?.current_streak_days || 0} {t("streakDays")}
        </span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-emerald-300 transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>

      {isLoading ? <p className="mt-3 text-sm text-slate-300">{t("loadingProgress")}</p> : null}
      {errorMessage ? <p className="mt-3 text-sm text-rose-200">{errorMessage}</p> : null}

      <div className="mt-4 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
        <p>{t("vocabularyLearned")}: <span className="font-semibold text-white">{progress?.vocabulary_learned_count || 0}</span></p>
        <p>{t("lessonsCompleted")}: <span className="font-semibold text-white">{progress?.lessons_completed_count || 0}</span></p>
        <p>{t("listeningTime")}: <span className="font-semibold text-white">{Math.round(progress?.listening_minutes || 0)} min</span></p>
        <p>{t("communityHelp")}: <span className="font-semibold text-white">{progress?.answers_contributed_count || 0}</span></p>
      </div>
    </section>
  );
}
