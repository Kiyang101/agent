import Link from "next/link";

const ANIME_LIST = [
  "Naruto",
  "One Piece",
  "Dragon Ball Z",
  "Bleach",
  "Attack on Titan",
  "Fullmetal Alchemist: Brotherhood",
  "Death Note",
  "My Hero Academia",
  "Demon Slayer",
  "Jujutsu Kaisen",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a0a2e] to-[#0f0f1a] flex flex-col items-center justify-center px-4 py-16">
      {/* Hero Section */}
      <div className="max-w-3xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-purple-900/40 border border-purple-500/30 rounded-full px-4 py-1.5 mb-8">
          <span className="text-purple-300 text-sm font-medium">
            100 Questions &bull; 10 Anime Series
          </span>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
          <span className="bg-gradient-to-r from-amber-400 via-red-400 to-purple-400 bg-clip-text text-transparent">
            Anime Trivia
          </span>
        </h1>

        {/* Description */}
        <p className="text-gray-300 text-lg md:text-xl mb-10 leading-relaxed max-w-xl mx-auto">
          How well do you know your favorite anime? Put your knowledge to the
          test with 10 random questions drawn from 10 iconic series.
        </p>

        {/* CTA Button */}
        <Link
          href="/quiz"
          className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg px-10 py-4 rounded-full shadow-lg shadow-purple-900/40 transition-all duration-200 hover:scale-105 hover:shadow-purple-700/50"
        >
          <span>Start Quiz</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </Link>
      </div>

      {/* Anime Tags */}
      <div className="mt-16 max-w-2xl mx-auto">
        <p className="text-center text-gray-500 text-sm uppercase tracking-widest mb-5 font-medium">
          Featured Series
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {ANIME_LIST.map((anime) => (
            <span
              key={anime}
              className="bg-white/5 border border-white/10 text-gray-300 text-sm px-3 py-1.5 rounded-full hover:border-purple-400/50 hover:text-purple-300 transition-colors duration-150"
            >
              {anime}
            </span>
          ))}
        </div>
      </div>

      {/* Footer hint */}
      <p className="mt-16 text-gray-600 text-xs text-center">
        Anime metadata powered by{" "}
        <span className="text-gray-500">Jikan API (MyAnimeList)</span>
      </p>
    </main>
  );
}
