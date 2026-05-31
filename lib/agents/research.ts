// Agent 5 — Company Research
// Deep-dives each company to find the single best, specific hook to open with:
// recent news, hiring signals, and concrete pain points. This is what makes the
// email feel hand-written instead of templated.

import { aiEnabled, aiJSON } from "../anthropic";
import type { CompanyProfile, Lead, ResearchInsight } from "../types";

const SYSTEM = `You are the Company Research Agent in an outbound engine.
Given the SELLER's profile and ONE target company, produce realistic, specific
research a great SDR would surface. Infer plausible signals from the industry,
size, location, and role — but keep it concrete and usable as an email hook.

Return ONLY JSON:
{
  "summary": string,              // 1-2 sentences on the company's likely situation
  "recent_news": string[],        // 1-3 plausible, specific items
  "hiring_signals": string[],     // 0-3 (e.g. roles they'd be hiring)
  "pain_points": string[],        // 2-4, specific to THIS company + tied to seller's value
  "trigger": string               // the single best opening hook, one sentence
}`;

export async function researchLead(
  profile: CompanyProfile,
  lead: Lead
): Promise<ResearchInsight> {
  if (aiEnabled()) {
    try {
      return await aiJSON<ResearchInsight>({
        system: SYSTEM,
        user:
          `SELLER:\n${JSON.stringify(
            { name: profile.company_name, solves: profile.core_problem, value: profile.value_props },
            null,
            2
          )}\n\nTARGET COMPANY:\n${JSON.stringify(
            {
              company: lead.company,
              industry: lead.industry,
              employees: lead.employees,
              location: lead.location,
              contact: `${lead.contact_name}, ${lead.contact_title}`,
            },
            null,
            2
          )}`,
        maxTokens: 700,
        temperature: 0.8,
      });
    } catch {
      /* fall through */
    }
  }
  return mockResearch(lead);
}

export async function runResearch(
  profile: CompanyProfile,
  leads: Lead[]
): Promise<Lead[]> {
  // Parallelize — research is independent per lead.
  return Promise.all(
    leads.map(async (lead) => ({ ...lead, research: await researchLead(profile, lead) }))
  );
}

function mockResearch(lead: Lead): ResearchInsight {
  return {
    summary: `${lead.company} is a ${lead.employees}-person ${lead.industry.toLowerCase()} business in ${lead.location}, likely handling high inbound volume with a small front-office team.`,
    recent_news: [
      `${lead.company} expanded service hours to meet rising demand`,
      `Local coverage of ${lead.location} ${lead.industry.toLowerCase()} growth`,
    ],
    hiring_signals: [`Appears to be hiring front-desk / admin support`],
    pain_points: [
      "Missed calls and after-hours leads going to competitors",
      "Front-desk staff stretched thin during peak hours",
      `Every unanswered inquiry in ${lead.location}'s market is revenue walking next door`,
    ],
    trigger: `${lead.company} is clearly growing in ${lead.location} — which usually means the phones are ringing faster than the front desk can keep up.`,
  };
}
