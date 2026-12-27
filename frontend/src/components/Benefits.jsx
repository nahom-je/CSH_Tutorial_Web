// src/components/Benefits.jsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const BENEFITS = [
  {
    icon: "🎯",
    title: "Curriculum-Aligned",
    desc: "Every video and PDF is mapped to your actual Ethiopian university freshman syllabus — no irrelevant content.",
  },
  {
    icon: "📱",
    title: "Mobile-First Delivery",
    desc: "Access everything through Telegram. No app to install, no data-hungry platform. Works on any phone.",
  },
  {
    icon: "⚡",
    title: "Pay Once, Keep Forever",
    desc: "A one-time flat fee of 399 ETB per semester. No subscriptions, no hidden fees, no expiry.",
  },
  {
    icon: "🤝",
    title: "Real Support",
    desc: "Stuck? Message @Umeribnukedir directly on Telegram. We respond fast and we care about your success.",
  },
];

export default function Benefits() {
  return (
    <section
      id="benefits"
      aria-labelledby="benefits-heading"
      className="border-b border-border bg-slate-50/70 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          ✨ Why CSH Tutorial
        </Badge>
        <h2
          id="benefits-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Everything you need to{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            pass your first year
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          We took the stress out of freshman year by giving you one structured
          bundle with everything — videos, notes, and direct support.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <Card
              key={b.title}
              className="border-border bg-card shadow-xs transition-colors hover:border-primary/40"
            >
              <CardContent className="flex flex-col gap-2 p-6">
                <span className="text-3xl" aria-hidden="true">
                  {b.icon}
                </span>
                <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-foreground">
                  {b.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {b.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
