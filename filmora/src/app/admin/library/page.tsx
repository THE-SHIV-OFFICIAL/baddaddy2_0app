"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Film, Loader2 } from "lucide-react";

interface Source {
  id: string;
  title: string;
  year: number | null;
  quality: string;
  language: string;
  size: number | null;
  sizeText: string | null;
}

export default function MovieApiPage() {
  const [title, setTitle] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function checkApi(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setMessage("");
    setSources([]);
    try {
      const response = await fetch(`/api/movies/sources?title=${encodeURIComponent(title.trim())}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Movie API request failed.");
      setSources(Array.isArray(data?.sources) ? data.sources : []);
      if (!Array.isArray(data?.sources) || data.sources.length === 0) {
        setMessage("No matching quality/language sources were returned.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Movie API is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black">Movie API</h1>
        <Link href="/admin/dashboard" className="text-sm text-gray-400 hover:text-white">← Dashboard</Link>
      </div>
      <p className="text-sm text-gray-400">
        Playback sources now come from the Movie API. Set MOVIE_API_URL and MOVIE_API_KEY in your hosting settings; the key is never shown here.
      </p>
      <form onSubmit={checkApi} className="flex flex-wrap gap-3">
        <input
          className="min-w-0 flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-orange-500"
          placeholder="Movie title to check"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        <button className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-black disabled:opacity-60" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Check sources
        </button>
      </form>
      {message && <p className="text-sm text-gray-300">{message}</p>}
      {sources.length > 0 && (
        <ul className="space-y-2">
          {sources.map((source) => (
            <li key={source.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 p-3 text-sm">
              <div className="flex min-w-0 items-center gap-3">
                <Film className="h-4 w-4 shrink-0 text-orange-400" />
                <div className="min-w-0">
                  <div className="truncate font-semibold">{source.title}{source.year ? ` (${source.year})` : ""}</div>
                  <div className="truncate text-gray-500">{source.quality} · {source.language}</div>
                </div>
              </div>
              <span className="shrink-0 text-xs text-gray-400">{source.sizeText ?? (source.size ? `${Math.round(source.size / 1024 / 1024)} MB` : "Size n/a")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
