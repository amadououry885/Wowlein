import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { getLearnModulesForLanguage } from "../lib/learnPath";

const RATES = [1, 0.8, 0.65];

function storageKey(language) {
  return `wowlein.learn.progress.${language}`;
}

function DialoguePlayer({ module, onAudioListened }) {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [showPhonetic, setShowPhonetic] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const cancelledRef = useRef(false);

  function stopPlayback() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }

  async function playDialogue() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setVoiceError(t("audioComingSoon"));
      return;
    }

    setVoiceError("");
    cancelledRef.current = false;
    setIsPlaying(true);

    const synth = window.speechSynthesis;
    synth.cancel();
    let listenedSeconds = 0;

    async function speakLine(line) {
      return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(line);
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.onend = resolve;
        utterance.onerror = resolve;
        synth.speak(utterance);
      });
    }

    do {
      for (const line of module.dialogue) {
        if (cancelledRef.current) {
          setIsPlaying(false);
          return;
        }
        const estimatedSeconds = Math.max(2, Math.round(String(line).split(/\s+/).length / 2));
        await speakLine(line);
        listenedSeconds += estimatedSeconds;
      }
    } while (loopEnabled && !cancelledRef.current);

    if (!cancelledRef.current && onAudioListened && listenedSeconds > 0) {
      onAudioListened(listenedSeconds);
    }

    setIsPlaying(false);
  }

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{t("nativeDialogueLesson")}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">{module.duration}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={isPlaying ? stopPlayback : playDialogue}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${
              isPlaying
                ? "bg-rose-500 text-white hover:bg-rose-400"
                : "bg-emerald-300 text-slate-900 hover:bg-emerald-200"
            }`}
          >
            {isPlaying ? t("stop") : t("play")}
          </button>

          <button
            type="button"
            onClick={() => setLoopEnabled((current) => !current)}
            className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${
              loopEnabled ? "bg-amber-300 text-slate-900" : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            {t("loop")}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{t("speed")}</p>
        {RATES.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setRate(option)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              rate === option ? "bg-emerald-300 text-slate-900" : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            {option}x
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowPhonetic((current) => !current)}
          className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 hover:bg-white/20"
        >
          {showPhonetic ? t("hidePhonetic") : t("showPhonetic")}
        </button>
      </div>

      <p className="mt-3 text-sm text-slate-300">{t("situation")}: {module.situation}</p>
      {showPhonetic ? <p className="mt-2 text-sm text-emerald-200">{module.phonetic}</p> : null}

      {voiceError ? (
        <p className="mt-3 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-100">{voiceError}</p>
      ) : null}
    </div>
  );
}

function QuizBlock({ language, moduleId, quizItems, onScoreChange }) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const score = useMemo(() => {
    return quizItems.reduce((acc, item) => {
      if (answers[item.id] === item.answerIndex) {
        return acc + 1;
      }
      return acc;
    }, 0);
  }, [answers, quizItems]);

  const isCompleted = showResults && score === quizItems.length;

  useEffect(() => {
    onScoreChange(moduleId, isCompleted);
  }, [isCompleted, moduleId, onScoreChange]);

  function playPromptAudio(text) {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    synth.speak(utterance);
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-sm font-semibold text-white">{t("interactiveListeningQuiz")}</p>
      <div className="mt-3 space-y-4">
        {quizItems.map((item) => (
          <div key={item.id} className="rounded-xl border border-white/10 bg-slate-950/30 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">{item.type}</p>
              <button
                type="button"
                onClick={() => playPromptAudio(item.promptAudio)}
                className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 hover:bg-white/20"
              >
                {t("playAudio")}
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-200">{item.promptText}</p>

            <div className="mt-3 space-y-2">
              {item.options.map((option, index) => (
                <label key={option} className="flex cursor-pointer items-start gap-2 text-sm text-slate-200">
                  <input
                    type="radio"
                    name={`${language}-${moduleId}-${item.id}`}
                    checked={answers[item.id] === index}
                    onChange={() => setAnswers((current) => ({ ...current, [item.id]: index }))}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowResults(true)}
          className="rounded-full bg-amber-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 hover:bg-amber-200"
        >
          {t("checkAnswers")}
        </button>
        {showResults ? (
          <p className="text-sm text-emerald-200">
            {t("score", { score, total: quizItems.length })}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default function LearnExperience({ language, onLessonCompleted, onAudioListened }) {
  const { t } = useTranslation();
  const modules = getLearnModulesForLanguage(language);
  const [completedByModule, setCompletedByModule] = useState({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(language));
      if (!raw) {
        setCompletedByModule({});
        return;
      }
      setCompletedByModule(JSON.parse(raw));
    } catch {
      setCompletedByModule({});
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey(language), JSON.stringify(completedByModule));
    } catch {
      // Ignore storage errors and continue UX flow.
    }
  }, [completedByModule, language]);

  const completedCount = modules.filter((module) => completedByModule[module.id]).length;
  const progress = modules.length === 0 ? 0 : Math.round((completedCount / modules.length) * 100);

  function handleScoreChange(moduleId, completed) {
    setCompletedByModule((current) => {
      if (current[moduleId] === completed) {
        return current;
      }
      return { ...current, [moduleId]: completed };
    });
  }

  if (modules.length === 0) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 text-slate-300 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
        {t("learnModulesPreparing")}
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("learnPath")}</p>
        <h2 className="mt-2 text-2xl font-bold text-white">{t("microLearningJourney", { language })}</h2>
        <p className="mt-2 text-sm text-slate-300">
          {t("learnPathSubtitle")}
        </p>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between text-sm text-slate-200">
            <span>{t("progress")}</span>
            <span>{t("modulesCount", { completed: completedCount, total: modules.length })}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-emerald-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      {modules.map((module, index) => (
        <section
          key={module.id}
          className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">{t("module", { index: index + 1 })}</p>
              <h3 className="mt-1 text-xl font-semibold text-white">{module.title}</h3>
            </div>
            <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-100">
              {module.duration}
            </p>
          </div>

          <p className="mt-3 text-sm text-slate-200">{module.meaning}</p>
          <p className="mt-2 text-sm text-slate-300">{t("culturalNote")}: {module.culture}</p>

          <div className="mt-4 space-y-4">
            <DialoguePlayer module={module} onAudioListened={onAudioListened} />
            <QuizBlock
              language={language}
              moduleId={module.id}
              quizItems={module.quiz}
              onScoreChange={handleScoreChange}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (onLessonCompleted) {
                onLessonCompleted(module.id);
              }
              setCompletedByModule((current) => ({ ...current, [module.id]: true }));
            }}
            disabled={Boolean(completedByModule[module.id])}
            className="mt-4 w-full rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {completedByModule[module.id] ? `✓ ${t("lessonsCompleted")}` : t("markLessonCompleted")}
          </button>

          <div className="mt-4 rounded-2xl border border-dashed border-white/20 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">{t("pronunciationPracticeSoon")}</p>
            <p className="mt-1 text-sm text-slate-300">
              {t("pronunciationPracticeSoonSubtitle")}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}
