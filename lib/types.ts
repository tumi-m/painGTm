// ─────────────────────────────────────────────────────────────
// PainGTM — Domain types
// The whole outbound pipeline modelled as a single "Run" that moves
// through 7 agents and produces Leads, each with research + a sequence.
// ─────────────────────────────────────────────────────────────

export type AgentKey =
  | "website_analysis"
  | "market_mapping"
  | "prospecting"
  | "email_verification"
  | "research"
  | "personalization"
  | "execution";

export type AgentStatus = "pending" | "running" | "done" | "error";

export interface AgentStep {
  key: AgentKey;
  label: string;
  status: AgentStatus;
  detail?: string;
  started_at?: string;
  finished_at?: string;
}

export type RunStatus = "queued" | "running" | "complete" | "error";

// ── Agent 1: Website Analysis ────────────────────────────────
export interface CompanyProfile {
  company_name: string;
  one_liner: string;
  product_description: string;
  core_problem: string; // the pain THEY solve for their customers
  value_props: string[];
  icp: {
    industries: string[];
    company_size: string; // e.g. "11-200 employees"
    geographies: string[];
    titles: string[]; // decision-maker job titles to target
    buying_signals: string[];
  };
}

// ── Agent 2: Market Mapping ──────────────────────────────────
export interface MarketMap {
  tam_estimate: string; // human readable, e.g. "~42,000 companies in US/EU"
  segments: { name: string; description: string; fit_score: number }[];
  buying_signals: string[];
  recommended_targeting: string;
}

// ── Agent 3 + 4 + 5: Prospect / Verify / Research ────────────
export type VerificationStatus = "valid" | "risky" | "invalid" | "unknown";

export interface ResearchInsight {
  summary: string;
  recent_news: string[];
  hiring_signals: string[];
  pain_points: string[]; // specific to THIS company
  trigger: string; // the single best hook to open with
}

// ── Agent 6: Personalization (email sequence) ────────────────
export interface EmailMessage {
  step: number; // 1 = initial, 2+ = follow-ups
  send_offset_days: number; // days after previous step
  subject: string;
  body: string;
  rationale: string; // why this angle — for the user to review
}

// ── A single prospect that flows through every agent ─────────
export interface Lead {
  id: string;
  company: string;
  domain: string;
  industry: string;
  employees: string;
  location: string;
  contact_name: string;
  contact_title: string;
  contact_email: string;
  email_verification: VerificationStatus;
  fit_score: number; // 0-100
  research?: ResearchInsight;
  sequence?: EmailMessage[];
  status: "new" | "approved" | "sent" | "replied" | "meeting" | "bounced";
}

export interface Run {
  id: string;
  url: string;
  status: RunStatus;
  created_at: string;
  finished_at?: string;
  steps: AgentStep[];
  profile?: CompanyProfile;
  market?: MarketMap;
  leads: Lead[];
  error?: string;
}

export interface RunSummary {
  id: string;
  url: string;
  company?: string;
  status: RunStatus;
  created_at: string;
  lead_count: number;
}

export const AGENT_LABELS: Record<AgentKey, string> = {
  website_analysis: "Website Analysis",
  market_mapping: "Market Mapping",
  prospecting: "Prospecting",
  email_verification: "Email Verification",
  research: "Company Research",
  personalization: "Personalization",
  execution: "Execution & Sequencing",
};
