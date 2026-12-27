// src/components/HowItWorks.jsx
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const STEPS = [
  {
    n: 1,
    title: "Choose Your Plan",
    desc:  "Pick Semester 1, Semester 2, or the Full Year bundle from the pricing section.",
  },
  {
    n: 2,
    title: "Chat with the Bot",
    desc:  'Click "Get Access" — our Telegram bot will collect your details and show you the payment info.',
  },
  {
    n: 3,
    title: "Pay & Send Screenshot",
    desc:  "Pay the exact amount shown and send your screenshot + order code to @Umeribnukedir on Telegram.",
  },
  {
    n: 4,
    title: "Get Your Access Links",
    desc:  "After confirming your payment, the bot sends you private channel invite links and PDF materials.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how"
      aria-labelledby="how-heading"
      className="border-b border-border bg-background py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          🗺️ The Process
        </Badge>
        <h2
          id="how-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Get access in{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            4 simple steps
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          No complicated sign-ups. Everything happens right inside Telegram.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Card
              key={step.n}
              className="border-border bg-card text-center shadow-xs transition-colors hover:border-primary/40"
            >
              <CardContent className="flex flex-col items-center p-6">
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary font-[var(--font-display)] text-lg font-extrabold text-primary-foreground"
                  aria-label={`Step ${step.n}`}
                >
                  {step.n}
                </div>
                <h3 className="font-[var(--font-display)] text-base font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Alert className="mt-8 border-amber-300 bg-amber-50 text-amber-950">
          <AlertTriangle className="h-5 w-5 text-amber-700" />
          <AlertTitle className="font-bold text-amber-900">Safety Notice</AlertTitle>
          <AlertDescription className="text-sm text-amber-900">
            Only pay to the official account holder name shown in the bot. Nobody else is authorized
            to collect payments for CSH Tutorial. If someone else asks for payment, report it to
            @Umeribnukedir immediately.
          </AlertDescription>
        </Alert>
      </div>
    </section>
  );
}
