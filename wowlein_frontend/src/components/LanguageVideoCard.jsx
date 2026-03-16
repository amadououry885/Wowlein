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

function levelLabel(level) {
  if (level === "fluency") {
    return "fluency";
  }
  if (level === "daily") {
    return "daily";
  }
  return "beginner";
}

const LEVEL_STYLE = {
  beginner: "bg-emerald-300 text-slate-900",
  daily: "bg-amber-300 text-slate-900",
  fluency: "bg-rose-400 text-white",
};

export default function LanguageVideoCard({ video }) {
  const { t } = useTranslation();
  const badgeStyle = LEVEL_STYLE[video.level] || LEVEL_STYLE.beginner;

  return (
    <article className="rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-slate-950/20 backdrop-blur-xl">
      <video controls width="100%" src={video.video_file_url} className="w-full rounded-xl bg-black/30" />

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-white">{video.title}</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyle}`}>
          {t(levelLabel(video.level))}
        </span>
      </div>

      {video.description ? <p className="mt-2 text-sm text-slate-300">{video.description}</p> : null}
      {video.topic ? <p className="mt-2 text-xs uppercase tracking-[0.2em] text-emerald-200">{t("topic")}: {video.topic}</p> : null}

      <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-400">
        {t("added", { time: formatRelativeDate(video.created_at) })}
      </p>
    </article>
  );
}
