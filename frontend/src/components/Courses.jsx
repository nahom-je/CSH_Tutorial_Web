// src/components/Courses.jsx
import { useState } from "react";
import { COURSES, BOT_USERNAME } from "../data/courses";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function CourseCard({ course }) {
  return (
    <Card className="border-border bg-card shadow-xs transition-colors hover:border-primary/40">
      <CardContent className="flex h-full flex-col gap-2 p-5">
        <span className="text-2xl" aria-hidden="true">
          {course.icon}
        </span>
        <h3 className="mt-1 font-[var(--font-display)] text-base font-bold text-foreground">
          {course.name}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>
        {course.curriculumUrl && (
          <div className="pt-2">
            <a
              href={course.curriculumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-secondary underline-offset-4 hover:underline"
              title="View Official Jimma University Curriculum"
            >
              🏛️ Official JU Curriculum ↗
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Courses() {
  const [stream, setStream] = useState("natural"); // "natural" | "social"

  const sem1Courses = stream === "natural" ? COURSES.sem1Natural : COURSES.sem1Social;

  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="border-b border-border bg-background py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          📚 Course Library
        </Badge>
        <h2
          id="courses-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Jimma University{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Freshman Courses
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Structured video lessons, lecture notes, and PDF study guides for every
          course in your curriculum. Specifically aligned for Jimma University (JU) freshmen.
        </p>

        {/* Stream Selector */}
        <div className="mt-7 flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-slate-50/70 p-4 sm:flex-row sm:items-center">
          <span className="text-sm font-semibold text-foreground">
            Select Department / Stream:
          </span>
          <Tabs value={stream} onValueChange={setStream}>
            <TabsList className="h-auto bg-background p-1 border border-border">
              <TabsTrigger
                value="natural"
                className="min-h-9 px-4 text-sm font-semibold data-[active]:bg-primary data-[active]:text-primary-foreground"
              >
                🔬 Natural Science
              </TabsTrigger>
              <TabsTrigger
                value="social"
                className="min-h-9 px-4 text-sm font-semibold data-[active]:bg-primary data-[active]:text-primary-foreground"
              >
                📚 Social Science
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Semester 1 */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <Badge className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                SEM 1
              </Badge>
              <div>
                <div className="font-[var(--font-display)] text-lg font-extrabold text-foreground">
                  Semester 1 Courses
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {stream === "natural" ? "Natural Science Stream" : "Social Science Stream"}
                </div>
              </div>
            </div>
            <Badge variant="outline" className="px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
              {sem1Courses.length} courses
            </Badge>
          </div>

          <p className="mt-3 text-sm text-muted-foreground">
            Showing <strong>{stream === "natural" ? "Natural Science" : "Social Science"}</strong> Semester 1 courses:
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sem1Courses.map((c) => (
              <CourseCard course={c} key={c.name} />
            ))}
          </div>

          <div className="mt-7 text-center">
            <a
              id="courses-cta-sem1"
              href={`https://t.me/${BOT_USERNAME}?start=sem1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-6 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-muted"
            >
              Get Semester 1 Access →
            </a>
          </div>
        </div>

        {/* Semester 2 — Only for Natural Science */}
        {stream === "natural" && (
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <Badge className="rounded-md bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                  SEM 2
                </Badge>
                <div>
                  <div className="font-[var(--font-display)] text-lg font-extrabold text-foreground">
                    Semester 2 Courses
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">
                    Core Academic &amp; Pre-Engineering Foundation (Natural Science)
                  </div>
                </div>
              </div>
              <Badge variant="outline" className="px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
                {COURSES.sem2.length} courses
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COURSES.sem2.map((c) => (
                <CourseCard course={c} key={c.name} />
              ))}
            </div>

            <div className="mt-7 text-center">
              <a
                id="courses-cta-sem2"
                href={`https://t.me/${BOT_USERNAME}?start=sem2`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-6 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-muted"
              >
                Get Semester 2 Access →
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
