import { NextResponse } from "next/server";
import { groupMovieSources, MovieApiError, searchMovieApi } from "@/lib/movieApi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = params.get("title")?.trim() ?? "";
  const year = params.get("year");
  if (!title) return NextResponse.json({ sources: [], error: "Title is required." }, { status: 400 });

  try {
    const records = await searchMovieApi(title, { year });
    const sources = groupMovieSources(records, year).map((source) => ({
      ...source,
      url: `/api/stream/${encodeURIComponent(source.id)}`,
      watchUrl: `/api/stream/${encodeURIComponent(source.id)}?watch=1`,
    }));
    return NextResponse.json({ sources });
  } catch (error) {
    const status = error instanceof MovieApiError ? error.statusCode : 502;
    const message = error instanceof MovieApiError ? error.message : "Movie API is temporarily unavailable.";
    return NextResponse.json({ sources: [], error: message }, { status });
  }
}
