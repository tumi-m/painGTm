// Agent 3 — Prospecting
// Finds matching companies + decision-maker contacts. Uses the built-in mock
// universe by default; if APOLLO/HUNTER/SERPAPI keys exist this is where a real
// provider call would slot in (left as a clearly-marked integration point).

import type { CompanyProfile, Lead } from "../types";
import { uid } from "../utils";
import { MOCK_COMPANIES, syntheticCompany, MockCompany } from "./mock-companies";

function emailFor(name: string, domain: string): string {
  const [first = "info", last = ""] = name.toLowerCase().replace(/[^a-z ]/g, "").split(" ");
  return `${first}${last ? "." + last : ""}@${domain}`;
}

// Score a company against the ICP. Simple, explainable heuristic.
function fitScore(c: MockCompany, profile: CompanyProfile): number {
  let score = 55;
  if (profile.icp.industries.some((i) => i.toLowerCase() === c.industry.toLowerCase())) score += 25;
  if (profile.icp.titles.some((t) => c.contact_title.toLowerCase().includes(t.toLowerCase().split(" ")[0]))) score += 12;
  // size match (very rough)
  if (profile.icp.company_size && /\d/.test(profile.icp.company_size)) score += 5;
  score += Math.floor(Math.random() * 8);
  return Math.min(99, score);
}

export async function runProspecting(
  profile: CompanyProfile,
  count: number
): Promise<Lead[]> {
  // ── Integration point ──────────────────────────────────────
  // if (process.env.APOLLO_API_KEY) return await apolloSearch(profile, count);
  // if (process.env.HUNTER_API_KEY) return await hunterSearch(profile, count);
  // Falls back to the mock universe below.

  const pool: MockCompany[] = [];
  for (let i = 0; i < count; i++) {
    pool.push(i < MOCK_COMPANIES.length ? MOCK_COMPANIES[i] : syntheticCompany(i));
  }

  // Prefer companies whose industry is in the ICP, then fill the rest.
  const inIcp = pool.filter((c) =>
    profile.icp.industries.some((i) => i.toLowerCase() === c.industry.toLowerCase())
  );
  const rest = pool.filter((c) => !inIcp.includes(c));
  const ordered = [...inIcp, ...rest].slice(0, count);

  return ordered
    .map<Lead>((c) => ({
      id: uid("lead_"),
      company: c.company,
      domain: c.domain,
      industry: c.industry,
      employees: c.employees,
      location: c.location,
      contact_name: c.contact_name,
      contact_title: c.contact_title,
      contact_email: emailFor(c.contact_name, c.domain),
      email_verification: "unknown",
      fit_score: fitScore(c, profile),
      status: "new",
    }))
    .sort((a, b) => b.fit_score - a.fit_score);
}
