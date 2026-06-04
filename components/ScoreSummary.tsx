"use client";

import { useEffect, useRef } from "react";

interface ScoreSummaryProps {
  score: number;
  total: number;
  onPlayAgain: () => void;
}

function getRating(score: number, total: number): { label: string; color: string } {
  const pct = total > 0 ? score / total : 0;
  if (pct === 1) return { label: "Perfect Score!", color: "text-amber-400" };
  if (pct >= 0.8) return { label: "Anime Master", color: "text-green-400" };
  if (pct >= 0.6) return { label: "Solid Knowledge", color: "text-blue-400" };
  if (pct >= 0.4) return { label: "Keep Watching!", color: "text-purple-400" };
  return { label: "Back to the Basics", color: "text-red-400" };
}

export default function ScoreSummary({ score, total, onPlayAgain }: ScoreSummaryProps) {
  const postedRef = useRef(false);

  useEffect(() => {
    if (postedRef.current) return;
    postedRef.current = true;

    fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score }),
    }).catch(() => {
      // Best-effort — swallow failures silently
    });
  }, [score]);

  const { label, color } = getRating(score, total);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a0a2e] to-[#0f0f1a] flex items-center justify-center px-4">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl card-glow">
        {/* Trophy icon */}
        <div className="text-6xl mb-4">
          {score === total ? "🏆" : score >= total * 0.6 ? "⭐" : "📚"}
        </div>

        <h2 className="text-3xl font-extrabold text-white mb-2">Quiz Complete!</h2>

        <p className={`text-xl font-bold mb-6 ${color}`}>{label}</p>

        {/* Score display */}
        <div className="bg-white/5 rounded-2xl px-6 py-5 mb-8">
          <p className="text-gray-400 text-sm uppercase tracking-widest mb-1">Your Score</p>
          <p className="text-5xl font-black text-white">
            {score}{" "}
            <span className="text-2xl text-gray-500 font-normal">/ {total}</span>
          </p>

          {/* Score bar */}
          <div className="mt-4 bg-white/10 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700"
              style={{ width: `${total > 0 ? (score / total) * 100 : 0}%` }}
            />
          </div>
          <p className="text-gray-500 text-xs mt-2">
            {total > 0 ? Math.round((score / total) * 100) : 0}% correct
          </p>
        </div>

        <button
          onClick={onPlayAgain}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg py-3.5 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-purple-900/40"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
