import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";

import LanguageSwitcher from "../components/LanguageSwitcher";
import LanguageProgressCard from "../components/LanguageProgressCard";
import useTranslate from "../hooks/useTranslate";
import useLanguageProgress from "../hooks/useLanguageProgress";
import LearnExperience from "../components/LearnExperience";
import QuestionCard from "../components/QuestionCard";
import { listPublicQuestions } from "../lib/api";
import { getLanguageNameFromParam, getLanguageSlugFromParam } from "../lib/languages";

export default function LanguageFeedPage({ defaultTab = "questions" }) {
  const { t } = useTranslation();
  const { language: uiLanguage } = useTranslate();
  const navigate = useNavigate();
  const { language } = useParams();
  const selectedLanguage = getLanguageNameFromParam(decodeURIComponent(language || ""));
  const selectedLanguageSlug = getLanguageSlugFromParam(decodeURIComponent(language || ""));
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const {
    progress,
    isLoadingProgress,
    progressError,
    completeLesson,
    addListeningSeconds,
  } = useLanguageProgress({
    language: selectedLanguageSlug,
    uiLanguage,
  });

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab, selectedLanguageSlug]);

  const isQuestionsTab = useMemo(() => activeTab === "questions", [activeTab]);

  useEffect(() => {
    if (!isQuestionsTab) {
      return;
    }

    async function loadQuestions() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await listPublicQuestions(selectedLanguage || undefined, uiLanguage);
        setQuestions(Array.isArray(data) ? data : []);
      } catch (error) {
        setErrorMessage(error.message || t("languageRequiredLoadError"));
      } finally {
        setIsLoading(false);
      }
    }

    loadQuestions();
  }, [isQuestionsTab, selectedLanguage, t, uiLanguage]);

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
              <h1 className="mt-2 text-3xl font-bold text-white">{selectedLanguage}</h1>
            </div>
            <div className="flex gap-2">
              <Link to="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
                {t("languages")}
              </Link>
              <Link to="/ask" className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-200">
                {t("askQuestion")}
              </Link>
              <LanguageSwitcher />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("questions");
                navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}`);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "questions"
                  ? "bg-emerald-300 text-slate-900"
                  : "bg-white/10 text-slate-100 hover:bg-white/20"
              }`}
            >
              {t("questions")}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("learn");
                navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/learn`);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "learn"
                  ? "bg-emerald-300 text-slate-900"
                  : "bg-white/10 text-slate-100 hover:bg-white/20"
              }`}
            >
              {t("learn")}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/videos`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20"
            >
              {t("videos")}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/vocabulary`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/20"
            >
              {t("vocabulary")}
            </button>
          </div>
        </section>

        {isQuestionsTab ? (
          <>
            {isLoading ? <p className="text-sm text-slate-300">{t("loadingQuestions")}</p> : null}

            {errorMessage ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {errorMessage}
              </div>
            ) : null}

            {!isLoading && !errorMessage && questions.length === 0 ? (
              <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 text-slate-300 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
                {t("noQuestionsYet")}
              </section>
            ) : null}

            <div className="space-y-3">
              {questions.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))}
            </div>
          </>
        ) : (
          <>
            <LanguageProgressCard
              languageName={selectedLanguage}
              progress={progress}
              isLoading={isLoadingProgress}
              errorMessage={progressError}
            />
            <LearnExperience
              language={selectedLanguage}
              onLessonCompleted={completeLesson}
              onAudioListened={addListeningSeconds}
            />
          </>
        )}
      </div>
    </main>
  );
}
