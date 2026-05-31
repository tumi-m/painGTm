"use client";

import { useState } from "react";
import {
  Building2, MapPin, Users2, ShieldCheck, ShieldAlert, ShieldX,
  ChevronDown, Mail, Sparkles,
} from "lucide-react";
import type { Lead, VerificationStatus } from "@/lib/types";
import { Badge } from "@/components/ui";

const VERIFY: Record<VerificationStatus, { tone: "primary" | "warn" | "danger" | "muted"; icon: typeof ShieldCheck; label: string }> = {
  valid: { tone: "primary", icon: ShieldCheck, label: "Verified" },
  risky: { tone: "warn", icon: ShieldAlert, label: "Risky" },
  invalid: { tone: "danger", icon: ShieldX, label: "Invalid" },
  unknown: { tone: "muted", icon: ShieldAlert, label: "Unchecked" },
};

export function LeadCard({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(false);
  const v = VERIFY[lead.email_verification];

  return (
    <div className="card overflow-hidden p-0">
      {/* header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted/40"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="truncate font-semibold">{lead.company}</span>
            <Badge tone={lead.fit_score >= 85 ? "primary" : lead.fit_score >= 70 ? "accent" : "muted"}>
              {lead.fit_score}% fit
            </Badge>
            <Badge tone={v.tone}>
              <v.icon className="h-3 w-3" /> {v.label}
            </Badge>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Users2 className="h-3 w-3" />{lead.employees}</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{lead.location}</span>
            <span>{lead.industry}</span>
          </div>
          <div className="mt-1 truncate text-sm">
            {lead.contact_name} · <span className="text-muted-foreground">{lead.contact_title}</span> ·{" "}
            <span className="font-mono text-xs text-primary">{lead.contact_email}</span>
          </div>
        </div>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
      </button>

      {/* body */}
      {open && (
        <div className="border-t border-border p-4">
          {lead.research && (
            <div className="mb-4 rounded-lg bg-muted/40 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-accent" /> Research
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{lead.research.summary}</p>
              <p className="mt-3 text-sm">
                <span className="font-medium text-foreground">Best hook: </span>
                <span className="text-muted-foreground">{lead.research.trigger}</span>
              </p>
              {lead.research.pain_points?.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {lead.research.pain_points.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {lead.sequence?.length ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Mail className="h-4 w-4 text-primary" /> Sequence ({lead.sequence.length} emails)
              </div>
              {lead.sequence.map((m) => (
                <EmailBlock key={m.step} subject={m.subject} body={m.body} step={m.step} offset={m.send_offset_days} rationale={m.rationale} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No sequence yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

function EmailBlock({
  subject, body, step, offset, rationale,
}: { subject: string; body: string; step: number; offset: number; rationale: string }) {
  const [subj, setSubj] = useState(subject);
  const [text, setText] = useState(body);
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
        <Badge tone="muted">{step === 1 ? "Initial" : `Follow-up ${step - 1}`}</Badge>
        <span>{offset === 0 ? "Day 0" : `+${offset} days`}</span>
      </div>
      <input
        value={subj}
        onChange={(e) => setSubj(e.target.value)}
        className="mb-2 w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm font-medium outline-none focus:ring-1 focus:ring-primary"
      />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={Math.min(12, text.split("\n").length + 1)}
        className="w-full resize-y rounded-md border border-border bg-card px-2 py-1.5 text-sm leading-relaxed outline-none focus:ring-1 focus:ring-primary"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Why this angle: </span>
        {rationale}
      </p>
    </div>
  );
}
