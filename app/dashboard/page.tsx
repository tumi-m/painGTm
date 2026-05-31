import Link from "next/link";
import { listRuns, supabaseConfigured } from "@/lib/store";
import { aiEnabled } from "@/lib/anthropic";
import { UrlForm } from "@/components/UrlForm";
import { Badge } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_TONE = {
  queued: "muted",
  running: "warn",
  complete: "primary",
  error: "danger",
} as const;

export default async function Dashboard() {
  let runs: Awaited<ReturnType<typeof listRuns>> = [];
  try {
    runs = await listRuns();
  } catch {
    runs = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-bold">Run your outbound</h1>
      <p className="mt-2 text-muted-foreground">
        Paste a website URL and the 7-agent pipeline does the rest.
      </p>

      {/* mode banner */}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <Badge tone={aiEnabled() ? "primary" : "muted"}>
          AI agents: {aiEnabled() ? "live (Claude)" : "demo / mock"}
        </Badge>
        <Badge tone={supabaseConfigured() ? "primary" : "muted"}>
          Storage: {supabaseConfigured() ? "Supabase" : "in-memory"}
        </Badge>
      </div>

      <div className="mt-6 card p-5">
        <UrlForm size="md" />
      </div>

      <div className="mt-12">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Recent runs
        </h2>
        {runs.length === 0 ? (
          <div className="mt-4 card p-10 text-center text-muted-foreground">
            No runs yet. Paste a URL above to launch your first one.
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {runs.map((r) => (
              <Link
                key={r.id}
                href={`/runs/${r.id}`}
                className="card flex items-center justify-between p-4 transition hover:border-primary/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{r.company || r.url}</span>
                    <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                    {r.url} · {r.lead_count} leads · {timeAgo(r.created_at)}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
