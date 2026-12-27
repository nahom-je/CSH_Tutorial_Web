// src/components/Navbar.jsx
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { BOT_USERNAME } from "../data/courses";
import logo from "../assets/LOGO.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: isHomePage ? "#orientation" : "/#orientation", label: "Orientation" },
    { href: isHomePage ? "#benefits"    : "/#benefits",    label: "Why CSH" },
    { href: isHomePage ? "#courses"     : "/#courses",     label: "Courses" },
    { href: isHomePage ? "#pricing"     : "/#pricing",     label: "Pricing" },
    { href: isHomePage ? "#how"         : "/#how",         label: "How It Works" },
    { href: isHomePage ? "#faq"         : "/#faq",         label: "FAQ" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-border bg-background transition-shadow duration-150 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 font-[var(--font-display)] text-lg font-extrabold tracking-tight text-primary no-underline hover:text-primary"
          aria-label="CSH Tutorial Home"
        >
          <img
            src={logo}
            alt="CSH Tutorial Logo"
            className="h-9 w-9 rounded-full object-cover"
          />
          <span>CSH Tutorial</span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-5 md:flex">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="whitespace-nowrap text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/exam"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-secondary/25 bg-[var(--secondary-light)] px-3.5 text-xs font-bold text-[var(--secondary-dark)] transition-opacity hover:opacity-90"
          >
            🎯 Mock Exam
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-border text-primary"
                  aria-label="Toggle navigation"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[82vw] max-w-sm bg-background p-5">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 font-[var(--font-display)] text-lg font-extrabold text-primary">
                  <img
                    src={logo}
                    alt="CSH Tutorial Logo"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span>CSH Tutorial</span>
                </SheetTitle>
              </SheetHeader>

              <div className="mt-4 flex flex-col gap-2">
                <Link
                  to="/exam"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  🎯 Mock Exam Portal
                </Link>

                <div className="my-2 flex flex-col divide-y divide-border/60">
                  {navLinks.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="py-3 text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>

                <a
                  href={`https://t.me/${BOT_USERNAME}?start=full`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-muted"
                >
                  🚀 Telegram Bot
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
