import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const scores = await prisma.userScore.findMany({
      orderBy: { score: "desc" },
      take: 10,
    });
    return NextResponse.json({ scores });
  } catch (error) {
    console.error("Failed to fetch scores:", error);
    return NextResponse.json(
      { error: "Failed to fetch scores" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { score?: number };
    const score = body?.score;

    if (typeof score !== "number" || !Number.isFinite(score) || !Number.isInteger(score)) {
      return NextResponse.json({ error: "Invalid score" }, { status: 400 });
    }

    const userScore = await prisma.userScore.create({
      data: { score },
    });

    return NextResponse.json(userScore, { status: 201 });
  } catch (error) {
    console.error("Failed to save score:", error);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
