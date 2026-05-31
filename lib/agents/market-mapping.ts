// Agent 2 — Market Mapping
// Turns the ICP into a TAM estimate, ranked segments, and buying signals.

import { aiEnabled, aiJSON } from "../anthropic";
import type { CompanyProfile, MarketMap } from "../types";

const SYSTEM = `You are the Market Mapping Agent. Given a company profile + ICP,
define the addressable market and the highest-converting segments.

Return ONLY JSON:
{
  "tam_estimate": string,                 // human-readable, e.g. "~38,000 companies in US/Canada"
  "segments": [                           // 3-4, ranked best-first
    { "name": string, "description": string, "fit_score": number }  // fit_score 0-100
  ],
  "buying_signals": string[],             // 4-6 observable triggers to filter on
  "recommended_targeting": string         // one tight paragraph: who to hit first and why
}`;

export async function runMarketMapping(profile: CompanyProfile): Promise<MarketMap> {
  if (aiEnabled()) {
    try {
      return await aiJSON<MarketMap>({
        system: SYSTEM,
        user: `Company profile:\n${JSON.stringify(profile, null, 2)}`,
        maxTokens: 1200,
      });
    } catch {
      /* fall through */
    }
  }
  return mockMarket(profile);
}

function mockMarket(profile: CompanyProfile): MarketMap {
  const inds = profile.icp.industries;
  return {
    tam_estimate: "~42,000 qualifying companies across US & Canada",
    segments: [
      {
        name: `${inds[0] ?? "Core"} — owner-operated, 11-50 staff`,
        description:
          "Highest pain, fastest decision. Owner controls budget and feels the cost of every missed lead personally.",
        fit_score: 92,
      },
      {
        name: `${inds[1] ?? "Adjacent"} — multi-location, 51-200 staff`,
        description: "Bigger contracts, more seats, slightly longer cycle. Strong ROI story across locations.",
        fit_score: 81,
      },
      {
        name: "Recently funded / expanding",
        description: "Actively hiring and scaling ops — buying signal is loud and timing is ideal.",
        fit_score: 76,
      },
    ],
    buying_signals: profile.icp.buying_signals.length
      ? profile.icp.buying_signals
      : [
          "Hiring admin/front-desk roles",
          "Running paid ads",
          "Opening a new location",
          "Recent funding round",
        ],
    recommended_targeting:
      `Start with owner-operated ${inds[0] ?? "service"} businesses (11-50 staff) in ${profile.icp.geographies.join(" & ")}. ` +
      "They feel the pain most acutely, the owner is the buyer, and the ROI math (replacing a $60k/yr role) closes fast.",
  };
}
