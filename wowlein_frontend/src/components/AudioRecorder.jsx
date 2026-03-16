import { useEffect, useRef, useState } from "react";

export default function AudioRecorder({
  onAudioReady,
  disabled,
  title = "Record a quick question",
  description = "Use your microphone for pronunciation or accent help.",
  startLabel = "Start recording",
  stopLabel = "Stop recording",
  previewLabel = "Preview",
  fileNamePrefix = "wowlein-question",
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [recorderError, setRecorderError] = useState("");
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [previewUrl]);

  async function startRecording() {
    try {
      setRecorderError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      streamRef.current = stream;
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `${fileNamePrefix}-${Date.now()}.webm`, {
          type: blob.type,
        });

        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }

        const nextPreviewUrl = URL.createObjectURL(blob);
        setPreviewUrl(nextPreviewUrl);
        onAudioReady(file);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      setRecorderError("Microphone access is unavailable on this device.");
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current) {
      return;
    }

    mediaRecorderRef.current.stop();
    setIsRecording(false);
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4 shadow-lg shadow-slate-950/20 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-white">{title}</p>
          <p className="mt-1 text-sm text-slate-300">
            {description}
          </p>
        </div>
        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          disabled={disabled}
          className={`min-w-32 rounded-full px-4 py-3 text-sm font-semibold transition ${
            isRecording
              ? "bg-rose-500 text-white hover:bg-rose-400"
              : "bg-amber-300 text-slate-950 hover:bg-amber-200"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {isRecording ? stopLabel : startLabel}
        </button>
      </div>

      {recorderError ? (
        <p className="mt-3 rounded-2xl bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
          {recorderError}
        </p>
      ) : null}

      {previewUrl ? (
        <div className="mt-4 rounded-2xl bg-white/5 p-3">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabel}</p>
          <audio controls src={previewUrl} className="w-full" />
        </div>
      ) : null}
    </div>
  );
}