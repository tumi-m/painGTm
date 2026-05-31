"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Target, BarChart3 } from "lucide-react";
import type { Run } from "@/lib/types";
import { AgentTimeline } from "@/components/AgentTimeline";
import { LeadCard } from "@/components/LeadCard";
import { Badge } from "@/components/ui";

export function RunView({ id, initial }: { id: string; initial: Run | null }) {
  const [run, setRun] = useState<Run | null>(initial);
  const [tab, setTab] = useState<"leads" | "icp" | "market">("leads");

  useEffect(() => {
    if (run?.status === "complete" || run?.status === "error") return;
    const t = setInterval(async () => {
      try {
        const res = await fetch(`/api/runs/${id}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setRun(data.run);
          if (data.run?.status === "complete" || data.run?.status === "error") {
            clearInterval(t);
          }
        }
      } catch {
        /* keep polling */
      }
    }, 1500);
    return () => clearInterval(t);
  }, [id, run?.status]);

  if (!run) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-20 text-center text-muted-foreground">
        Run not found. <Link href="/dashboard" className="text-primary underline">Back to dashboard</Link>
      </div>
    );
  }

  const leads = run.leads ?? [];
  const verified = leads.filter((l) => l.email_verification === "valid").length;
  const ready = leads.filter((l) => l.sequence?.length).length;
  const totalEmails = leads.reduce((n, l) => n + (l.sequence?.length ?? 0), 0);
  const avgFit = leads.length ? Math.round(leads.reduce((n, l) => n + l.fit_score, 0) / leads.length) : 0;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{run.profile?.company_name || run.url}</h1>
        <Badge tone={run.status === "complete" ? "primary" : run.status === "error" ? "danger" : "warn"}>
          {run.status}
        </Badge>
        <span className="font-mono text-xs text-muted-foreground">{run.url}</span>
      </div>
      {run.profile?.one_liner && <p className="mt-1 text-muted-foreground">{run.profile.one_liner}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* left: pipeline + analytics */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Pipeline
            </h2>
            <AgentTimeline steps={run.steps} />
          </div>

          <div className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              <BarChart3 className="h-4 w-4" /> Analytics
            </h2>
            <div className="grid grid-cols-2 gap-3 text-center">
              <Stat label="Leads" value={leads.length} />
              <Stat label="Verified" value={verified} />
              <Stat label="Sequences" value={ready} />
              <Stat label="Emails" value={totalEmails} />
              <Stat label="Avg fit" value={`${avgFit}%`} />
              <Stat label="Meetings" value={0} />
            </div>
          </div>
        </div>

        {/* right: tabs */}
        <div>
          <div className="mb-4 flex gap-1 rounded-lg border border-border bg-card p-1 text-sm">
            <TabBtn active={tab === "leads"} onClick={() => setTab("leads")}>Leads ({leads.length})</TabBtn>
            <TabBtn active={tab === "icp"} onClick={() => setTab("icp")}>ICP</TabBtn>
            <TabBtn active={tab === "market"} onClick={() => setTab("market")}>Market</TabBtn>
          </div>

          {tab === "leads" && (
            <div className="space-y-3">
              {leads.length === 0 ? (
                <div className="card p-10 text-center text-muted-foreground shimmer">
                  Agents are working… leads will appear here as they're found.
                </div>
              ) : (
                leads.map((l) => <LeadCard key={l.id} lead={l} />)
              )}
            </div>
          )}

          {tab === "icp" && run.profile && (
            <div className="space-y-4">
              <div className="card p-5">
                <h3 className="flex items-center gap-2 font-semibold"><Target className="h-4 w-4 text-primary" /> Core problem you solve</h3>
                <p className="mt-2 text-sm text-muted-foreground">{run.profile.core_problem}</p>
              </div>
              <div className="card p-5">
                <h3 className="font-semibold">Value props</h3>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {run.profile.value_props.map((v, i) => <li key={i}>• {v}</li>)}
                </ul>
              </div>
              <div className="card grid gap-4 p-5 sm:grid-cols-2">
                <Field label="Industries" items={run.profile.icp.industries} />
                <Field label="Decision-maker titles" items={run.profile.icp.titles} />
                <Field label="Geographies" items={run.profile.icp.geographies} />
                <Field label="Buying signals" items={run.profile.icp.buying_signals} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Company size</p>
                  <p className="mt-1 text-sm">{run.profile.icp.company_size}</p>
                </div>
              </div>
            </div>
          )}

          {tab === "market" && run.market && (
            <div className="space-y-4">
              <div className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Total addressable market</p>
                <p className="mt-1 text-xl font-bold text-gradient">{run.market.tam_estimate}</p>
                <p className="mt-3 text-sm text-muted-foreground">{run.market.recommended_targeting}</p>
              </div>
              <div className="space-y-2">
                {run.market.segments.map((s) => (
                  <div key={s.name} className="card p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{s.name}</span>
                      <Badge tone={s.fit_score >= 85 ? "primary" : "accent"}>{s.fit_score}% fit</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === "market" && !run.market && (
            <div className="card p-10 text-center text-muted-foreground shimmer">Mapping your market…</div>
          )}
          {tab === "icp" && !run.profile && (
            <div className="card p-10 text-center text-muted-foreground shimmer">Analyzing your website…</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-md px-3 py-1.5 font-medium transition ${
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Field({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <Badge key={i} tone="muted">{it}</Badge>
        ))}
      </div>
    </div>
  );
}
