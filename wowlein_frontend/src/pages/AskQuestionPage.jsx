import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import AudioRecorder from "../components/AudioRecorder";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { createQuestion } from "../lib/api";

const initialFormState = {
  sourceLanguage: "",
  targetLanguage: "",
  textContent: "",
};

export default function AskQuestionPage() {
  const { t } = useTranslation();
  const [formValues, setFormValues] = useState(initialFormState);
  const [audioFile, setAudioFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  function updateField(event) {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  function handleFileChange(event) {
    const nextFile = event.target.files?.[0] ?? null;
    setAudioFile(nextFile);
    setSuccessMessage("");
    setErrorMessage("");
  }

  function handleRecordedAudio(file) {
    setAudioFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setSuccessMessage("");
    setErrorMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!formValues.sourceLanguage.trim() || !formValues.targetLanguage.trim()) {
      setErrorMessage(t("sourceTargetRequired"));
      return;
    }

    setIsSubmitting(true);

    try {
      await createQuestion({
        sourceLanguage: formValues.sourceLanguage,
        targetLanguage: formValues.targetLanguage,
        textContent: formValues.textContent,
        audioFile,
        authToken: null,
      });

      setFormValues(initialFormState);
      setAudioFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSuccessMessage(t("questionSent"));
    } catch (error) {
      setErrorMessage(error.message || t("questionSendError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex items-center justify-between rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
          <LanguageSwitcher />
          <Link to="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
            {t("languages")}
          </Link>
        </div>

        <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/60 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="border-b border-white/10 px-6 py-6">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
              {t("askVoiceTitle")}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {t("askVoiceSubtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">{t("sourceLanguage")}</span>
                <input
                  type="text"
                  name="sourceLanguage"
                  value={formValues.sourceLanguage}
                  onChange={updateField}
                  placeholder={t("sourceLanguage")}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">{t("targetLanguage")}</span>
                <input
                  type="text"
                  name="targetLanguage"
                  value={formValues.targetLanguage}
                  onChange={updateField}
                  placeholder={t("targetLanguage")}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">{t("textContent")}</span>
              <textarea
                name="textContent"
                value={formValues.textContent}
                onChange={updateField}
                rows="4"
                placeholder={t("textContentPlaceholder")}
                className="w-full rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300"
              />
            </label>

            <AudioRecorder onAudioReady={handleRecordedAudio} disabled={isSubmitting} />

            <label className="block rounded-3xl border border-dashed border-white/15 bg-white/5 p-4">
              <span className="mb-2 block text-sm font-medium text-slate-200">{t("uploadAudioFile")}</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                disabled={isSubmitting}
                className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-medium file:text-slate-900 hover:file:bg-amber-100"
              />
              <p className="mt-2 text-sm text-slate-400">
                {audioFile ? t("selectedAudio", { name: audioFile.name }) : t("noAudioChosen")}
              </p>
            </label>

            {errorMessage ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {errorMessage}
              </div>
            ) : null}

            {successMessage ? (
              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {successMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? t("sendingQuestion") : t("sendQuestion")}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}