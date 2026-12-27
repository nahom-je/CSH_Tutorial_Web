// src/components/Footer.jsx
import { BOT_USERNAME, SEM_PRICE, FULL_YEAR_PRICE } from "../data/courses";
import { Separator } from "@/components/ui/separator";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Site footer" className="border-t border-border bg-background py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div>
            <span className="font-[var(--font-display)] text-lg font-extrabold text-primary">
              CSH Tutorial
            </span>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Structured course bundles for Ethiopian university freshmen.
              Videos, PDFs, and real support — all through Telegram.
            </p>
          </div>

          {/* Plans */}
          <div>
            <div className="mb-3 text-xs font-bold tracking-wider text-foreground uppercase">
              Plans
            </div>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <a
                  href={`https://t.me/${BOT_USERNAME}?start=sem1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-primary"
                >
                  📘 Semester 1 — {SEM_PRICE} ETB
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${BOT_USERNAME}?start=sem2`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-primary"
                >
                  📗 Semester 2 — {SEM_PRICE} ETB
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${BOT_USERNAME}?start=full`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-primary"
                >
                  🎓 Full Year — {FULL_YEAR_PRICE} ETB
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <div className="mb-3 text-xs font-bold tracking-wider text-foreground uppercase">
              Navigate
            </div>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><a href="#benefits" className="hover:text-primary">Why CSH Tutorial</a></li>
              <li><a href="#courses" className="hover:text-primary">Courses</a></li>
              <li><a href="#pricing" className="hover:text-primary">Pricing</a></li>
              <li><a href="#how" className="hover:text-primary">How It Works</a></li>
              <li><a href="#faq" className="hover:text-primary">FAQ</a></li>
            </ul>
          </div>

          {/* Contact & Channels */}
          <div>
            <div className="mb-3 text-xs font-bold tracking-wider text-foreground uppercase">
              Contact &amp; Channels
            </div>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://t.me/campus_study_hub"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Join our main Telegram channel"
                  className="hover:text-primary"
                >
                  📢 Main Channel (@campus_study_hub)
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${BOT_USERNAME}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open the CSH Tutorial Telegram bot"
                  className="hover:text-primary"
                >
                  🤖 @{BOT_USERNAME} (Bot)
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/Umeribnukedir"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contact Umeribnukedir on Telegram"
                  className="hover:text-primary"
                >
                  💬 Support: @Umeribnukedir
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} CSH Tutorial. All rights reserved.</p>
          <p>Built for Ethiopian freshmen 🇪🇹</p>
        </div>
      </div>
    </footer>
  );
}
