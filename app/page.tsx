import Link from "next/link";
import {
  Globe, Map, Users, ShieldCheck, Search, PenLine, Send,
  Check, Clock, Zap, TrendingUp,
} from "lucide-react";
import { UrlForm } from "@/components/UrlForm";

const AGENTS = [
  { icon: Globe, name: "Website Analysis", desc: "Reads your site and extracts what you do, the pain you kill, and your exact ICP." },
  { icon: Map, name: "Market Mapping", desc: "Sizes your TAM and ranks the segments most likely to buy right now." },
  { icon: Users, name: "Prospecting", desc: "Finds hundreds of matching companies and the decision-maker on each." },
  { icon: ShieldCheck, name: "Email Verification", desc: "Validates every address so your sequences don't bounce or burn your domain." },
  { icon: Search, name: "Company Research", desc: "Deep-dives each account — news, hiring signals, and the real pain points." },
  { icon: PenLine, name: "Personalization", desc: "Writes cold emails that reference each company's specific situation. Sells pain, not features." },
  { icon: Send, name: "Execution", desc: "Builds the initial email + follow-ups and sends with deliverability built in." },
];

const PRICING = [
  { name: "Starter", price: 99, tagline: "For solo founders", features: ["500 verified leads / mo", "AI research + personalization", "3-step sequences", "1 sending mailbox", "Email + reply tracking"] },
  { name: "Growth", price: 199, featured: true, tagline: "For indie hackers & small teams", features: ["2,000 verified leads / mo", "Everything in Starter", "3 sending mailboxes + warming", "A/B subject testing", "Priority models & support"] },
  { name: "Agency", price: 299, tagline: "For agencies & operators", features: ["6,000 verified leads / mo", "Everything in Growth", "Unlimited mailboxes", "Multiple workspaces / clients", "API access"] },
];

export default function Home() {
  return (
    <div className="relative">
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-5 pt-20 pb-16 text-center sm:pt-28">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            7 AI agents · one URL · ~60 seconds
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Your entire outbound sales team,
            <br className="hidden sm:block" />
            <span className="text-gradient"> from a single URL.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Paste your website. PainGTM finds your buyers, verifies their emails, researches each
            company, and writes cold emails that sell <span className="text-foreground font-semibold">pain and ROI</span> —
            not features. Book meetings while you sleep.
          </p>

          <div className="mx-auto mt-10 max-w-2xl">
            <UrlForm />
          </div>
        </div>
      </section>

      {/* ── Pain / ROI story ───────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" aria-hidden />
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Sell the pain, not the AI</p>
          <h2 className="mt-3 max-w-3xl text-2xl font-bold sm:text-3xl">
            “A receptionist costs you <span className="text-gradient">$60k/year</span>. That's
            <span className="text-gradient"> $600k</span> over a decade — versus a one-time AI setup.”
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            The emails that get replies don't pitch features. They put a number on the prospect's
            problem and make the math impossible to ignore. Every sequence PainGTM writes is built on
            that exact psychology — anchored to the specific company it's sent to.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Clock, stat: "< 60s", label: "From URL to ready-to-send sequences" },
              { icon: TrendingUp, stat: "Pain-first", label: "Copy anchored to ROI, not features" },
              { icon: Zap, stat: "Hundreds", label: "Qualified, verified leads per run" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-background/40 p-5">
                <s.icon className="h-5 w-5 text-primary" />
                <div className="mt-3 text-2xl font-bold">{s.stat}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── The 7 agents ───────────────────────────────────── */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">One pipeline. Seven specialists.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            A true multi-agent system. Each agent owns one job and hands off to the next — the same
            motion a full SDR + research + copy team runs, compressed into a minute.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((a, i) => (
            <div key={a.name} className="card group p-6 transition hover:border-primary/40">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary">
                  <a.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  Agent {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{a.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
            </div>
          ))}
          <div className="card flex flex-col justify-center bg-primary/5 p-6">
            <h3 className="text-lg font-semibold">Ready to watch it run?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Drop your URL and see all seven agents work live.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
            >
              Launch the app
            </Link>
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────── */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Priced to pay for itself in one meeting.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            One booked deal covers a year of PainGTM. Scale lead volume as you grow.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PRICING.map((p) => (
            <div
              key={p.name}
              className={`card relative p-7 ${p.featured ? "glow border-primary/50" : ""}`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.tagline}</p>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-4xl font-extrabold">${p.price}</span>
                <span className="mb-1 text-muted-foreground">/mo</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard"
                className={`mt-7 inline-flex h-11 w-full items-center justify-center rounded-lg font-semibold transition hover:opacity-90 ${
                  p.featured
                    ? "bg-primary text-primary-foreground"
                    : "border border-border text-foreground hover:bg-muted"
                }`}
              >
                Start with {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} PainGTM. Sell the pain, not the AI.</span>
          <div className="flex gap-5">
            <Link href="/#how" className="hover:text-foreground">How it works</Link>
            <Link href="/#pricing" className="hover:text-foreground">Pricing</Link>
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
