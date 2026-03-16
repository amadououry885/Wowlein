import {
  getCurrentUserProfile,
  getLanguageProgress,
  getStoredAccessToken,
  listLanguageVideos,
  listLanguages,
  listPublicQuestions,
  listVocabularyItems,
} from "../lib/api";

const API_BASE_URL = "http://127.0.0.1:8000";

function result(name, ok, detail, data = null) {
  return { name, ok, detail, data, at: new Date().toISOString() };
}

async function safeStep(name, fn) {
  try {
    const data = await fn();
    return result(name, true, "ok", data);
  } catch (error) {
    return result(name, false, error.message || "failed");
  }
}

export async function runWowleinSmokeTests({ languageSlug = "pulaar", uiLang = "en" } = {}) {
  const token = getStoredAccessToken();
  const out = [];

  out.push(
    await safeStep("auth.session.token_present", async () => ({
      hasToken: Boolean(token),
      storageKeys: ["wowlein.accessToken", "accessToken", "access"],
    })),
  );

  out.push(
    await safeStep("auth.profile", async () => {
      if (!token) return { skipped: true, reason: "No token in localStorage" };
      return getCurrentUserProfile(token);
    }),
  );

  out.push(await safeStep("languages.list", () => listLanguages()));
  out.push(await safeStep("questions.list", () => listPublicQuestions(languageSlug, uiLang)));
  out.push(await safeStep("videos.list", () => listLanguageVideos(languageSlug, uiLang)));
  out.push(
    await safeStep("vocabulary.list", () =>
      listVocabularyItems({ language: languageSlug, uiLanguage: uiLang }),
    ),
  );
  out.push(await safeStep("progress.get", () => getLanguageProgress(languageSlug, uiLang)));

  out.push(
    await safeStep("i18n.rerender_check_hint", async () => ({
      instruction:
        "Change interface language from the language switcher and verify tabs/buttons/filter labels update instantly.",
      expected: ["Questions", "Learn", "Videos", "Vocabulary"],
    })),
  );

  return out;
}

export async function seedMockData(languageSlug = "pulaar") {
  const response = await fetch(`${API_BASE_URL}/api/dev/mock-data/seed/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language: languageSlug }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Failed to seed mock data");
  return data;
}

export async function simulateProgressEvent({ language = "pulaar", eventType, listenedSeconds = 0 }) {
  const response = await fetch(`${API_BASE_URL}/api/dev/progress/simulate/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language,
      event_type: eventType,
      listened_seconds: listenedSeconds,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Failed to simulate event");
  return data;
}
