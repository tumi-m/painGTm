# PainGTM — Your AI outbound sales team, from a single URL

> Paste your website. In ~60 seconds, **7 AI agents** map your market, find
> qualified companies, verify their emails, research each one, and write cold
> emails that sell **pain and ROI — not features**. Book meetings while you sleep.

PainGTM is a production-ready MVP of an AI outbound-sales SaaS (the
"AutoGTM / OutboundAI" concept). It's a true multi-agent pipeline built on
Next.js 15 + Claude, and it runs end-to-end **with zero API keys** thanks to a
built-in demo/mock mode — add keys to make each agent real.

---

## The 7-agent pipeline

```
URL ─▶ 1 Website Analysis ─▶ 2 Market Mapping ─▶ 3 Prospecting ─▶
       4 Email Verification ─▶ 5 Company Research ─▶ 6 Personalization ─▶ 7 Execution
```

| # | Agent | What it does | Real integration |
|---|-------|--------------|------------------|
| 1 | **Website Analysis** | Fetches your site, extracts product, the pain you solve, and a precise ICP | `fetch` + Claude |
| 2 | **Market Mapping** | TAM estimate, ranked segments, buying signals | Claude |
| 3 | **Prospecting** | Finds matching companies + decision-makers | Mock universe (Apollo/Hunter/SerpAPI hook ready) |
| 4 | **Email Verification** | Validates deliverability so you don't bounce | Hunter.io (syntax/heuristic fallback) |
| 5 | **Company Research** | News, hiring signals, specific pain points, best hook | Claude |
| 6 | **Personalization** | 3-step sequence per lead, anchored to ROI math | Claude |
| 7 | **Execution** | Schedules initial + follow-ups, sends first touch | Resend (demo-safe: off without a key) |

### The positioning: sell the pain, not the AI

Every sequence is built on the psychology that closes high-ticket outbound:
put a **number** on the prospect's problem. The canonical example —

> "A receptionist costs ~$60k/year — **$600k over 10 years** — versus a
> one-time AI setup."

— and the Personalization Agent adapts that ROI framing to each prospect's
industry and role, anchored to the specific company research.

---

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Anthropic
Claude (`@anthropic-ai/sdk`) · Supabase (Postgres, optional) · Resend (optional)
· lucide-react.

---

## Architecture

```
paingtm/
├── app/
│   ├── page.tsx                 ← Landing (pain-based positioning + pricing)
│   ├── dashboard/page.tsx       ← Paste URL · recent runs · mode banners
│   ├── runs/[id]/page.tsx       ← Live run view (polls progress)
│   └── api/
│       ├── run/route.ts         ← POST: create run + start pipeline
│       └── runs/[id]/route.ts   ← GET: poll a run · GET /api/runs lists them
├── lib/
│   ├── agents/
│   │   ├── orchestrator.ts      ← Runs the 7 agents, persists after each step
│   │   ├── website-analysis.ts  ← Agent 1
│   │   ├── market-mapping.ts    ← Agent 2
│   │   ├── prospecting.ts       ← Agent 3 (+ mock-companies.ts)
│   │   ├── email-verification.ts← Agent 4
│   │   ├── research.ts          ← Agent 5
│   │   ├── personalization.ts   ← Agent 6 (the copy engine)
│   │   └── execution.ts         ← Agent 7
│   ├── anthropic.ts             ← Claude wrapper (aiJSON) + aiEnabled()
│   ├── store.ts                 ← Supabase OR in-memory persistence
│   ├── types.ts                 ← Domain model
│   └── utils.ts
├── components/                  ← Nav, UrlForm, RunView, AgentTimeline, LeadCard, ui
└── supabase/schema.sql          ← runs + settings tables, RLS
```

---

## Quick start

```bash
npm install
npm run dev          # open http://localhost:3000
```

That's it — with **no `.env`** the app runs in **demo mode**: deterministic
sample leads, research, and ROI-driven email sequences so you can see the whole
pipeline immediately.

### Go live (optional, incremental)

Copy `.env.example` → `.env.local` and add only what you want:

| Key | Effect |
|-----|--------|
| `ANTHROPIC_API_KEY` | Agents use Claude instead of mock generators |
| `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | Runs persist in Postgres (run `supabase/schema.sql` first) |
| `HUNTER_API_KEY` | Real email verification |
| `APOLLO_API_KEY` / `SERPAPI_API_KEY` | Wire real prospecting in `lib/agents/prospecting.ts` (hook is marked) |
| `RESEND_API_KEY` + `EMAIL_FROM` | Actually send sequences |

The dashboard shows live badges for which mode each subsystem is in.

---

## How a run works

1. `POST /api/run { url }` creates a `Run` and kicks off `runPipeline()`.
2. The orchestrator runs the 7 agents in order, **saving after every step**.
3. `runs/[id]` polls `GET /api/runs/[id]` every 1.5s and renders the pipeline
   timeline, ICP, market map, analytics, and per-lead research + editable email
   sequences.

---

## Deploy

Deploys cleanly to **Vercel** (or Netlify — `netlify.toml` included). Add the
env vars you want from `.env.example`. For Supabase persistence in production,
set the Supabase vars (the in-memory store does not persist across serverless
invocations).

> Long pipeline runs: API routes set `maxDuration = 300`. On Vercel Hobby the
> limit is lower — use Supabase so progress persists and the client keeps
> polling, or move the pipeline to a background queue (Upstash/Supabase queues)
> for very large lead volumes.

---

## Roadmap (clearly-scoped next steps)

- Supabase Auth + multi-tenant workspaces (schema + RLS already included)
- Stripe billing for the Starter / Growth / Agency tiers on the landing page
- Real prospecting providers (Apollo/Hunter/SerpAPI) behind the marked hook
- Open/reply tracking pixels + reply-handling agent
- Mailbox warming + per-day send limits (Settings table included)
