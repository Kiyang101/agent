import Image from "next/image";
import type { AnimeContext } from "@/lib/types";

interface ContextCardProps {
  context: AnimeContext | null;
  loading?: boolean;
}

export default function ContextCard({ context, loading }: ContextCardProps) {
  if (loading) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 animate-pulse">
        <div className="w-20 h-28 bg-white/10 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2 py-1">
          <div className="h-4 bg-white/10 rounded w-3/4" />
          <div className="h-3 bg-white/10 rounded w-full" />
          <div className="h-3 bg-white/10 rounded w-5/6" />
          <div className="h-3 bg-white/10 rounded w-4/6" />
        </div>
      </div>
    );
  }

  if (!context) {
    return null;
  }

  const synopsis = context.synopsis
    ? context.synopsis.slice(0, 200) + (context.synopsis.length > 200 ? "..." : "")
    : null;

  return (
    <div className="bg-white/5 border border-purple-500/20 rounded-2xl p-4 flex gap-4 card-glow">
      {context.imageUrl ? (
        <div className="relative w-20 h-28 flex-shrink-0 rounded-lg overflow-hidden">
          <Image
            src={context.imageUrl}
            alt={context.title}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
      ) : (
        <div className="w-20 h-28 bg-white/10 rounded-lg flex-shrink-0 flex items-center justify-center">
          <span className="text-gray-500 text-xs text-center px-1">No image</span>
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs uppercase tracking-widest text-purple-400 font-semibold mb-1">
          Currently Airing
        </p>
        <h3 className="text-white font-bold text-sm leading-snug mb-2 truncate">
          {context.title}
        </h3>
        {synopsis ? (
          <p className="text-gray-400 text-xs leading-relaxed line-clamp-4">
            {synopsis}
          </p>
        ) : (
          <p className="text-gray-600 text-xs italic">No synopsis available.</p>
        )}
      </div>
    </div>
  );
}
