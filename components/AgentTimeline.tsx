"use client";

import { Check, Loader2, Circle, X } from "lucide-react";
import type { AgentStep } from "@/lib/types";

export function AgentTimeline({ steps }: { steps: AgentStep[] }) {
  return (
    <ol className="space-y-1">
      {steps.map((s, i) => (
        <li key={s.key} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
                s.status === "done"
                  ? "border-primary bg-primary/15 text-primary"
                  : s.status === "running"
                  ? "border-amber-400 bg-amber-400/15 text-amber-400"
                  : s.status === "error"
                  ? "border-red-400 bg-red-400/15 text-red-400"
                  : "border-border text-muted-foreground"
              }`}
            >
              {s.status === "done" ? (
                <Check className="h-4 w-4" />
              ) : s.status === "running" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : s.status === "error" ? (
                <X className="h-4 w-4" />
              ) : (
                <Circle className="h-2 w-2" fill="currentColor" />
              )}
            </span>
            {i < steps.length - 1 && (
              <span className={`my-0.5 w-px flex-1 ${s.status === "done" ? "bg-primary/40" : "bg-border"}`} />
            )}
          </div>
          <div className="pb-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={s.status === "pending" ? "text-muted-foreground" : "font-medium"}>
                {s.label}
              </span>
            </div>
            {s.detail && <p className="mt-0.5 text-xs text-muted-foreground">{s.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
