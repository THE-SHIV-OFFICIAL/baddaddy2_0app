const DEFAULT_MOVIE_API_URL = "https://anjalimovie.up.railway.app";

export interface MovieApiRecord {
  id?: string | number;
  name?: string;
  title?: string;
  year?: string | number;
  quality?: string;
  languages?: string[] | string;
  size?: number | string | null;
  size_text?: string;
  file_name?: string;
  tmdb_id?: string | number;
}

export interface MovieApiStreamInfo {
  success?: boolean;
  stream_url?: string;
  download_url?: string;
  watch_url?: string;
  file_name?: string;
  size?: number | string | null;
  size_text?: string;
}

export interface MovieSource {
  id: string;
  title: string;
  year: number | null;
  quality: string;
  language: string;
  label: string;
  size: number | null;
  sizeText: string | null;
  fileName: string | null;
  tmdbId: string | null;
}

export class MovieApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "MovieApiError";
  }
}

function getApiBaseUrl(): string {
  const configured = process.env.MOVIE_API_URL?.trim() || DEFAULT_MOVIE_API_URL;
  const url = new URL(configured);
  if (url.pathname === "/site" || url.pathname === "/site/") {
    url.pathname = "";
  }
  url.pathname = url.pathname.replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

function createApiUrl(path: string, params?: URLSearchParams): URL {
  const url = new URL(`${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`);
  if (params) {
    params.forEach((value, key) => url.searchParams.set(key, value));
  }
  return url;
}

async function getMovieApiJson<T>(path: string, params?: URLSearchParams): Promise<T> {
  const apiKey = process.env.MOVIE_API_KEY?.trim();
  if (!apiKey) {
    throw new MovieApiError("Movie API key is not configured on the server.", 503);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(createApiUrl(path, params), {
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      const message =
        response.status === 401
          ? "Movie API key was rejected."
          : response.status === 403
            ? "Movie API key is expired or disabled."
            : response.status === 429
              ? "Movie API daily request limit reached."
              : "Movie API is temporarily unavailable.";
      throw new MovieApiError(message, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof MovieApiError) throw error;
    throw new MovieApiError("Movie API could not be reached.", 502);
  } finally {
    clearTimeout(timeout);
  }
}

function languageNames(value: MovieApiRecord["languages"]): string[] {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[|,/]+/)
      : [];
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function normalizeQuality(value: string | undefined): string {
  const raw = value?.trim() ?? "";
  const match = raw.match(/(2160|1080|720|480|360)p/i);
  return match ? `${match[1]}p` : raw || "HD";
}

function qualityRank(value: string): number {
  const match = value.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function languageRank(value: string): number {
  const normalized = value.toLowerCase();
  if (normalized.includes("hindi")) return 0;
  if (normalized.includes("dual")) return 1;
  if (normalized.includes("english")) return 2;
  if (normalized === "original") return 3;
  return 4;
}

function numberOrNull(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function groupMovieSources(records: MovieApiRecord[], requestedYear?: string | number | null): MovieSource[] {
  const normalized = records
    .map((record) => {
      const id = record.id == null ? "" : String(record.id);
      if (!id) return null;
      const languages = languageNames(record.languages);
      const language = languages.length > 0 ? languages.join(" / ") : "Original";
      const quality = normalizeQuality(record.quality);
      const year = numberOrNull(record.year);
      return {
        id,
        title: record.name?.trim() || record.title?.trim() || "Untitled",
        year,
        quality,
        language,
        label: `${quality} · ${language}`,
        size: numberOrNull(record.size),
        sizeText: record.size_text?.trim() || null,
        fileName: record.file_name?.trim() || record.name?.trim() || record.title?.trim() || null,
        tmdbId: record.tmdb_id == null ? null : String(record.tmdb_id),
      } satisfies MovieSource;
    })
    .filter((source): source is MovieSource => source !== null);

  const targetYear = numberOrNull(requestedYear);
  const matchingYear = targetYear ? normalized.filter((source) => source.year === targetYear) : [];
  const candidates = matchingYear.length > 0 ? matchingYear : normalized;
  const unique = new Map<string, MovieSource>();

  for (const source of candidates) {
    const key = `${source.quality.toLowerCase()}|${source.language.toLowerCase()}`;
    if (!unique.has(key)) unique.set(key, source);
  }

  return Array.from(unique.values()).sort(
    (a, b) => languageRank(a.language) - languageRank(b.language) || qualityRank(b.quality) - qualityRank(a.quality),
  );
}

export async function searchMovieApi(
  title: string,
  options: { year?: string | number | null; quality?: string; language?: string } = {},
): Promise<MovieApiRecord[]> {
  const params = new URLSearchParams({ q: title.trim(), limit: "50" });
  const year = options.year == null ? "" : String(options.year).slice(0, 4);
  if (year) params.set("year", year);
  if (options.quality) params.set("quality", options.quality);
  if (options.language) params.set("language", options.language);

  const data = await getMovieApiJson<{
    results?: MovieApiRecord[];
    items?: MovieApiRecord[];
  } | MovieApiRecord[]>("/movies", params);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export async function getMovieStreamInfo(id: string): Promise<MovieApiStreamInfo> {
  return getMovieApiJson<MovieApiStreamInfo>(`/stream/${encodeURIComponent(id)}`);
}
