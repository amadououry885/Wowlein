import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { createLanguageVideo, getCurrentUserProfile, getStoredAccessToken, listLanguages } from "../lib/api";
import { LANGUAGE_OPTIONS } from "../lib/languages";

const LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "daily", label: "Daily" },
  { value: "fluency", label: "Fluency" },
];

export default function AdminUploadVideoPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [language, setLanguage] = useState("pulaar");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("beginner");
  const [topic, setTopic] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [languages, setLanguages] = useState(LANGUAGE_OPTIONS);
  const [profile, setProfile] = useState(null);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function initialize() {
      const authToken = getStoredAccessToken();
      if (!authToken) {
        navigate("/", { replace: true });
        return;
      }

      try {
        const [profileData, languageData] = await Promise.all([
          getCurrentUserProfile(authToken),
          listLanguages().catch(() => []),
        ]);

        if (!["language_admin", "super_admin"].includes(profileData.role)) {
          navigate("/", { replace: true });
          return;
        }

        setProfile(profileData);

        if (Array.isArray(languageData) && languageData.length > 0) {
          const formattedLanguages = languageData.map((item) => ({ name: item.name, slug: item.slug }));
          setLanguages(formattedLanguages);
          setLanguage(formattedLanguages[0].slug);
        } else if (profileData.role === "language_admin" && profileData.managed_languages.length > 0) {
          setLanguages(profileData.managed_languages);
          setLanguage(profileData.managed_languages[0].slug);
        }
      } catch {
        navigate("/", { replace: true });
        return;
      } finally {
        setIsCheckingAccess(false);
      }
    }

    initialize();
  }, [navigate]);

  const visibleLanguages = useMemo(() => {
    if (!profile) {
      return languages;
    }
    if (profile.role === "super_admin") {
      return languages;
    }
    if (profile.role === "language_admin" && profile.managed_languages.length > 0) {
      return profile.managed_languages;
    }
    return [];
  }, [languages, profile]);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Title is required.");
      return;
    }

    if (!topic.trim()) {
      setErrorMessage("Topic is required.");
      return;
    }

    if (!videoFile) {
      setErrorMessage("Please select a video file.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createLanguageVideo({
        language,
        title,
        description,
        level,
        topic,
        videoFile,
        authToken: getStoredAccessToken(),
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      navigate(`/languages/${encodeURIComponent(language)}/videos`);
    } catch (error) {
      setErrorMessage(error.message || "Unable to upload video.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCheckingAccess) {
    return (
      <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-sm text-slate-300">Checking admin access...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Wowlein admin</p>
          <Link to="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
            Languages
          </Link>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <h1 className="text-2xl font-bold text-white">Upload language teaching video</h1>
          <p className="mt-2 text-sm text-slate-300">
            Only the assigned language admin or a super admin can publish videos.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Language</span>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-300"
              >
                {visibleLanguages.map((item) => (
                  <option key={item.slug} value={item.slug} className="bg-slate-900">
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-300"
                placeholder="Greetings for beginners"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows="4"
                className="w-full rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-300"
                placeholder="Short context for this lesson"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Level</span>
              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-300"
              >
                {LEVELS.map((item) => (
                  <option key={item.value} value={item.value} className="bg-slate-900">
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Topic</span>
              <input
                type="text"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-300"
                placeholder="Greeting elders"
              />
            </label>

            <label className="block rounded-3xl border border-dashed border-white/15 bg-white/5 p-4">
              <span className="mb-2 block text-sm font-medium text-slate-200">Video file</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={(event) => setVideoFile(event.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-medium file:text-slate-900 hover:file:bg-amber-100"
              />
            </label>

            {errorMessage ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Uploading video..." : "Upload video"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
