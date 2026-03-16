import { useMemo, useState } from "react";

import { useLanguage } from "../context/LanguageContext";
import { useLocation } from "react-router-dom";
import {
  runWowleinSmokeTests,
  seedMockData,
  simulateProgressEvent,
} from "../dev/wowleinSmokeTests";

function inferLanguageFromPath(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  const idx = parts.indexOf("languages");
  if (idx >= 0 && parts[idx + 1]) {
    return decodeURIComponent(parts[idx + 1]);
  }
  return "pulaar";
}

export default function DevTestPanel() {
  if (!import.meta.env.DEV) {
    return null;
  }

  const { language: uiLanguage } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState([]);

  const learningLanguage = useMemo(
    () => inferLanguageFromPath(location.pathname),
    [location.pathname],
  );

  function pushLog(text) {
    setLogs((prev) => [`${new Date().toLocaleTimeString()} ${text}`, ...prev].slice(0, 20));
  }

  async function runSmoke() {
    setBusy(true);
    pushLog("Running smoke tests...");
    try {
      const results = await runWowleinSmokeTests({ languageSlug: learningLanguage, uiLang: uiLanguage });
      const failed = results.filter((r) => !r.ok);
      pushLog(`Smoke finished: ${results.length - failed.length}/${results.length} passed`);
      failed.forEach((item) => pushLog(`FAIL ${item.name}: ${item.detail}`));
      window.console.table(results.map((r) => ({ step: r.name, ok: r.ok, detail: r.detail })));
    } catch (error) {
      pushLog(`Smoke crashed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runSeed() {
    setBusy(true);
    pushLog("Seeding mock data...");
    try {
      const data = await seedMockData(learningLanguage);
      pushLog(`Seeded: ${JSON.stringify(data.counts)}`);
    } catch (error) {
      pushLog(`Seed failed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function simulate(eventType, listenedSeconds = 0) {
    setBusy(true);
    pushLog(`Simulating ${eventType}...`);
    try {
      const data = await simulateProgressEvent({
        language: learningLanguage,
        eventType,
        listenedSeconds,
      });
      pushLog(`Progress now ${data.completion_percent}% / streak ${data.current_streak_days}`);
    } catch (error) {
      pushLog(`Simulation failed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="fixed bottom-4 right-4 z-[90] text-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full border border-emerald-300/30 bg-slate-900/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200"
      >
        Dev Test
      </button>

      {open ? (
        <div className="mt-2 w-80 rounded-2xl border border-white/10 bg-slate-900/90 p-3 shadow-2xl backdrop-blur-xl">
          <p className="text-xs text-slate-300">UI: {uiLanguage} | Learn: {learningLanguage}</p>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={runSmoke} className="rounded-lg bg-emerald-300 px-2 py-2 text-xs font-semibold text-slate-900 disabled:opacity-60">Smoke</button>
            <button type="button" disabled={busy} onClick={runSeed} className="rounded-lg bg-white/10 px-2 py-2 text-xs font-semibold text-white disabled:opacity-60">Seed</button>
            <button type="button" disabled={busy} onClick={() => simulate("lesson_completed")} className="rounded-lg bg-white/10 px-2 py-2 text-xs">+Lesson</button>
            <button type="button" disabled={busy} onClick={() => simulate("vocab_learned")} className="rounded-lg bg-white/10 px-2 py-2 text-xs">+Vocab</button>
            <button type="button" disabled={busy} onClick={() => simulate("answer_posted")} className="rounded-lg bg-white/10 px-2 py-2 text-xs">+Answer</button>
            <button type="button" disabled={busy} onClick={() => simulate("audio_listened", 45)} className="rounded-lg bg-white/10 px-2 py-2 text-xs">+45s Audio</button>
          </div>

          <div className="mt-3 max-h-40 overflow-auto rounded-lg bg-black/20 p-2 text-[11px] text-slate-200">
            {logs.length === 0 ? <p>No logs yet.</p> : logs.map((line, idx) => <p key={`${line}-${idx}`}>{line}</p>)}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
