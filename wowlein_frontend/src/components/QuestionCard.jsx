import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function formatRelativeDate(isoDate) {
  if (!isoDate) {
    return "";
  }
  const now = new Date();
  const then = new Date(isoDate);
  const deltaSeconds = Math.max(1, Math.floor((now - then) / 1000));
  if (deltaSeconds < 60) {
    return `${deltaSeconds}s ago`;
  }
  if (deltaSeconds < 3600) {
    return `${Math.floor(deltaSeconds / 60)}m ago`;
  }
  if (deltaSeconds < 86400) {
    return `${Math.floor(deltaSeconds / 3600)}h ago`;
  }
  return `${Math.floor(deltaSeconds / 86400)}d ago`;
}

export default function QuestionCard({ question }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  function openQuestion() {
    navigate(`/questions/${question.id}`);
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openQuestion}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openQuestion();
        }
      }}
      className="cursor-pointer rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-slate-950/20 backdrop-blur-xl transition hover:border-emerald-300/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold text-white">
          {question.source_language}
          {" -> "}
          {question.target_language}
        </p>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          {formatRelativeDate(question.created_at)}
        </p>
      </div>

      {question.audio_file_url ? (
        <audio controls src={question.audio_file_url} className="mt-3 w-full" />
      ) : (
        <p className="mt-3 text-sm text-slate-400">{t("noAudioAttached")}</p>
      )}

      {question.text_content ? (
        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{question.text_content}</p>
      ) : (
        <p className="mt-3 text-sm text-slate-500">{t("noTextContent")}</p>
      )}

      <p className="mt-3 text-sm font-medium text-emerald-200">
        {t("answersCount", { count: question.answers_count || 0 })}
      </p>
    </article>
  );
}
