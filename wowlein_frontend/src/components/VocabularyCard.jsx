import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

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
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function VocabularyCard({ item, languageSlug, isLearned = false, onMarkLearned }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const pronunciationAudioRef = useRef(null);
  const exampleAudioRef = useRef(null);
  const badgeStyle = LEVEL_STYLE[item.level] || LEVEL_STYLE.beginner;

  function openDetail() {
    const slug = languageSlug || (item.language || "").trim().toLowerCase();
    navigate(`/languages/${encodeURIComponent(slug)}/vocabulary/${item.id}`);
  }

  function playAudio(audioRef) {
    if (!audioRef.current) {
      return;
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {
      // Ignore play failures caused by browser autoplay restrictions.
    });
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(); } }}
      className="cursor-pointer rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-slate-950/20 backdrop-blur-xl transition hover:border-emerald-300/50"
    >
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.native_word}
          className="h-40 w-full rounded-xl object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-32 w-full items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 text-sm text-slate-400">
          Illustration coming soon
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="mt-4 text-2xl font-bold text-white">{item.native_word}</h3>
          <p className="mt-1 text-base text-slate-200">{item.active_translation ?? item.translation_word}</p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyle}`}>
          {t(levelLabel(item.level))}
        </span>
      </div>

      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-emerald-200">{categoryLabel(item.category)}</p>

      {item.audio_file_url ? (
        <div className="mt-3">
          <audio ref={pronunciationAudioRef} src={item.audio_file_url} preload="none" />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); playAudio(pronunciationAudioRef); }}
            className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-200"
          >
            {t("playPronunciation")}
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-400">{t("audioComingSoon")}</p>
      )}

      {item.example_native || item.example_translation ? (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">{t("example")}</p>
          {item.example_native ? <p className="mt-1 text-sm text-slate-100">{item.example_native}</p> : null}
          {(item.active_example_translation ?? item.example_translation) ? <p className="mt-1 text-sm italic text-slate-300">{item.active_example_translation ?? item.example_translation}</p> : null}

          {item.example_audio_url ? (
            <div className="mt-3">
              <audio ref={exampleAudioRef} src={item.example_audio_url} preload="none" />
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); playAudio(exampleAudioRef); }}
                className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-white/25"
              >
                {t("playExampleAudio")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onMarkLearned) {
            onMarkLearned(item.id);
          }
        }}
        disabled={isLearned}
        className={`mt-4 w-full rounded-full px-4 py-2 text-sm font-semibold transition ${
          isLearned
            ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/30"
            : "bg-white/10 text-slate-100 hover:bg-white/20"
        }`}
      >
        {isLearned ? `✓ ${t("learned")}` : t("markAsLearned")}
      </button>
    </article>
  );
}
