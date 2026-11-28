import { NextResponse } from "next/server";
import { groupMovieSources, MovieApiError, searchMovieApi } from "@/lib/movieApi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = params.get("title")?.trim() || params.get("q")?.trim() || "";
  const year = params.get("year");
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

  try {
    const records = await searchMovieApi(title, { year });
    const source = groupMovieSources(records, year)[0];
    if (!source) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const path = `/api/stream/${encodeURIComponent(source.id)}`;
    return NextResponse.json({
      fileId: source.id,
      fileSize: source.size,
      quality: source.quality,
      language: source.language,
      file_name: source.fileName ?? source.title,
      downloadUrl: `${path}?dl=1`,
      streamUrl: path,
    });
  } catch (error) {
    const status = error instanceof MovieApiError ? error.statusCode : 502;
    const message = error instanceof MovieApiError ? error.message : "Movie API is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
