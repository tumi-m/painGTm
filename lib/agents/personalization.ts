// Agent 6 — Personalization
// Writes a 3-step cold-email sequence per lead that references the company's
// SPECIFIC situation (from the Research Agent) and sells PAIN + ROI, not
// features. This is the whole product's moat — the emails must feel hand-typed.

import { aiEnabled, aiJSON } from "../anthropic";
import type { CompanyProfile, EmailMessage, Lead } from "../types";

const SYSTEM = `You are the Personalization Agent — the best cold-email copywriter alive.
You write sequences that get REPLIES because they feel hand-written and name a
real, expensive pain the prospect already feels.

NON-NEGOTIABLE RULES:
- Sell PAIN and ROI, never features. Lead with the prospect's problem in their words.
- Use concrete money/time math wherever possible. Example pattern: a front-desk
  hire costs ~$60k/year — over $600k across 10 years — versus a one-time AI setup.
  Adapt the numbers to the prospect's role/industry; don't force the receptionist
  example if it doesn't fit.
- Reference the SPECIFIC company situation from the research (the trigger / pain),
  not generic flattery. One sharp, specific line beats three vague ones.
- Short. Initial email < 120 words. Follow-ups shorter. Plain text, no fluff,
  no buzzwords, 5th-8th grade reading level. One clear CTA (a low-friction ask
  like "worth a 10-min look?").
- Sound like a smart founder typing fast, not a marketer. No "I hope this finds
  you well", no "I wanted to reach out", no exclamation spam.

Write a 3-message sequence: (1) initial, (2) follow-up, (3) breakup/last-touch.

Return ONLY JSON:
{
  "sequence": [
    { "step": 1, "send_offset_days": 0, "subject": string, "body": string, "rationale": string },
    { "step": 2, "send_offset_days": 3, "subject": string, "body": string, "rationale": string },
    { "step": 3, "send_offset_days": 4, "subject": string, "body": string, "rationale": string }
  ]
}
Use the literal token [[SIGNATURE]] where the sender's signature goes. Address the
contact by first name only.`;

export async function personalizeLead(
  profile: CompanyProfile,
  lead: Lead
): Promise<EmailMessage[]> {
  if (aiEnabled()) {
    try {
      const out = await aiJSON<{ sequence: EmailMessage[] }>({
        system: SYSTEM,
        user:
          `SELLER (you represent them):\n${JSON.stringify(
            {
              company: profile.company_name,
              one_liner: profile.one_liner,
              core_problem_they_solve: profile.core_problem,
              value_props: profile.value_props,
            },
            null,
            2
          )}\n\nPROSPECT:\n${JSON.stringify(
            {
              company: lead.company,
              contact_first_name: lead.contact_name.split(" ")[0],
              title: lead.contact_title,
              industry: lead.industry,
              location: lead.location,
            },
            null,
            2
          )}\n\nRESEARCH (use the trigger + pain points):\n${JSON.stringify(lead.research, null, 2)}`,
        maxTokens: 1400,
        temperature: 0.85,
      });
      if (out?.sequence?.length) return out.sequence;
    } catch {
      /* fall through */
    }
  }
  return mockSequence(profile, lead);
}

export async function runPersonalization(
  profile: CompanyProfile,
  leads: Lead[]
): Promise<Lead[]> {
  return Promise.all(
    leads.map(async (lead) => ({ ...lead, sequence: await personalizeLead(profile, lead) }))
  );
}

function mockSequence(profile: CompanyProfile, lead: Lead): EmailMessage[] {
  const first = lead.contact_name.split(" ")[0];
  const trigger = lead.research?.trigger ?? `${lead.company} looks like it's growing fast`;
  const pain = lead.research?.pain_points?.[0] ?? "missed calls slipping to competitors";
  return [
    {
      step: 1,
      send_offset_days: 0,
      subject: `${lead.company} — the $600k front desk`,
      body:
        `${first} — ${trigger.toLowerCase()}\n\n` +
        `Quick math: one front-desk hire runs ~$60k/year. Over 10 years that's $600k — ` +
        `and they still clock out at 5pm while leads keep calling. Right now that probably ` +
        `looks like ${pain}.\n\n` +
        `${profile.company_name} replaces that with an AI setup that answers and books 24/7 — ` +
        `one-time setup, not a salary forever.\n\n` +
        `Worth a 10-min look at what it'd catch for ${lead.company}?\n\n[[SIGNATURE]]`,
      rationale:
        "Opens with the specific research trigger, then the $60k→$600k ROI math vs a one-time setup. Single low-friction CTA.",
    },
    {
      step: 2,
      send_offset_days: 3,
      subject: `re: ${lead.company} — the $600k front desk`,
      body:
        `${first} — following up. The part most ${lead.industry.toLowerCase()} owners don't price in: ` +
        `it's not just the salary, it's every after-hours lead that calls a competitor instead.\n\n` +
        `Happy to send a 2-minute teardown of what ${lead.company} is likely missing. Want it?\n\n[[SIGNATURE]]`,
      rationale: "Reframes the cost as opportunity loss and offers value (teardown) instead of a meeting ask.",
    },
    {
      step: 3,
      send_offset_days: 4,
      subject: `closing the loop`,
      body:
        `${first} — I'll stop here so I'm not cluttering your inbox.\n\n` +
        `If cutting a $60k/yr cost while catching more leads ever moves up the list for ${lead.company}, ` +
        `just reply "send it" and I'll get you the teardown.\n\n[[SIGNATURE]]`,
      rationale: "Polite breakup that keeps the door open with a one-word reply trigger.",
    },
  ];
}
