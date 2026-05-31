import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "PainGTM — Your AI outbound sales team",
  description:
    "Paste your URL. In 60 seconds, 7 AI agents map your market, find qualified companies, verify emails, research each one, and write cold emails that sell pain — not features. Book meetings while you sleep.",
  keywords: [
    "AI outbound sales",
    "cold email automation",
    "AI SDR",
    "go-to-market",
    "lead generation",
    "AI agents",
  ],
  openGraph: {
    title: "PainGTM — Your AI outbound sales team",
    description: "Paste your URL. 7 AI agents run your entire outbound motion in 60 seconds.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        <Nav />
        <main className="relative">{children}</main>
      </body>
    </html>
  );
}
