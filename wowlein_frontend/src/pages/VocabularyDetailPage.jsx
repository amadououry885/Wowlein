import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";

import LanguageSwitcher from "../components/LanguageSwitcher";
import useTranslate from "../hooks/useTranslate";
import { getVocabularyItemById, listVocabularyItems } from "../lib/api";
import { getLanguageNameFromParam, getLanguageSlugFromParam } from "../lib/languages";

// ─── localStorage helpers ────────────────────────────────────────────────────

const LEARNED_KEY = "wowlein_learned_vocabulary";

function getLearnedIds() {
  try {
    return JSON.parse(window.localStorage.getItem(LEARNED_KEY) || "[]");
  } catch {
    return [];
  }
}

function persistLearned(id, learned) {
  let ids = getLearnedIds();
  if (learned) {
    if (!ids.includes(id)) ids = [...ids, id];
  } else {
    ids = ids.filter((x) => x !== id);
  }
  window.localStorage.setItem(LEARNED_KEY, JSON.stringify(ids));
}

// ─── Display helpers ─────────────────────────────────────────────────────────

function levelLabel(level) {
  if (level === "advanced") return "advanced";
  if (level === "intermediate") return "intermediate";
  return "beginner";
}

const LEVEL_STYLE = {
  beginner: "bg-emerald-300 text-slate-900",
  intermediate: "bg-amber-300 text-slate-900",
  advanced: "bg-rose-400 text-white",
};

function categoryLabel(category) {
  return (category || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg space-y-4">
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <div className="h-4 w-20 animate-pulse rounded-full bg-white/10" />
          <div className="h-8 w-32 animate-pulse rounded-full bg-white/10" />
        </div>
        <div className="space-y-5 rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-xl">
          <div className="h-52 w-full animate-pulse rounded-2xl bg-white/8" />
          <div className="mx-auto h-12 w-3/5 animate-pulse rounded-xl bg-white/8" />
          <div className="mx-auto h-5 w-1/3 animate-pulse rounded-xl bg-white/8" />
          <div className="mx-auto flex gap-2">
            <div className="h-7 w-24 animate-pulse rounded-full bg-white/8" />
            <div className="h-7 w-16 animate-pulse rounded-full bg-white/8" />
          </div>
          <div className="h-14 w-full animate-pulse rounded-2xl bg-white/8" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-white/8" />
          <div className="h-12 w-full animate-pulse rounded-full bg-white/8" />
        </div>
        <div className="flex gap-3">
          <div className="h-12 flex-1 animate-pulse rounded-full bg-white/8" />
          <div className="h-12 flex-1 animate-pulse rounded-full bg-white/8" />
        </div>
      </div>
    </main>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function VocabularyDetailPage() {
  const { t, i18n } = useTranslation();
  const { language: uiLanguage } = useTranslate();
  const navigate = useNavigate();
  const { language, id } = useParams();
  const selectedLanguageSlug = getLanguageSlugFromParam(decodeURIComponent(language || ""));
  const selectedLanguage = getLanguageNameFromParam(decodeURIComponent(language || ""));

  const [item, setItem] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLearned, setIsLearned] = useState(false);

  const pronunciationRef = useRef(null);
  const exampleAudioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setErrorMessage("");
      setItem(null);
      setSiblings([]);

      try {
        const fetchedItem = await getVocabularyItemById(id, uiLanguage || i18n.resolvedLanguage || "en");
        if (cancelled) return;

        setItem(fetchedItem);
        setIsLearned(getLearnedIds().includes(fetchedItem.id));

        // Fetch siblings for prev/next and progress counter (same language + category).
        const fetchedSiblings = await listVocabularyItems({
          language: fetchedItem.language,
          category: fetchedItem.category,
          uiLanguage: uiLanguage || i18n.resolvedLanguage || "en",
        });
        if (cancelled) return;
        setSiblings(Array.isArray(fetchedSiblings) ? fetchedSiblings : []);
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(err.message || t("vocabularyItemLoadError"));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, i18n.resolvedLanguage, t, uiLanguage]);

  // ── Derived navigation state ─────────────────────────────────────────────

  const currentIndex = item ? siblings.findIndex((s) => s.id === item.id) : -1;
  const total = siblings.length;
  const prevItem = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextItem = currentIndex >= 0 && currentIndex < total - 1 ? siblings[currentIndex + 1] : null;

  function navigateTo(targetId) {
    navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/vocabulary/${targetId}`);
  }

  // ── Audio helpers ────────────────────────────────────────────────────────

  function play(ref) {
    if (!ref.current) return;
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {
      // Browser may block autoplay; user tap is enough.
    });
  }

  // ── Learned toggle ───────────────────────────────────────────────────────

  function toggleLearned() {
    if (!item) return;
    const next = !isLearned;
    persistLearned(item.id, next);
    setIsLearned(next);
  }

  // ── Render states ────────────────────────────────────────────────────────

  if (isLoading) return <Skeleton />;

  const backHref = `/languages/${encodeURIComponent(selectedLanguageSlug)}/vocabulary`;

  if (errorMessage) {
    return (
      <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg space-y-4">
          <Link
            to={backHref}
            className="inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/20"
          >
            ← {t("vocabularyBack")}
          </Link>
          <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-4 text-sm text-rose-100">
            {errorMessage}
          </div>
        </div>
      </main>
    );
  }

  if (!item) return null;

  const badgeStyle = LEVEL_STYLE[item.level] || LEVEL_STYLE.beginner;
  const progressLabel =
    total > 0 && currentIndex >= 0
      ? t("wordProgress", { current: currentIndex + 1, total, category: categoryLabel(item.category) })
      : null;

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg space-y-4">

        {/* ── Top nav bar ── */}
        <nav className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <Link to="/" className="text-xs font-medium text-slate-300 hover:text-white">
            {t("languages")}
          </Link>
          <Link
            to={backHref}
            className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-white/20"
          >
            ← {t("languageVocabulary", { language: selectedLanguage })}
          </Link>
          <LanguageSwitcher />
        </nav>

        {/* ── Progress indicator ── */}
        {progressLabel ? (
          <p className="text-center text-xs uppercase tracking-[0.28em] text-slate-400">
            {progressLabel}
          </p>
        ) : null}

        {/* ── Main learning card ── */}
        <article className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">

          {/* Illustration */}
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.native_word}
              className="mx-auto h-52 w-full rounded-2xl object-contain"
            />
          ) : (
            <div className="flex h-44 w-full items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 text-5xl">
              📖
            </div>
          )}

          {/* Native word + translation */}
          <div className="mt-6 text-center">
            <h1 className="text-5xl font-extrabold tracking-tight text-white">{item.native_word}</h1>
            <p className="mt-3 text-xl text-slate-300">{item.active_translation ?? item.translation_word}</p>
          </div>

          {/* Category + level badges */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-300">
              {categoryLabel(item.category)}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyle}`}>
              {t(levelLabel(item.level))}
            </span>
            {isLearned && (
              <span className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                ✓ {t("learned")}
              </span>
            )}
          </div>

          {/* Pronunciation */}
          <div className="mt-6">
            {item.audio_file_url ? (
              <>
                <audio ref={pronunciationRef} src={item.audio_file_url} preload="auto" />
                <button
                  type="button"
                  onClick={() => play(pronunciationRef)}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-300 py-4 text-base font-bold text-slate-900 shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-200 active:scale-95"
                >
                  <span className="text-xl">▶</span>
                  {t("playPronunciation")}
                </button>
              </>
            ) : (
              <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 py-4 text-sm text-slate-400">
                <span>🔇</span> {t("audioComingSoon")}
              </div>
            )}
          </div>

          {/* Example usage */}
          {item.example_native || (item.active_example_translation ?? item.example_translation) ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{t("example")}</p>
              {item.example_native ? (
                <p className="mt-2 text-base font-medium text-slate-100">{item.example_native}</p>
              ) : null}
              {(item.active_example_translation ?? item.example_translation) ? (
                <p className="mt-1 text-sm italic text-slate-300">{item.active_example_translation ?? item.example_translation}</p>
              ) : null}

              {item.example_audio_url ? (
                <>
                  <audio ref={exampleAudioRef} src={item.example_audio_url} preload="auto" />
                  <button
                    type="button"
                    onClick={() => play(exampleAudioRef)}
                    className="mt-3 flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-white/25"
                  >
                    <span>▶</span> {t("playExampleAudio")}
                  </button>
                </>
              ) : null}
            </div>
          ) : null}

          {/* Mark as learned */}
          <button
            type="button"
            onClick={toggleLearned}
            className={`mt-5 w-full rounded-full py-3 text-sm font-semibold transition ${
              isLearned
                ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-300/40 hover:bg-emerald-400/30"
                : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            {isLearned ? `✓ ${t("learnedUndo")}` : t("markAsLearned")}
          </button>
        </article>

        {/* ── Prev / Next navigation ── */}
        <div className="flex gap-3">
          <button
            type="button"
            disabled={!prevItem}
            onClick={() => prevItem && navigateTo(prevItem.id)}
            aria-label="Previous word"
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/10 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← {t("previous")}
          </button>
          <button
            type="button"
            disabled={!nextItem}
            onClick={() => nextItem && navigateTo(nextItem.id)}
            aria-label="Next word"
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-300 py-3 text-sm font-bold text-slate-900 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("next")} →
          </button>
        </div>

      </div>
    </main>
  );
}
