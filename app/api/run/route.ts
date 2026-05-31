import { NextRequest, NextResponse } from "next/server";
import { initialSteps, runPipeline } from "@/lib/agents/orchestrator";
import { saveRun } from "@/lib/store";
import type { Run } from "@/lib/types";
import { normalizeUrl, uid } from "@/lib/utils";

export const runtime = "nodejs";
export const maxDuration = 300;

// POST /api/run  { url }  → creates a run and starts the pipeline.
export async function POST(req: NextRequest) {
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.url || typeof body.url !== "string" || body.url.trim().length < 3) {
    return NextResponse.json({ error: "A website URL is required" }, { status: 400 });
  }

  const run: Run = {
    id: uid("run_"),
    url: normalizeUrl(body.url),
    status: "queued",
    created_at: new Date().toISOString(),
    steps: initialSteps(),
    leads: [],
  };

  await saveRun(run);

  // Fire-and-forget. The client polls GET /api/runs/[id] for live progress.
  // (On serverless this runs within the request's lifetime up to maxDuration.)
  runPipeline(run).catch((err) => console.error("pipeline error", err));

  return NextResponse.json({ id: run.id }, { status: 201 });
}
