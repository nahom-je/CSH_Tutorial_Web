// src/components/PaymentMethods.jsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const METHODS = [
  {
    icon: "📱",
    name: "TeleBirr",
    desc: "Ethiopia's most popular mobile payment. Pay directly from your phone.",
  },
  {
    icon: "🏦",
    name: "CBE (Commercial Bank of Ethiopia)",
    desc: "Bank transfer or CBE Birr. Widely available across the country.",
  },
];

export default function PaymentMethods() {
  return (
    <section
      id="payment"
      aria-labelledby="payment-heading"
      className="border-b border-border bg-slate-50/70 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          💳 Payment
        </Badge>
        <h2
          id="payment-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Accepted{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            payment methods
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Payment details are shared securely through the bot after you choose your plan.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {METHODS.map((m) => (
            <Card key={m.name} className="border-border bg-card shadow-xs">
              <CardContent className="flex items-center gap-4 p-6">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-slate-50 text-3xl"
                  aria-hidden="true"
                >
                  {m.icon}
                </span>
                <div>
                  <div className="font-[var(--font-display)] text-lg font-extrabold text-foreground">
                    {m.name}
                  </div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {m.desc}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="mt-5 text-sm text-muted-foreground">
          🔒 Account numbers are only shared inside the Telegram bot — never on this page.
        </p>
      </div>
    </section>
  );
}
