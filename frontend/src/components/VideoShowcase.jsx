// src/components/VideoShowcase.jsx
import { useState, useRef } from "react";
import { Play } from "lucide-react";
import { BOT_USERNAME, MAIN_CHANNEL_LINK } from "../data/courses";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const HIGHLIGHTS = [
  {
    icon: "🎯",
    title: "JU Freshman Curriculum",
    desc: "Tailored specifically for Jimma University course outlines across Natural and Social science streams.",
  },
  {
    icon: "🗣️",
    title: "Bilingual Explanations",
    desc: "Short, crystal-clear summaries in Amharic & English to make complex lecture concepts easy to understand.",
  },
  {
    icon: "⚡",
    title: "Shortcuts & Problem Solving",
    desc: "Step-by-step methods for Maths, Physics, Logic, and Economics designed to save time during exams.",
  },
  {
    icon: "📝",
    title: "Past JU Exams Solved",
    desc: "Real mid and final exam questions broken down with complete answers and step-by-step reasoning.",
  },
];

export default function VideoShowcase() {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);

  const handlePlayClick = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <section
      id="orientation"
      aria-labelledby="video-heading"
      className="border-b border-border bg-background py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
          >
            🎬 Official Orientation
          </Badge>
          <h2
            id="video-heading"
            className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            How to Ace Your Freshman Year{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              with CSH
            </span>
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            በጅማ ዩኒቨርሲቲ Freshman A+ ውጤት እንዴት ማምጣት ይቻላል? Watch this quick 2-minute guide to see how CSH supports your academic success.
          </p>
        </div>

        {/* Video Player Card */}
        <div className="mx-auto mt-8 max-w-4xl">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-[#0B1C30] shadow-md">
            <div className="relative flex min-h-[245px] w-full items-center justify-center overflow-hidden bg-[#0B1C30] sm:aspect-video">
              <video
                ref={videoRef}
                className="block h-full w-full object-cover"
                src="/videos/csh-orientation.mp4"
                preload="metadata"
                controls={isPlaying}
                playsInline
                onEnded={() => setIsPlaying(false)}
                onPause={() => setIsPlaying(false)}
                onPlay={() => setIsPlaying(true)}
              />

              {!isPlaying && (
                <div
                  className="absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-center bg-gradient-to-b from-[#0B1C30]/60 to-[#0B1C30]/88 px-4 py-5 text-center select-none"
                  onClick={handlePlayClick}
                  role="button"
                  tabIndex={0}
                  aria-label="Play orientation video"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handlePlayClick();
                    }
                  }}
                >
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-white shadow-lg ring-4 ring-white/20 transition-transform hover:scale-105 sm:h-16 sm:w-16">
                    <Play className="ml-0.5 h-6 w-6 fill-current sm:h-7 sm:w-7" />
                  </div>

                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-primary/85 px-3 py-1 text-xs font-semibold text-white">
                    <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
                    2:06 Min • Watch Video
                  </span>

                  <h3 className="max-w-xl font-[var(--font-display)] text-base font-extrabold leading-snug text-white sm:text-xl">
                    Freshman በጅማ ዩኒቨርሲቲ A+ ውጤት እንዴት ማምጣት ይቻላል?
                  </h3>
                  <p className="mt-1 text-xs text-slate-200 sm:text-sm">
                    Tap anywhere to play with audio (Amharic &amp; English)
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 Feature Highlights */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <Card key={item.title} className="border-border bg-card shadow-xs">
              <CardContent className="flex flex-col gap-2 p-5">
                <span className="text-2xl" aria-hidden="true">
                  {item.icon}
                </span>
                <h4 className="font-[var(--font-display)] text-base font-bold text-foreground">
                  {item.title}
                </h4>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Banner */}
        <Card className="mt-8 border-border bg-slate-50 shadow-xs">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h4 className="font-[var(--font-display)] text-lg font-bold text-foreground">
                Ready to start your freshman semester with confidence?
              </h4>
              <p className="mt-1 text-sm text-muted-foreground">
                Join hundreds of JU students preparing ahead with CSH Tutorial.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <a
                id="video-cta-register"
                href={`https://t.me/${BOT_USERNAME}?start=video_orientation`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                🚀 Register on Telegram Bot
              </a>
              <a
                id="video-cta-channel"
                href={MAIN_CHANNEL_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-muted"
              >
                📢 Join Official Channel
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
