import { useRef, useState } from "react";

import AudioRecorder from "./AudioRecorder";
import { createAnswer } from "../lib/api";

export default function AddAnswerRecorder({ questionId, onSuccess }) {
  const [audioFile, setAudioFile] = useState(null);
  const [textExplanation, setTextExplanation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef(null);

  function handleRecordedAudio(file) {
    setAudioFile(file);
    setErrorMessage("");
    setSuccessMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileChange(event) {
    const nextFile = event.target.files?.[0] ?? null;
    setAudioFile(nextFile);
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!audioFile && !textExplanation.trim()) {
      setErrorMessage("Please add audio or a short explanation before sending.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createAnswer({
        questionId,
        audioFile,
        textExplanation,
        authToken: null,
      });

      setAudioFile(null);
      setTextExplanation("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSuccessMessage("Your answer was posted.");
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setErrorMessage(error.message || "Unable to post answer.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-5 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <h3 className="text-xl font-semibold text-white">Add your answer</h3>
      <p className="mt-2 text-sm text-slate-300">Share a pronunciation sample, a correction, or both.</p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <AudioRecorder
          onAudioReady={handleRecordedAudio}
          disabled={isSubmitting}
          title="Record an answer"
          description="Use your microphone to answer with natural pronunciation."
          fileNamePrefix="wowlein-answer"
        />

        <label className="block rounded-3xl border border-dashed border-white/15 bg-white/5 p-4">
          <span className="mb-2 block text-sm font-medium text-slate-200">Upload audio file</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            disabled={isSubmitting}
            className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-medium file:text-slate-900 hover:file:bg-amber-100"
          />
          <p className="mt-2 text-sm text-slate-400">
            {audioFile ? `Selected audio: ${audioFile.name}` : "No audio chosen yet."}
          </p>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Text explanation</span>
          <textarea
            value={textExplanation}
            onChange={(event) => setTextExplanation(event.target.value)}
            rows="4"
            placeholder="Optional: explain why this pronunciation works."
            className="w-full rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-300"
          />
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
          {isSubmitting ? "Posting answer..." : "Post answer"}
        </button>
      </form>
    </section>
  );
}
