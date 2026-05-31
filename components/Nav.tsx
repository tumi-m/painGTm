import Link from "next/link";
import { Zap } from "lucide-react";

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Zap className="h-4 w-4" fill="currentColor" />
          </span>
          <span className="text-lg">
            Pain<span className="text-gradient">GTM</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/#how" className="hidden rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            How it works
          </Link>
          <Link href="/#pricing" className="hidden rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            Pricing
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Launch app
          </Link>
        </nav>
      </div>
    </header>
  );
}
