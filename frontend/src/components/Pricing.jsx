// src/components/Pricing.jsx
import { useState } from "react";
import { Check } from "lucide-react";
import { BOT_USERNAME, SEM_PRICE, FULL_YEAR_PRICE, COURSES } from "../data/courses";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PLANS = [
  {
    id:       "sem1",
    label:    "Semester 1",
    emoji:    "📘",
    price:    SEM_PRICE,
    desc:     "Everything you need for your first semester.",
    features: [
      "All Semester 1 courses (Natural & Social Streams)",
      "Structured video lessons",
      "PDF study guides",
      "Private Telegram channel access",
      "Lifetime access to materials",
      "Direct support via @Umeribnukedir",
    ],
    featured: true,
    badgeText: "🔥 Available Now — Active Plan",
    isAvailable: true,
  },
  {
    id:       "full",
    label:    "Full Year",
    emoji:    "🎓",
    price:    FULL_YEAR_PRICE,
    desc:     "All Semester 1 + Semester 2 courses bundle.",
    features: [
      "All Semester 1 & 2 courses (Full Access)",
      "Comprehensive video lessons",
      "Full PDF study guide collection",
      "Access to the private channel",
      "Lifetime access to materials",
      "Priority support via @Umeribnukedir",
    ],
    featured: false,
    badgeText: "⏳ S1 Active Now",
    isAvailable: false,
  },
  {
    id:       "sem2",
    label:    "Semester 2",
    emoji:    "📗",
    price:    SEM_PRICE,
    desc:     "Dedicated bundle for your second semester.",
    features: [
      `All ${COURSES.sem2.length} Semester 2 courses`,
      "Structured video lessons",
      "PDF study guides",
      "Private Telegram channel access",
      "Lifetime access to materials",
      "Direct support via @Umeribnukedir",
    ],
    featured: false,
    isAvailable: false,
  },
];

export default function Pricing() {
  const [showNotice, setShowNotice] = useState(false);

  const handlePlanClick = (e, plan) => {
    if (!plan.isAvailable) {
      e.preventDefault();
      setShowNotice(true);
    }
  };

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="border-b border-border bg-slate-50/70 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          💰 Simple Pricing
        </Badge>
        <h2
          id="pricing-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          One price.{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            All courses.
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          No subscriptions. No surprise charges. Pay once and get lifetime access
          to everything in your chosen semester bundle.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              id={`pricing-${plan.id}`}
              className={`bg-card ${
                plan.featured
                  ? "border-2 border-primary shadow-md"
                  : "border border-border shadow-xs"
              }`}
            >
              <CardContent className="flex h-full flex-col p-6 sm:p-7">
                {plan.badgeText && (
                  <Badge
                    variant="outline"
                    className={`mb-3 h-auto w-fit rounded-full px-3 py-1 text-xs font-bold ${
                      plan.featured
                        ? "border-secondary/30 bg-[var(--secondary-light)] text-[var(--secondary-dark)]"
                        : "border-amber-300 bg-amber-100 text-amber-800"
                    }`}
                  >
                    {plan.badgeText}
                  </Badge>
                )}

                <div className="font-[var(--font-display)] text-xl font-extrabold text-foreground">
                  {plan.emoji} {plan.label}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{plan.desc}</p>

                <div className="my-5 flex items-baseline gap-1.5 border-b border-border pb-5">
                  <span className="font-[var(--font-display)] text-4xl font-extrabold text-primary tabular-nums sm:text-5xl">
                    {plan.price}
                  </span>
                  <span className="text-base font-bold text-muted-foreground">ETB</span>
                </div>

                <ul
                  className="mb-7 flex flex-1 flex-col gap-3"
                  aria-label={`${plan.label} features`}
                >
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <a
                  id={`pricing-cta-${plan.id}`}
                  href={`https://t.me/${BOT_USERNAME}?start=${plan.id}`}
                  onClick={(e) => handlePlanClick(e, plan)}
                  target={plan.isAvailable ? "_blank" : undefined}
                  rel={plan.isAvailable ? "noopener noreferrer" : undefined}
                  aria-label={`Get ${plan.label} access for ${plan.price} ETB`}
                  className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold tabular-nums transition-colors ${
                    plan.featured
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-border bg-background text-primary hover:bg-muted"
                  }`}
                >
                  🚀 Get Access — {plan.price} ETB
                </a>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="mt-7 text-center text-xs text-muted-foreground sm:text-sm">
          💳 Payment via TeleBirr or CBE. Verified manually by @Umeribnukedir.
          Approval within a few hours on business days.
        </p>
      </div>

      {/* Notice Dialog for unavailable Semester 2 / Full Year plans */}
      <Dialog open={showNotice} onOpenChange={setShowNotice}>
        <DialogContent className="bg-background p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-[var(--font-display)] text-xl font-extrabold text-foreground">
              <span>📢</span> First Semester Available Now
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm leading-relaxed text-muted-foreground">
              We currently only have the registration open for the{" "}
              <strong className="text-foreground">First Semester plan ({SEM_PRICE} ETB)</strong>.
              Second semester courses are not yet prepared and will be announced as soon as they become available.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3 rounded-lg border border-border bg-slate-50 p-3.5">
            <span className="text-xl">📘</span>
            <div>
              <div className="text-sm font-bold text-foreground">
                Semester 1 Bundle ({SEM_PRICE} ETB)
              </div>
              <div className="text-xs text-muted-foreground">
                Includes Natural &amp; Social Science courses + video lessons &amp; study materials.
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <a
              href={`https://t.me/${BOT_USERNAME}?start=sem1`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowNotice(false)}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              👉 Get Semester 1 Plan — {SEM_PRICE} ETB
            </a>
            <Button
              type="button"
              variant="outline"
              className="min-h-10 w-full"
              onClick={() => setShowNotice(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
