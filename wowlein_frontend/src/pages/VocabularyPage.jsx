import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";

import LanguageSwitcher from "../components/LanguageSwitcher";
import LanguageProgressCard from "../components/LanguageProgressCard";
import useTranslate from "../hooks/useTranslate";
import useLanguageProgress from "../hooks/useLanguageProgress";
import VocabularyCard from "../components/VocabularyCard";
import VocabularyCategoryFilter from "../components/VocabularyCategoryFilter";
import VocabularyLevelFilter from "../components/VocabularyLevelFilter";
import VocabularySearchBar from "../components/VocabularySearchBar";
import { listVocabularyItems } from "../lib/api";
import { getLanguageNameFromParam, getLanguageSlugFromParam } from "../lib/languages";

export default function VocabularyPage() {
  const { t, i18n } = useTranslation();
  const { language: uiLanguage } = useTranslate();
  const navigate = useNavigate();
  const { language } = useParams();
  const selectedLanguage = getLanguageNameFromParam(decodeURIComponent(language || ""));
  const selectedLanguageSlug = getLanguageSlugFromParam(decodeURIComponent(language || ""));

  const [searchInput, setSearchInput] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [activeLevel, setActiveLevel] = useState("");
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [learnedIds, setLearnedIds] = useState(() => new Set());
  const {
    progress,
    isLoadingProgress,
    progressError,
    completeVocabulary,
  } = useLanguageProgress({
    language: selectedLanguageSlug,
    uiLanguage,
  });

  async function handleMarkLearned(itemId) {
    if (learnedIds.has(itemId)) return;
    setLearnedIds((prev) => new Set([...prev, itemId]));
    try {
      await completeVocabulary(itemId);
    } catch {
      setLearnedIds((prev) => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
          const data = await listVocabularyItems({
          language: selectedLanguage,
            uiLanguage: uiLanguage || i18n.resolvedLanguage || "en",
        });

        setItems(Array.isArray(data) ? data : []);
      } catch (error) {
        setErrorMessage(error.message || t("vocabularyLoadError"));
      } finally {
        setIsLoading(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [selectedLanguage, i18n.resolvedLanguage, uiLanguage]);

  const filteredItems = useMemo(() => {
    const query = searchInput.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory && item.category !== activeCategory) {
        return false;
      }

      if (activeLevel && item.level !== activeLevel) {
        return false;
      }

      if (!query) {
        return true;
      }

      const nativeWord = (item.native_word || "").toLowerCase();
      const translation = ((item.active_translation ?? item.translation_word) || "").toLowerCase();
      const category = (item.category || "").toLowerCase();
      return nativeWord.includes(query) || translation.includes(query) || category.includes(query);
    });
  }, [activeCategory, activeLevel, items, searchInput]);

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <LanguageProgressCard
          languageName={selectedLanguage}
          progress={progress}
          isLoading={isLoadingProgress}
          errorMessage={progressError}
        />

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
              <h1 className="mt-2 text-3xl font-bold text-white">{t("languageVocabulary", { language: selectedLanguage })}</h1>
            </div>
            <div className="flex gap-2">
              <Link to="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
                {t("languages")}
              </Link>
              <Link
                to="/ask"
                className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-200"
              >
                {t("askQuestion")}
              </Link>
              <LanguageSwitcher />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/20"
            >
              {t("questions")}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/learn`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/20"
            >
              {t("learn")}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/videos`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/20"
            >
              {t("videos")}
            </button>
            <button
              type="button"
              className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-900"
            >
              {t("vocabulary")}
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <VocabularySearchBar value={searchInput} onChange={setSearchInput} />
            <VocabularyCategoryFilter value={activeCategory} onChange={setActiveCategory} />
            <VocabularyLevelFilter value={activeLevel} onChange={setActiveLevel} />
          </div>
        </section>

        {isLoading ? <p className="text-sm text-slate-300">{t("loadingVocabulary")}</p> : null}

        {errorMessage ? (
          <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : null}

        {!isLoading && !errorMessage && filteredItems.length === 0 ? (
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 text-slate-300 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            {t("noVocabularyYet")}
          </section>
        ) : null}

        <div className="space-y-3">
          {filteredItems.map((item) => (
            <VocabularyCard
              key={item.id}
              item={item}
              languageSlug={selectedLanguageSlug}
              isLearned={learnedIds.has(item.id)}
              onMarkLearned={handleMarkLearned}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
