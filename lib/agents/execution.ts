// Agent 7 — Execution & Sequencing
// Schedules the sequence (initial + follow-ups) and sends the first email when
// a Resend key is present. In MVP/demo mode it marks leads "approved" and
// records what WOULD be sent, so nothing goes out by accident.

import { Resend } from "resend";
import type { CompanyProfile, Lead } from "../types";

export interface ExecutionResult {
  scheduled: number;
  sent: number;
  sendingEnabled: boolean;
  note: string;
}

function renderSignature(profile: CompanyProfile): string {
  return `${profile.company_name}\n${profile.one_liner}`;
}

export async function runExecution(
  profile: CompanyProfile,
  leads: Lead[],
  opts?: { autoSendFirst?: boolean }
): Promise<{ leads: Lead[]; result: ExecutionResult }> {
  const sendingEnabled = !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
  let sent = 0;
  let scheduled = 0;

  const resend = sendingEnabled ? new Resend(process.env.RESEND_API_KEY) : null;
  const signature = renderSignature(profile);

  const out: Lead[] = [];
  for (const lead of leads) {
    if (!lead.sequence?.length || lead.email_verification === "invalid") {
      out.push(lead);
      continue;
    }
    scheduled += lead.sequence.length;

    // Only auto-send to verified addresses, and only the first touch.
    const canSend =
      sendingEnabled &&
      opts?.autoSendFirst &&
      lead.email_verification === "valid";

    if (canSend && resend) {
      const first = lead.sequence[0];
      try {
        await resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: lead.contact_email,
          subject: first.subject,
          text: first.body.replace(/\[\[SIGNATURE\]\]/g, signature),
        });
        sent++;
        out.push({ ...lead, status: "sent" });
        continue;
      } catch {
        out.push({ ...lead, status: "approved" });
        continue;
      }
    }

    out.push({ ...lead, status: "approved" });
  }

  return {
    leads: out,
    result: {
      scheduled,
      sent,
      sendingEnabled,
      note: sendingEnabled
        ? opts?.autoSendFirst
          ? `Sent ${sent} first-touch emails; remaining steps scheduled.`
          : "Sending is configured. First touches are queued for review before send."
        : "Demo mode: sequences built & scheduled, but no RESEND_API_KEY — nothing was emailed.",
    },
  };
}
