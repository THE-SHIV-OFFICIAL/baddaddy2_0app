import { NextResponse } from "next/server";
import { getMovieStreamInfo, MovieApiError } from "@/lib/movieApi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function safeDestination(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!id.trim()) return NextResponse.json({ error: "File id required" }, { status: 400 });

  const query = new URL(request.url).searchParams;
  const wantsDownload = query.get("dl") === "1";
  const wantsWatchPage = query.get("watch") === "1";
  const jsonMode = query.get("json") === "1";

  try {
    const info = await getMovieStreamInfo(id);
    if (info.success === false) {
      return NextResponse.json({ error: "Stream unavailable" }, { status: 404 });
    }

    const streamUrl = safeDestination(info.stream_url);
    const downloadUrl = safeDestination(info.download_url) ?? streamUrl;
    const watchUrl = safeDestination(info.watch_url) ?? streamUrl;
    if (jsonMode) {
      return NextResponse.json({
        success: Boolean(streamUrl),
        streamUrl,
        downloadUrl,
        watchUrl,
        fileName: info.file_name ?? null,
        size: info.size ?? null,
        sizeText: info.size_text ?? null,
      });
    }

    const destination = wantsWatchPage ? watchUrl : wantsDownload ? downloadUrl : streamUrl;
    if (!destination) {
      return NextResponse.json({ error: "Stream URL is unavailable." }, { status: 404 });
    }

    return NextResponse.redirect(destination, {
      status: 302,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    const status = error instanceof MovieApiError ? error.statusCode : 502;
    const message = error instanceof MovieApiError ? error.message : "Stream service is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
