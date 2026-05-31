"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

export function UrlForm({ size = "lg" }: { size?: "md" | "lg" }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      router.push(`/runs/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start run");
      setLoading(false);
    }
  }

  const tall = size === "lg";

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-0 sm:rounded-xl sm:border sm:border-border sm:bg-card sm:p-1.5 ${
          tall ? "" : ""
        }`}
      >
        <input
          type="text"
          inputMode="url"
          autoComplete="off"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="yourcompany.com"
          disabled={loading}
          className={`w-full flex-1 rounded-xl border border-border bg-card px-4 font-mono text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary sm:rounded-lg sm:border-0 sm:bg-transparent sm:focus:ring-0 ${
            tall ? "h-14 text-lg" : "h-12 text-base"
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 sm:rounded-lg ${
            tall ? "h-14 px-7 text-lg" : "h-12 px-5"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Running agents…
            </>
          ) : (
            <>
              Run my outbound <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <p className="mt-3 text-sm text-muted-foreground">
        No signup needed to try. 7 agents run live · ~60 seconds · works in demo mode with zero API keys.
      </p>
    </form>
  );
}
