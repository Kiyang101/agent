"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { QuizQuestion, AnimeContext, QuestionsResponse } from "@/lib/types";
import ContextCard from "@/components/ContextCard";
import ScoreSummary from "@/components/ScoreSummary";

type AnswerState = "unanswered" | "correct" | "incorrect";

interface QuestionState {
  selectedIndex: number | null;
  answerState: AnswerState;
}

export default function QuizClient() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [questionStates, setQuestionStates] = useState<QuestionState[]>([]);
  const [animeContext, setAnimeContext] = useState<AnimeContext | null>(null);
  const [contextLoading, setContextLoading] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  // Fetch questions on mount
  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await fetch("/api/questions");
        if (!res.ok) throw new Error("Failed to load questions");
        const data = await res.json() as QuestionsResponse;
        setQuestions(data.questions);
        setQuestionStates(
          data.questions.map(() => ({ selectedIndex: null, answerState: "unanswered" }))
        );
      } catch {
        setError("Could not load questions. Please refresh and try again.");
      } finally {
        setLoadingQuestions(false);
      }
    }
    void loadQuestions();
  }, []);

  // Fetch anime context when question changes
  const fetchContext = useCallback(async (malId: number) => {
    setContextLoading(true);
    setAnimeContext(null);
    try {
      const res = await fetch(`/api/anime/${malId}`);
      if (!res.ok) throw new Error("Context unavailable");
      const ctx = await res.json() as AnimeContext;
      setAnimeContext(ctx);
    } catch {
      setAnimeContext({ title: "Unknown Anime", imageUrl: null, synopsis: null });
    } finally {
      setContextLoading(false);
    }
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentIndex < questions.length) {
      void fetchContext(questions[currentIndex].mal_id);
    }
  }, [questions, currentIndex, fetchContext]);

  function handleOptionClick(optionIndex: number) {
    if (!questions.length) return;
    const current = questionStates[currentIndex];
    if (current.answerState !== "unanswered") return; // Already answered

    const isCorrect = optionIndex === questions[currentIndex].correctAnswerIndex;
    const newState: QuestionState = {
      selectedIndex: optionIndex,
      answerState: isCorrect ? "correct" : "incorrect",
    };

    const newStates = [...questionStates];
    newStates[currentIndex] = newState;
    setQuestionStates(newStates);

    if (isCorrect) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (currentIndex + 1 >= questions.length) {
      setQuizDone(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handlePlayAgain() {
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setQuestionStates([]);
    setAnimeContext(null);
    setQuizDone(false);
    setLoadingQuestions(true);
    setError(null);

    fetch("/api/questions")
      .then((r) => r.json() as Promise<QuestionsResponse>)
      .then((data) => {
        setQuestions(data.questions);
        setQuestionStates(
          data.questions.map(() => ({ selectedIndex: null, answerState: "unanswered" }))
        );
      })
      .catch(() => {
        setError("Could not load questions. Please refresh and try again.");
      })
      .finally(() => {
        setLoadingQuestions(false);
      });
  }

  // --- Render states ---

  if (loadingQuestions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f1a]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f1a] px-4">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-xl transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (quizDone) {
    return <ScoreSummary score={score} total={questions.length} onPlayAgain={handlePlayAgain} />;
  }

  if (questions.length === 0) return null;

  const question = questions[currentIndex];
  const qState = questionStates[currentIndex];
  const answered = qState.answerState !== "unanswered";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a0a2e] to-[#0f0f1a] px-4 py-10">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            &larr; Home
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-gray-500 text-sm">
              {currentIndex + 1} / {questions.length}
            </span>
            <span className="bg-purple-900/40 border border-purple-500/30 text-purple-300 text-sm font-semibold px-3 py-1 rounded-full">
              Score: {score}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-white/10 rounded-full h-1.5 mb-8 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Context Card */}
        <div className="mb-6">
          <ContextCard context={animeContext} loading={contextLoading} />
        </div>

        {/* Question Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-5">
          <p className="text-xs uppercase tracking-widest text-purple-400 font-semibold mb-3">
            Question {currentIndex + 1}
          </p>
          <h2 className="text-white text-xl font-bold leading-snug">
            {question.text}
          </h2>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-3 mb-6">
          {question.options.map((option, idx) => {
            let optionClass =
              "w-full text-left px-5 py-4 rounded-xl border font-medium text-sm transition-all duration-150 ";

            if (!answered) {
              optionClass +=
                "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:border-purple-400/50 cursor-pointer";
            } else if (idx === question.correctAnswerIndex) {
              optionClass +=
                "bg-green-500/20 border-green-500/60 text-green-300 cursor-default";
            } else if (
              idx === qState.selectedIndex &&
              qState.answerState === "incorrect"
            ) {
              optionClass +=
                "bg-red-500/20 border-red-500/60 text-red-300 cursor-default";
            } else {
              optionClass +=
                "bg-white/3 border-white/5 text-gray-500 cursor-default";
            }

            return (
              <button
                key={idx}
                className={optionClass}
                onClick={() => handleOptionClick(idx)}
                disabled={answered}
              >
                <span className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Next button — only shown after answering */}
        {answered && (
          <div className="flex justify-end">
            <button
              onClick={handleNext}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold px-8 py-3 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-purple-900/40"
            >
              {currentIndex + 1 >= questions.length ? "See Results" : "Next Question"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
