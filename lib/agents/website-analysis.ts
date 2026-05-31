// Agent 1 — Website Analysis
// Reads the user's site and extracts product, the core problem it solves,
// and a precise Ideal Customer Profile (ICP) to aim the whole pipeline.

import { aiEnabled, aiJSON } from "../anthropic";
import type { CompanyProfile } from "../types";
import { domainFromUrl, normalizeUrl } from "../utils";

const SYSTEM = `You are the Website Analysis Agent inside an outbound-sales engine.
Given the raw text of a company's website, extract a sharp, sales-ready profile.

You think like a top SDR who sells PAIN and ROI, not features. The "core_problem"
must be the expensive, recurring pain this company removes for ITS customers —
stated in money/time terms wherever possible.

Return ONLY a JSON object with this exact shape:
{
  "company_name": string,
  "one_liner": string,
  "product_description": string,
  "core_problem": string,
  "value_props": string[],          // 3-5, outcome-oriented
  "icp": {
    "industries": string[],         // 3-6
    "company_size": string,         // e.g. "11-200 employees"
    "geographies": string[],        // e.g. ["United States","Canada"]
    "titles": string[],             // decision-maker titles to email
    "buying_signals": string[]      // 3-5 observable triggers worth targeting
  }
}`;

async function fetchSiteText(url: string): Promise<string> {
  try {
    const res = await fetch(normalizeUrl(url), {
      headers: { "User-Agent": "PainGTM-Bot/1.0 (+outbound research)" },
      signal: AbortSignal.timeout(12000),
    });
    const html = await res.text();
    // crude tag strip — good enough to feed the model
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.slice(0, 8000);
  } catch {
    return "";
  }
}

export async function runWebsiteAnalysis(url: string): Promise<CompanyProfile> {
  const domain = domainFromUrl(url);
  const siteText = await fetchSiteText(url);

  if (aiEnabled() && siteText.length > 200) {
    try {
      return await aiJSON<CompanyProfile>({
        system: SYSTEM,
        user: `Website URL: ${url}\nDomain: ${domain}\n\n--- SITE TEXT ---\n${siteText}`,
        maxTokens: 1500,
      });
    } catch {
      /* fall through to mock */
    }
  }

  return mockProfile(domain);
}

function mockProfile(domain: string): CompanyProfile {
  const name = domain.split(".")[0].replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    company_name: name || "Your Company",
    one_liner: `${name} helps service businesses replace expensive manual work with AI.`,
    product_description:
      `${name} is an AI platform that automates a high-cost, repetitive workflow for small and mid-sized businesses, replacing headcount with software.`,
    core_problem:
      "Service businesses lose money paying staff to do repetitive work (answering calls, booking, follow-ups). A single front-desk role costs ~$60k/year — over $600k across 10 years — and still misses leads after hours.",
    value_props: [
      "Capture every lead 24/7 without adding headcount",
      "Replace a $60k/yr role with a one-time AI setup",
      "Book more appointments while you sleep",
      "Show up first and respond fastest in your market",
    ],
    icp: {
      industries: ["Healthcare", "Home Services", "Legal", "Financial Services", "Automotive"],
      company_size: "11-200 employees",
      geographies: ["United States", "Canada"],
      titles: ["Owner", "Founder & CEO", "Practice Owner", "Managing Partner", "General Manager"],
      buying_signals: [
        "Actively hiring front-desk / admin roles",
        "Running paid ads but slow to respond to leads",
        "Multiple locations scaling operations",
        "Recent funding or expansion announcement",
      ],
    },
  };
}
