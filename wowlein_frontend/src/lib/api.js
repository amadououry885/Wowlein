const API_BASE_URL = "http://127.0.0.1:8000";

async function parseResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.detail || fallbackMessage;
    throw new Error(detail);
  }
  return data;
}

export function getStoredAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }
  return (
    window.localStorage.getItem("wowlein.accessToken") ||
    window.localStorage.getItem("accessToken") ||
    window.localStorage.getItem("access") ||
    null
  );
}

function createAuthHeaders(authToken) {
  const token = authToken || getStoredAccessToken();
  if (!token) {
    return {};
  }
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function createQuestion({
  sourceLanguage,
  targetLanguage,
  textContent,
  audioFile,
  authToken,
}) {
  const formData = new FormData();

  formData.append("source_language", sourceLanguage);
  formData.append("target_language", targetLanguage);

  if (textContent.trim()) {
    formData.append("text_content", textContent.trim());
  }

  if (audioFile) {
    formData.append("audio_file", audioFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/posts/questions/create/`, {
    method: "POST",
    headers: createAuthHeaders(authToken),
    body: formData,
  });

  return parseResponse(response, "Unable to submit question.");
}

export async function listPublicQuestions(targetLanguage, uiLang) {
  const queryParams = new URLSearchParams();
  if (targetLanguage) {
    queryParams.set("target_language", targetLanguage);
  }
  if (uiLang) {
    queryParams.set("ui_lang", uiLang);
  }
  const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
  const response = await fetch(`${API_BASE_URL}/api/posts/questions/${query}`);
  return parseResponse(response, "Unable to load questions.");
}

export async function getQuestionById(questionId, uiLang) {
  const query = uiLang ? `?ui_lang=${encodeURIComponent(uiLang)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/posts/questions/${questionId}/${query}`);
  return parseResponse(response, "Unable to load question.");
}

export async function listQuestionAnswers(questionId, uiLang) {
  const query = uiLang ? `?ui_lang=${encodeURIComponent(uiLang)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/posts/questions/${questionId}/answers/${query}`);
  return parseResponse(response, "Unable to load answers.");
}

export async function createAnswer({ questionId, audioFile, textExplanation, authToken }) {
  const formData = new FormData();
  if (audioFile) {
    formData.append("audio_file", audioFile);
  }
  if ((textExplanation || "").trim()) {
    formData.append("text_explanation", textExplanation.trim());
  }

  const response = await fetch(`${API_BASE_URL}/api/posts/questions/${questionId}/answer/`, {
    method: "POST",
    headers: createAuthHeaders(authToken),
    body: formData,
  });

  return parseResponse(response, "Unable to submit answer.");
}

export async function voteAnswer(answerId) {
  const response = await fetch(`${API_BASE_URL}/api/posts/answers/${answerId}/vote/`, {
    method: "POST",
  });
  return parseResponse(response, "Unable to vote for answer.");
}

export async function markBestAnswer(answerId) {
  const response = await fetch(`${API_BASE_URL}/api/posts/answers/${answerId}/mark-best/`, {
    method: "PATCH",
  });
  return parseResponse(response, "Unable to mark best answer.");
}

export async function listLanguages() {
  const response = await fetch(`${API_BASE_URL}/api/languages/`);
  return parseResponse(response, "Unable to load languages.");
}

export async function listLanguageVideos(languageSlug, uiLang) {
  const queryParams = new URLSearchParams();
  if (languageSlug) {
    queryParams.set("language", languageSlug);
  }
  if (uiLang) {
    queryParams.set("ui_lang", uiLang);
  }
  const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
  const response = await fetch(`${API_BASE_URL}/api/videos/${query}`);
  return parseResponse(response, "Unable to load videos.");
}

export async function getLanguageVideoById(videoId, uiLang) {
  const query = uiLang ? `?ui_lang=${encodeURIComponent(uiLang)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/videos/${videoId}/${query}`);
  return parseResponse(response, "Unable to load video.");
}

export async function createLanguageVideo({ language, title, description, level, topic, videoFile, authToken }) {
  const formData = new FormData();
  formData.append("language", language);
  formData.append("title", title);
  formData.append("level", level);
  formData.append("topic", topic);

  if ((description || "").trim()) {
    formData.append("description", description.trim());
  }

  if (videoFile) {
    formData.append("video_file", videoFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/videos/upload/`, {
    method: "POST",
    headers: createAuthHeaders(authToken),
    body: formData,
  });

  return parseResponse(response, "Unable to upload video.");
}

export async function getCurrentUserProfile(authToken) {
  const response = await fetch(`${API_BASE_URL}/api/accounts/profile/`, {
    headers: createAuthHeaders(authToken),
  });
  return parseResponse(response, "Unable to load user profile.");
}

export async function listVocabularyItems({ language, category, level, search, uiLanguage } = {}) {
  const queryParams = new URLSearchParams();

  if (language) {
    queryParams.set("language", language);
  }
  if (category) {
    queryParams.set("category", category);
  }
  if (level) {
    queryParams.set("level", level);
  }
  if (search) {
    queryParams.set("search", search);
  }
  if (uiLanguage) {
    queryParams.set("ui_lang", uiLanguage);
  }

  const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
  const response = await fetch(`${API_BASE_URL}/api/vocabulary/${query}`);
  return parseResponse(response, "Unable to load vocabulary.");
}

export async function getVocabularyItemById(vocabularyId, uiLanguage) {
  const query = uiLanguage ? `?ui_lang=${encodeURIComponent(uiLanguage)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/vocabulary/${vocabularyId}/${query}`);
  return parseResponse(response, "Unable to load vocabulary item.");
}

export async function createVocabularyItem({
  language,
  nativeWord,
  translationWord,
  category,
  exampleNative,
  exampleTranslation,
  level,
  audioFile,
  imageFile,
  exampleAudio,
  authToken,
}) {
  const formData = new FormData();
  formData.append("language", language);
  formData.append("native_word", nativeWord);
  formData.append("translation_word", translationWord);
  formData.append("category", category);
  formData.append("level", level);

  if ((exampleNative || "").trim()) {
    formData.append("example_native", exampleNative.trim());
  }

  if ((exampleTranslation || "").trim()) {
    formData.append("example_translation", exampleTranslation.trim());
  }

  if (audioFile) {
    formData.append("audio_file", audioFile);
  }

  if (imageFile) {
    formData.append("image", imageFile);
  }

  if (exampleAudio) {
    formData.append("example_audio", exampleAudio);
  }

  const response = await fetch(`${API_BASE_URL}/api/vocabulary/create/`, {
    method: "POST",
    headers: createAuthHeaders(authToken),
    body: formData,
  });

  return parseResponse(response, "Unable to create vocabulary item.");
}

export async function getLanguageProgress(language, uiLang) {
  const query = uiLang ? `?ui_lang=${encodeURIComponent(uiLang)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/progress/${encodeURIComponent(language)}/${query}`);
  return parseResponse(response, "Unable to load progress.");
}

export async function markLessonCompleted({ language, lessonId, completed = true, authToken }) {
  const response = await fetch(`${API_BASE_URL}/api/progress/lesson-complete/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...createAuthHeaders(authToken),
    },
    body: JSON.stringify({
      language,
      lesson_id: String(lessonId),
      completed,
    }),
  });
  return parseResponse(response, "Unable to mark lesson complete.");
}

export async function markVocabularyLearned({ vocabularyItemId, language, isLearned = true, authToken }) {
  const response = await fetch(`${API_BASE_URL}/api/progress/vocab-learn/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...createAuthHeaders(authToken),
    },
    body: JSON.stringify({
      vocabulary_item_id: vocabularyItemId,
      language,
      is_learned: isLearned,
    }),
  });
  return parseResponse(response, "Unable to mark vocabulary as learned.");
}

export async function trackAudioListening({ language, listenedSeconds, authToken }) {
  const response = await fetch(`${API_BASE_URL}/api/progress/audio-track/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...createAuthHeaders(authToken),
    },
    body: JSON.stringify({
      language,
      listened_seconds: listenedSeconds,
    }),
  });
  return parseResponse(response, "Unable to track audio listening.");
}
