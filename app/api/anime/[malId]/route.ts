import { NextResponse } from "next/server";
import { getAnimeContext } from "@/lib/jikan";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ malId: string }> }
) {
  const { malId } = await params;
  const id = parseInt(malId, 10);

  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid mal_id" }, { status: 400 });
  }

  const context = await getAnimeContext(id);
  return NextResponse.json(context);
}
