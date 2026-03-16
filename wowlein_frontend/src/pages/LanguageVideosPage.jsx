import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";

import LanguageSwitcher from "../components/LanguageSwitcher";
import useTranslate from "../hooks/useTranslate";
import LanguageVideoCard from "../components/LanguageVideoCard";
import { listLanguageVideos } from "../lib/api";
import { getLanguageNameFromParam, getLanguageSlugFromParam } from "../lib/languages";

export default function LanguageVideosPage() {
  const { t } = useTranslation();
  const { language: uiLanguage } = useTranslate();
  const navigate = useNavigate();
  const { language } = useParams();
  const selectedLanguage = getLanguageNameFromParam(decodeURIComponent(language || ""));
  const selectedLanguageSlug = getLanguageSlugFromParam(decodeURIComponent(language || ""));
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadVideos() {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const data = await listLanguageVideos(selectedLanguageSlug || undefined, uiLanguage);
        setVideos(Array.isArray(data) ? data : []);
      } catch (error) {
        setErrorMessage(error.message || t("videosLoadError"));
      } finally {
        setIsLoading(false);
      }
    }

    loadVideos();
  }, [selectedLanguageSlug, t, uiLanguage]);

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
              <h1 className="mt-2 text-3xl font-bold text-white">{t("languageVideos", { language: selectedLanguage })}</h1>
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
              className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-900"
            >
              {t("videos")}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/languages/${encodeURIComponent(selectedLanguageSlug)}/vocabulary`)}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/20"
            >
              {t("vocabulary")}
            </button>
          </div>
        </section>

        {isLoading ? <p className="text-sm text-slate-300">{t("loadingVideos")}</p> : null}

        {errorMessage ? (
          <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : null}

        {!isLoading && !errorMessage && videos.length === 0 ? (
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 text-slate-300 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            {t("noVideosYet")}
          </section>
        ) : null}

        <div className="space-y-3">
          {videos.map((video) => (
            <LanguageVideoCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    </main>
  );
}
