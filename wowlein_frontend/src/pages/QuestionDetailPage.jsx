import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AddAnswerRecorder from "../components/AddAnswerRecorder";
import useTranslate from "../hooks/useTranslate";
import { getQuestionById, listQuestionAnswers } from "../lib/api";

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

export default function QuestionDetailPage() {
  const { id } = useParams();
  const { language: uiLanguage } = useTranslate();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadData = useCallback(async () => {
    if (!id) {
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const [questionData, answersData] = await Promise.all([
        getQuestionById(id, uiLanguage),
        listQuestionAnswers(id, uiLanguage),
      ]);
      setQuestion(questionData);
      setAnswers(Array.isArray(answersData) ? answersData : []);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load question details.");
    } finally {
      setIsLoading(false);
    }
  }, [id, uiLanguage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const visibleAnswers = useMemo(() => answers, [answers]);

  function getSpeakerLabel(answer) {
    if (answer.user_id) {
      return "Community speaker";
    }
    return "Anonymous speaker";
  }

  if (isLoading) {
    return (
      <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-sm text-slate-300">Loading question...</div>
      </main>
    );
  }

  if (errorMessage && !question) {
    return (
      <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {errorMessage}
        </div>
      </main>
    );
  }

  if (!question) {
    return null;
  }

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Wowlein</p>
          <div className="flex gap-2">
            <Link to="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
              Languages
            </Link>
            <Link to="/ask" className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-200">
              Ask question
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-slate-900/60 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Public community question</p>
          <h1 className="mt-3 text-3xl font-bold text-white">
            {question.source_language} {" -> "} {question.target_language}
          </h1>

          {question.audio_file_url ? (
            <audio controls src={question.audio_file_url} className="mt-4 w-full" />
          ) : (
            <p className="mt-4 text-sm text-slate-400">No audio attached.</p>
          )}

          {question.text_content ? (
            <p className="mt-4 whitespace-pre-wrap text-slate-200">{question.text_content}</p>
          ) : (
            <p className="mt-4 text-sm text-slate-400">No text content provided.</p>
          )}

          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-400">
            Created {formatRelativeDate(question.created_at)}
          </p>
        </section>

        <section className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-white">Community answers</h2>
            <p className="text-sm text-emerald-200">{visibleAnswers.length} total</p>
          </div>

          {visibleAnswers.length === 0 ? (
            <p className="mt-3 text-sm text-slate-300">No answers yet. Be the first to help.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {visibleAnswers.map((answer) => (
                <article key={answer.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white">{getSpeakerLabel(answer)}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {formatRelativeDate(answer.created_at)}
                    </p>
                  </div>

                  {answer.audio_file_url ? (
                    <audio controls src={answer.audio_file_url} className="mt-3 w-full" />
                  ) : (
                    <p className="mt-3 text-sm text-slate-400">No audio attached.</p>
                  )}

                  {answer.text_explanation ? (
                    <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">{answer.text_explanation}</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="mx-auto max-w-3xl">
          <AddAnswerRecorder questionId={id} onSuccess={loadData} />
        </div>
      </div>
    </main>
  );
}
