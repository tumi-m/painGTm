// Agent 4 — Email Verification
// Validates deliverability so sequences don't bounce. Uses Hunter.io's verifier
// when HUNTER_API_KEY is set; otherwise applies syntax + heuristic checks.

import type { Lead, VerificationStatus } from "../types";

const ROLE_PREFIXES = ["info", "admin", "support", "contact", "sales", "hello", "office"];

function heuristicVerify(email: string): VerificationStatus {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!valid) return "invalid";
  const local = email.split("@")[0];
  if (ROLE_PREFIXES.includes(local)) return "risky"; // role-based, lower deliverability
  return "valid";
}

async function hunterVerify(email: string, key: string): Promise<VerificationStatus> {
  try {
    const res = await fetch(
      `https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(email)}&api_key=${key}`,
      { signal: AbortSignal.timeout(8000) }
    );
    const json = await res.json();
    const status = json?.data?.status as string | undefined;
    if (status === "valid") return "valid";
    if (status === "accept_all" || status === "webmail" || status === "unknown") return "risky";
    if (status === "invalid" || status === "disposable") return "invalid";
    return "unknown";
  } catch {
    return heuristicVerify(email);
  }
}

export async function runEmailVerification(leads: Lead[]): Promise<Lead[]> {
  const key = process.env.HUNTER_API_KEY;
  return Promise.all(
    leads.map(async (lead) => ({
      ...lead,
      email_verification: key
        ? await hunterVerify(lead.contact_email, key)
        : heuristicVerify(lead.contact_email),
    }))
  );
}
