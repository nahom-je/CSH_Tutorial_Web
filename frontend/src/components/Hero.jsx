// src/components/Hero.jsx
import { Link } from "react-router-dom";
import { BOT_USERNAME, SEM_PRICE, COURSES } from "../data/courses";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function Hero() {
  const sem1Count = COURSES.sem1Natural.length + COURSES.sem1Social.length;

  return (
    <section
      id="home"
      aria-label="Hero"
      className="border-b border-border bg-gradient-to-b from-slate-50/70 to-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Badge
            variant="outline"
            className="mb-5 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1.5 text-xs font-bold text-primary"
          >
            🏛️ For Jimma University (JU) Freshmen
          </Badge>

          <h1 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
            Ace Your{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Freshman Year
            </span>
            <br />
            with CSH Tutorial
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Structured video lessons + verified study materials for Semester 1 (Natural &amp; Social Science).
            Pay once, learn at your own pace.
          </p>

          <div className="mt-8 flex w-full flex-col flex-wrap items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <a
              id="hero-cta-sem1"
              href={`https://t.me/${BOT_USERNAME}?start=sem1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:text-base"
            >
              🚀 Get Semester 1 — {SEM_PRICE} ETB
            </a>
            <a
              id="hero-cta-video"
              href="#orientation"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#C5D4EE] bg-[var(--primary-light)] px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-[#DCE7FC] sm:text-base"
            >
              ▶ Watch 2-Min Guide
            </a>
            <Link
              to="/exam"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-secondary/30 bg-[var(--secondary-light)] px-5 py-3 text-sm font-semibold text-[var(--secondary-dark)] transition-colors hover:bg-[#D5F2EE] sm:text-base"
            >
              🎯 Mock Exam
            </Link>
            <a
              id="hero-cta-plans"
              href="#pricing"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-muted sm:text-base"
            >
              📘 See Plans &amp; Courses
            </a>
          </div>

          <Card className="mt-10 grid w-full max-w-2xl grid-cols-1 divide-y divide-border rounded-2xl border border-border bg-card p-0 shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-4 text-center">
              <div className="font-[var(--font-display)] text-2xl font-extrabold text-foreground tabular-nums">
                {sem1Count}
              </div>
              <div className="mt-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Semester 1 Courses
              </div>
            </div>
            <div className="px-5 py-4 text-center">
              <div className="font-[var(--font-display)] text-2xl font-extrabold text-foreground tabular-nums">
                {SEM_PRICE} ETB
              </div>
              <div className="mt-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Semester 1 Access
              </div>
            </div>
            <div className="px-5 py-4 text-center">
              <div className="font-[var(--font-display)] text-2xl font-extrabold text-foreground tabular-nums">
                24/7
              </div>
              <div className="mt-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Private Channel Access
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
