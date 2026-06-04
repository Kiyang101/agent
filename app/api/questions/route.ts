import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuestionsResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

function fisherYatesShuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET() {
  try {
    const allQuestions = await prisma.question.findMany();
    const shuffled = fisherYatesShuffle(allQuestions);
    const selected = shuffled.slice(0, 10);

    const response: QuestionsResponse = {
      questions: selected.map((q) => ({
        id: q.id,
        text: q.text,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        mal_id: q.mal_id,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to fetch questions:", error);
    return NextResponse.json(
      { error: "Failed to fetch questions" },
      { status: 500 }
    );
  }
}
