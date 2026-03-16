import { useCallback, useEffect, useState } from "react";

import {
  getLanguageProgress,
  markLessonCompleted,
  markVocabularyLearned,
  trackAudioListening,
} from "../lib/api";

export default function useLanguageProgress({ language, uiLanguage }) {
  const [progress, setProgress] = useState(null);
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState("");

  const refreshProgress = useCallback(async () => {
    if (!language) return;
    setIsLoadingProgress(true);
    setProgressError("");
    try {
      const data = await getLanguageProgress(language, uiLanguage);
      setProgress(data);
    } catch (error) {
      setProgressError(error.message || "Unable to load progress.");
    } finally {
      setIsLoadingProgress(false);
    }
  }, [language, uiLanguage]);

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress]);

  const completeLesson = useCallback(
    async (lessonId) => {
      if (!language) return progress;
      const optimistic = progress
        ? { ...progress, lessons_completed_count: progress.lessons_completed_count + 1 }
        : progress;
      if (optimistic) {
        setProgress(optimistic);
      }
      try {
        const next = await markLessonCompleted({ language, lessonId, completed: true });
        setProgress(next);
        return next;
      } catch (error) {
        await refreshProgress();
        throw error;
      }
    },
    [language, progress, refreshProgress],
  );

  const completeVocabulary = useCallback(
    async (vocabularyItemId) => {
      if (!language) return progress;
      const optimistic = progress
        ? { ...progress, vocabulary_learned_count: progress.vocabulary_learned_count + 1 }
        : progress;
      if (optimistic) {
        setProgress(optimistic);
      }
      try {
        const next = await markVocabularyLearned({ vocabularyItemId, language, isLearned: true });
        setProgress(next);
        return next;
      } catch (error) {
        await refreshProgress();
        throw error;
      }
    },
    [language, progress, refreshProgress],
  );

  const addListeningSeconds = useCallback(
    async (seconds) => {
      if (!language) return progress;
      try {
        const next = await trackAudioListening({ language, listenedSeconds: seconds });
        setProgress(next);
        return next;
      } catch {
        return progress;
      }
    },
    [language, progress],
  );

  return {
    progress,
    isLoadingProgress,
    progressError,
    refreshProgress,
    completeLesson,
    completeVocabulary,
    addListeningSeconds,
  };
}
