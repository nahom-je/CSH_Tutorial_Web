// src/components/CustomDev.jsx — Custom Development CTA Banner
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function CustomDev() {
  return (
    <section
      aria-label="Custom development services"
      className="bg-slate-50/70 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Card className="overflow-hidden rounded-2xl border-primary bg-gradient-to-br from-[#0F294A] to-[#0B1C30] text-center text-white shadow-md">
          <CardContent className="flex flex-col items-center px-6 py-10 sm:px-10 sm:py-12">
            <Badge
              variant="outline"
              className="mb-5 h-auto rounded-full border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-amber-300 uppercase"
            >
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-400" />
              Available for Projects
            </Badge>

            <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Need a{" "}
              <span className="text-amber-400">Custom Website</span>{" "}
              or{" "}
              <span className="text-teal-300">Mobile App?</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              We design and build sleek, production-ready digital products tailored to
              your vision — from landing pages to full-stack applications.
            </p>

            <div className="mt-7 flex flex-col flex-wrap items-center justify-center gap-3 sm:flex-row">
              <a
                href="https://t.me/NahomJ2"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact on Telegram"
                className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-left text-white transition-colors hover:bg-white/20"
              >
                <span className="text-lg">✈️</span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    Telegram
                  </span>
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-white">
                    @NahomJ2
                  </span>
                </span>
                <span className="ml-1 rounded-md bg-white/10 px-2 py-0.5 font-[var(--font-mono)] text-xs text-slate-200">
                  +251 96 454 9757
                </span>
              </a>

              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                or
              </span>

              <a
                href="mailto:nahomjemberu22@gmail.com"
                aria-label="Contact via Email"
                className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-amber-400/35 bg-amber-500/15 px-5 py-2.5 text-left text-white transition-colors hover:bg-amber-500/25"
              >
                <span className="text-lg">✉️</span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
                    Email
                  </span>
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-white">
                    nahomjemberu22@gmail.com
                  </span>
                </span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-2" aria-hidden="true">
              {["React", "Node.js", "Mobile Apps", "UI/UX Design", "Telegram Bots", "Full-Stack"].map(
                (tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200"
                  >
                    {tag}
                  </Badge>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
