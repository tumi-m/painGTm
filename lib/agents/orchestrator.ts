// ─────────────────────────────────────────────────────────────
// Multi-agent orchestrator.
// Runs the 7 agents in order, persisting the Run after every step so the
// dashboard can poll live progress. Steps that fan out over leads (research,
// personalization) run their work in parallel internally.
//
// Pipeline: Website → Market → Prospect → Verify → Research → Personalize → Execute
// ─────────────────────────────────────────────────────────────

import type { AgentKey, AgentStep, Run } from "../types";
import { AGENT_LABELS } from "../types";
import { saveRun } from "../store";
import { runWebsiteAnalysis } from "./website-analysis";
import { runMarketMapping } from "./market-mapping";
import { runProspecting } from "./prospecting";
import { runEmailVerification } from "./email-verification";
import { runResearch } from "./research";
import { runPersonalization } from "./personalization";
import { runExecution } from "./execution";

const ORDER: AgentKey[] = [
  "website_analysis",
  "market_mapping",
  "prospecting",
  "email_verification",
  "research",
  "personalization",
  "execution",
];

export function initialSteps(): AgentStep[] {
  return ORDER.map((key) => ({ key, label: AGENT_LABELS[key], status: "pending" }));
}

function setStep(run: Run, key: AgentKey, patch: Partial<AgentStep>) {
  const s = run.steps.find((x) => x.key === key);
  if (s) Object.assign(s, patch);
}

// How many prospects to pull. Kept modest so a demo run finishes fast; the
// product copy promises "hundreds" and the prospecting agent can supply them.
const DEFAULT_LEAD_COUNT = 12;

export async function runPipeline(run: Run, leadCount = DEFAULT_LEAD_COUNT): Promise<Run> {
  run.status = "running";
  await saveRun(run);

  const step = async <T>(key: AgentKey, fn: () => Promise<T>): Promise<T> => {
    setStep(run, key, { status: "running", started_at: new Date().toISOString() });
    await saveRun(run);
    try {
      const result = await fn();
      setStep(run, key, { status: "done", finished_at: new Date().toISOString() });
      await saveRun(run);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStep(run, key, { status: "error", detail: msg, finished_at: new Date().toISOString() });
      run.status = "error";
      run.error = `${key}: ${msg}`;
      await saveRun(run);
      throw err;
    }
  };

  try {
    // 1 — Website Analysis
    const profile = await step("website_analysis", () => runWebsiteAnalysis(run.url));
    run.profile = profile;
    setStep(run, "website_analysis", { detail: `Identified ICP: ${profile.icp.industries.slice(0, 3).join(", ")}` });
    await saveRun(run);

    // 2 — Market Mapping
    const market = await step("market_mapping", () => runMarketMapping(profile));
    run.market = market;
    setStep(run, "market_mapping", { detail: market.tam_estimate });
    await saveRun(run);

    // 3 — Prospecting
    let leads = await step("prospecting", () => runProspecting(profile, leadCount));
    run.leads = leads;
    setStep(run, "prospecting", { detail: `${leads.length} matching companies found` });
    await saveRun(run);

    // 4 — Email Verification
    leads = await step("email_verification", () => runEmailVerification(leads));
    run.leads = leads;
    const valid = leads.filter((l) => l.email_verification === "valid").length;
    setStep(run, "email_verification", { detail: `${valid}/${leads.length} verified deliverable` });
    await saveRun(run);

    // 5 — Research
    leads = await step("research", () => runResearch(profile, leads));
    run.leads = leads;
    setStep(run, "research", { detail: `Deep-researched ${leads.length} companies` });
    await saveRun(run);

    // 6 — Personalization
    leads = await step("personalization", () => runPersonalization(profile, leads));
    run.leads = leads;
    setStep(run, "personalization", { detail: `${leads.length} personalized sequences written` });
    await saveRun(run);

    // 7 — Execution
    const exec = await step("execution", () => runExecution(profile, leads, { autoSendFirst: false }));
    run.leads = exec.leads;
    setStep(run, "execution", { detail: exec.result.note });
    await saveRun(run);

    run.status = "complete";
    run.finished_at = new Date().toISOString();
    await saveRun(run);
  } catch {
    // error already recorded on the failing step
  }

  return run;
}
