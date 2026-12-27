// src/pages/ExamPage.jsx — CSH Tutorial Mock Exam Portal
import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Loader2,
  XCircle,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { normalizeOrderCode } from "../lib/quizAccess";
import { supabase } from "../lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// ── Configuration ─────────────────────────────────────────────
const BOT_API =
  import.meta.env.VITE_BOT_API_URL ||
  (typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.startsWith("192.168.") ||
      window.location.hostname.startsWith("172."))
    ? "http://localhost:3000"
    : "");

const RENDER_BACKEND_URL = "https://csh-tutorial-web.onrender.com";

async function callExamApi(endpoint, options = {}) {
  const primaryUrl = BOT_API ? `${BOT_API}${endpoint}` : endpoint;
  try {
    const res = await fetch(primaryUrl, options);
    if (!res.ok && res.status >= 500 && !BOT_API) {
      try {
        return await fetch(`${RENDER_BACKEND_URL}${endpoint}`, options);
      } catch (_) { }
    }
    return res;
  } catch (err) {
    if (BOT_API) {
      try {
        return await fetch(endpoint, options);
      } catch (_) { }
    } else {
      try {
        return await fetch(`${RENDER_BACKEND_URL}${endpoint}`, options);
      } catch (_) { }
    }
    throw err;
  }
}

const STORAGE_KEY = "csh_active_exam_attempt";
const SESSION_CODE_KEY = "csh_exam_order_code";

// ── Validation Helpers ────────────────────────────────────────
function validateOrderCodeFormat(code) {
  const norm = normalizeOrderCode(code);
  return /^NT-[A-Z0-9]{6}$/.test(norm);
}

function validateEthiopianPhone(phone) {
  const cleaned = (phone || "").replace(/[\s\-]/g, "");
  return /^(09|07)\d{8}$/.test(cleaned) || /^\+251(9|7)\d{8}$/.test(cleaned);
}

function validateStudentId(id) {
  const cleaned = (id || "").trim();
  return /^[A-Za-z0-9/\-]{3,20}$/.test(cleaned);
}

function formatTime(seconds) {
  if (seconds <= 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDurationText(minutes) {
  if (!minutes) return "1 hour";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) {
    return `${h} hour${h > 1 ? "s" : ""} ${m} minute${m > 1 ? "s" : ""}`;
  }
  if (h > 0) {
    return `${h} hour${h > 1 ? "s" : ""}`;
  }
  return `${m} minute${m > 1 ? "s" : ""}`;
}

export default function ExamPage() {
  const location = useLocation();

  // ── Entry State ─────────────────────────────────────────────
  const [step, setStep] = useState("entry"); // entry | exam | submitting | result | error
  const [orderCodeInput, setOrderCodeInput] = useState("");
  const [verifiedOrder, setVerifiedOrder] = useState(null); // { name, field, code }
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [orderError, setOrderError] = useState("");

  // Student-provided inputs
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [studentIdTouched, setStudentIdTouched] = useState(false);

  // Subject state
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  // ── Exam Engine State ───────────────────────────────────────
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const answersRef = useRef({});
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);
  const [paletteExpanded, setPaletteExpanded] = useState(false);

  // Modal & Results State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Sync answersRef
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // ── 1. Initialize from URL, Session, or Active Attempt ───────
  useEffect(() => {
    // A) Check for ongoing active attempt (refresh resilience)
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.attempt_id && parsed.deadline_at) {
          const remaining = Math.floor((new Date(parsed.deadline_at).getTime() - Date.now()) / 1000);
          if (remaining > 0) {
            setAttemptId(parsed.attempt_id);
            setOrderCodeInput(parsed.code || "");
            setVerifiedOrder({
              name: parsed.student_name,
              field: parsed.field,
              code: parsed.code,
            });
            setQuestions(parsed.questions || []);
            setAnswers(parsed.answers || {});
            answersRef.current = parsed.answers || {};
            setTimeLeft(remaining);
            setStep("exam");
            return;
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      }
    } catch (_) {
      localStorage.removeItem(STORAGE_KEY);
    }

    // B) Check URL query parameters (?order=NT-XXXXXX or ?order_code=...)
    const params = new URLSearchParams(location.search);
    const urlCode = params.get("order") || params.get("order_code") || "";
    const sessionCode = sessionStorage.getItem(SESSION_CODE_KEY) || "";

    const codeToVerify = urlCode || sessionCode;
    if (codeToVerify) {
      const norm = normalizeOrderCode(codeToVerify);
      setOrderCodeInput(norm);
      verifyOrderCode(norm);
    }
  }, [location.search]); // eslint-disable-line

  // ── 2. Warn User Before Leaving / Reloading Active Exam ──────
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (step === "exam") {
        e.preventDefault();
        e.returnValue = "Are you sure you want to leave? Your exam is in progress.";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [step]);

  // ── 3. Total Countdown Timer ────────────────────────────────
  useEffect(() => {
    if (step !== "exam") return;

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [step]); // eslint-disable-line

  // ── 4. Verify Order Code & Fetch Available Subjects ─────────
  async function verifyOrderCode(codeToTest) {
    const code = normalizeOrderCode(codeToTest || orderCodeInput);
    setOrderError("");

    if (!code) {
      setOrderError("Please enter your order code (e.g. NT-8K3P9Q).");
      return;
    }

    if (!validateOrderCodeFormat(code)) {
      setOrderError("Invalid code format. Expected NT-XXXXXX (e.g. NT-8K3P9Q).");
      return;
    }

    setIsVerifyingCode(true);
    setSubjectsLoading(true);

    try {
      let verifiedData = null;

      // 1. First try backend API endpoint
      try {
        const res = await callExamApi(
          `/api/exam/subjects?code=${encodeURIComponent(code)}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data && data.valid) {
            verifiedData = data;
          } else if (data && data.valid === false) {
            setOrderError(data.message || "Invalid or unapproved order code.");
            setVerifiedOrder(null);
            setSubjects([]);
            return;
          }
        }
      } catch (_) {
        // Fall back to direct Supabase verification below
      }

      // 2. Direct Supabase verification (resilient fallback for edge / server sleep)
      if (!verifiedData) {
        const { data: order, error: orderErr } = await supabase
          .from("orders")
          .select("order_code, name, department, status")
          .eq("order_code", code)
          .maybeSingle();

        if (orderErr) {
          console.warn("[Exam] Direct orders query note:", orderErr.message);
          throw orderErr;
        }

        if (!order || order.status !== "approved") {
          setOrderError("Invalid or unapproved order code.");
          setVerifiedOrder(null);
          setSubjects([]);
          return;
        }

        const orderField = order.department || "Natural";

        // Fetch subjects matching student field (or shared 'Both')
        const { data: subList, error: subErr } = await supabase
          .from("exam_subjects")
          .select("id, code, title, field, duration_minutes, question_count, is_active")
          .or(`field.eq.${orderField},field.eq.Both`)
          .order("created_at", { ascending: true });

        if (subErr) throw subErr;

        // Check taken attempts
        const { data: attempts } = await supabase
          .from("exam_attempts")
          .select("subject_id, submitted_at")
          .eq("order_code", code);

        const takenSubjectIds = new Set(
          (attempts || []).filter((a) => a.submitted_at != null).map((a) => a.subject_id)
        );

        const mappedSubjects = (subList || []).map((sub) => {
          let status = "available";
          if (sub.is_active === false) {
            status = "closed";
          } else if (takenSubjectIds.has(sub.id)) {
            status = "taken";
          }
          return {
            id: sub.id,
            code: sub.code,
            title: sub.title,
            question_count: sub.question_count,
            duration_minutes: sub.duration_minutes,
            status,
          };
        });

        verifiedData = {
          valid: true,
          name: order.name,
          field: orderField,
          subjects: mappedSubjects,
        };
      }

      // Success: order approved!
      const orderData = {
        name: verifiedData.name,
        field: verifiedData.field || "Natural",
        code,
      };
      setVerifiedOrder(orderData);
      sessionStorage.setItem(SESSION_CODE_KEY, code);

      const subList = verifiedData.subjects || [];
      setSubjects(subList);

      // Auto-select first available subject if current selection is invalid
      const firstAvailable = subList.find((s) => s.status === "available");
      if (firstAvailable) {
        setSelectedSubjectId(firstAvailable.id);
      } else {
        setSelectedSubjectId("");
      }
    } catch (err) {
      console.error("[Exam] Verification error:", err);
      setOrderError("Something went wrong. Please try again.");
    } finally {
      setIsVerifyingCode(false);
      setSubjectsLoading(false);
    }
  }

  function handleResetOrderCode() {
    sessionStorage.removeItem(SESSION_CODE_KEY);
    setVerifiedOrder(null);
    setOrderCodeInput("");
    setOrderError("");
    setSubjects([]);
    setSelectedSubjectId("");
  }

  // ── 5. Start Exam ───────────────────────────────────────────
  async function handleStartExam() {
    setPhoneTouched(true);
    setStudentIdTouched(true);

    if (!verifiedOrder) {
      setOrderError("Please verify your order code first.");
      return;
    }

    if (!validateEthiopianPhone(phone)) return;
    if (!validateStudentId(studentId)) return;

    const chosen = subjects.find((s) => s.id === selectedSubjectId);
    if (!chosen || chosen.status !== "available") {
      setOrderError("Please select an available subject.");
      return;
    }

    setStep("submitting");
    setErrorMsg("");

    try {
      const payload = {
        code: verifiedOrder.code,
        phone: phone.trim(),
        student_id: studentId.trim().toUpperCase(),
        subject_id: chosen.id,
      };

      const res = await callExamApi("/api/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      try {
        data = await res.json();
      } catch (_) {
        if (!res.ok) {
          throw new Error("Unable to connect to exam server. Please ensure the backend server is active.");
        }
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to start exam.");
      }

      setAttemptId(data.attempt_id);
      setQuestions(data.questions || []);
      setCurrentIdx(0);
      const initialAnswers = data.saved_answers || {};
      setAnswers(initialAnswers);
      answersRef.current = initialAnswers;
      setTimeLeft(data.remaining_seconds || (chosen.duration_minutes || 60) * 60);

      // Save to localStorage for refresh recovery
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          attempt_id: data.attempt_id,
          deadline_at: data.deadline_at,
          code: verifiedOrder.code,
          student_name: verifiedOrder.name,
          field: verifiedOrder.field,
          phone,
          student_id: studentId,
          questions: data.questions,
          answers: initialAnswers,
        })
      );

      setStep("exam");
    } catch (err) {
      setErrorMsg(err.message || "Failed to start exam. Please try again.");
      setStep("error");
    }
  }

  // ── 6. Select Option ────────────────────────────────────────
  function handleSelectOption(optionId) {
    const q = questions[currentIdx];
    if (!q) return;

    setAnswers((prev) => {
      const updated = { ...prev, [q.id]: optionId };
      answersRef.current = updated;

      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.answers = updated;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      } catch (_) { }

      return updated;
    });
  }

  // ── 7. Submit Answers ───────────────────────────────────────
  const submitExamToServer = useCallback(async () => {
    clearInterval(timerRef.current);
    setShowConfirmModal(false);
    setStep("submitting");

    try {
      const payload = {
        code: verifiedOrder?.code || orderCodeInput,
        attempt_id: attemptId,
        answers: answersRef.current,
      };

      const res = await callExamApi("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      try {
        data = await res.json();
      } catch (_) {
        if (!res.ok) {
          throw new Error("Unable to connect to exam server. Please try submitting again.");
        }
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit exam.");
      }

      localStorage.removeItem(STORAGE_KEY);
      setResult(data);
      setStep("result");
    } catch (err) {
      setErrorMsg(err.message || "Failed to submit exam.");
      setStep("error");
    }
  }, [attemptId, verifiedOrder, orderCodeInput]);

  function handleAutoSubmit() {
    submitExamToServer();
  }

  // ── Calculations ────────────────────────────────────────────
  const isPhoneValid = validateEthiopianPhone(phone);
  const isStudentIdValid = validateStudentId(studentId);
  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const isStartDisabled =
    !verifiedOrder ||
    !isPhoneValid ||
    !isStudentIdValid ||
    !selectedSubject ||
    selectedSubject.status !== "available" ||
    isVerifyingCode;

  const currentQ = questions[currentIdx];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const isTimerDanger = timeLeft <= 300; // last 5 minutes

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70">
      {step !== "exam" && <Navbar />}
      <main
        className={`flex-1 ${
          step === "exam" ? "px-0 py-0 sm:px-4 sm:py-6" : "px-4 py-8 sm:py-12"
        }`}
      >
        <div className={`mx-auto w-full ${step === "exam" ? "max-w-3xl" : "max-w-3xl"}`}>

          {/* ── STEP 1: VERIFICATION & REGISTRATION ─────────── */}
          {step === "entry" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-5 sm:p-8">
                <div className="mb-6 text-center sm:text-left">
                  <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#C5D4EE] bg-[var(--primary-light)] text-2xl">
                    📝
                  </div>
                  <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    CSH Mock Exam Portal
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                    Enter your subscription Order Code, Phone Number, and Student ID to begin.
                  </p>
                </div>

                {/* 1. Order Code Section */}
                <div className="mb-5 space-y-2">
                  <Label htmlFor="order_code" className="text-sm font-semibold text-foreground">
                    Subscription Order Code *
                  </Label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Input
                      id="order_code"
                      type="text"
                      placeholder="e.g. NT-8K3P9Q"
                      value={orderCodeInput}
                      disabled={!!verifiedOrder || isVerifyingCode}
                      onChange={(e) => {
                        setOrderCodeInput(normalizeOrderCode(e.target.value));
                        setOrderError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !verifiedOrder) {
                          e.preventDefault();
                          verifyOrderCode();
                        }
                      }}
                      autoComplete="off"
                      aria-invalid={!!orderError}
                      className={`h-11 flex-1 bg-background font-[var(--font-mono)] text-sm tracking-wider ${
                        orderError ? "border-destructive bg-red-50/60" : "border-border"
                      }`}
                    />
                    {!verifiedOrder ? (
                      <Button
                        type="button"
                        onClick={() => verifyOrderCode()}
                        disabled={isVerifyingCode || !orderCodeInput.trim()}
                        className="h-11 shrink-0 bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        {isVerifyingCode ? (
                          <>
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            Checking…
                          </>
                        ) : (
                          "Verify"
                        )}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleResetOrderCode}
                        className="h-11 shrink-0 border-border px-5 text-sm font-semibold text-primary"
                      >
                        Change Code
                      </Button>
                    )}
                  </div>
                  {orderError && (
                    <p className="text-xs font-medium text-destructive">{orderError}</p>
                  )}
                </div>

                {/* 2. Read-Only Order Information (Filled from Order) */}
                {verifiedOrder && (
                  <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-secondary/30 bg-[var(--secondary-light)] p-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-[var(--secondary-dark)] uppercase">
                        Student Name (from order)
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-foreground sm:text-base">
                        👤 {verifiedOrder.name}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-[11px] font-bold tracking-wider text-[var(--secondary-dark)] uppercase sm:text-right">
                        Field (from order)
                      </div>
                      <Badge className="h-auto rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                        {verifiedOrder.field === "Natural" ? "🔬 Natural Science" : "📚 Social Science"}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* 3. Phone & Student ID (Required) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-semibold text-foreground">
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="09XXXXXXXX or 07XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onBlur={() => setPhoneTouched(true)}
                      aria-invalid={phoneTouched && !isPhoneValid}
                      className={`h-11 bg-background text-sm tabular-nums ${
                        phoneTouched && !isPhoneValid
                          ? "border-destructive bg-red-50/60"
                          : "border-border"
                      }`}
                    />
                    {phoneTouched && !isPhoneValid && (
                      <p className="text-xs font-medium text-destructive">
                        Enter a valid Ethiopian number (09... / 07... / +251...)
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="student_id" className="text-sm font-semibold text-foreground">
                      Student ID *
                    </Label>
                    <Input
                      id="student_id"
                      type="text"
                      placeholder="e.g. RUXXXX/19 or UGR/..."
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value.toUpperCase())}
                      onBlur={() => setStudentIdTouched(true)}
                      aria-invalid={studentIdTouched && !isStudentIdValid}
                      className={`h-11 bg-background font-[var(--font-mono)] text-sm ${
                        studentIdTouched && !isStudentIdValid
                          ? "border-destructive bg-red-50/60"
                          : "border-border"
                      }`}
                    />
                    {studentIdTouched && !isStudentIdValid && (
                      <p className="text-xs font-medium text-destructive">
                        Enter valid Student ID (3-20 characters)
                      </p>
                    )}
                  </div>
                </div>

                {/* 4. Subject Cards for Student's Field */}
                {verifiedOrder && (
                  <div className="mt-7">
                    <Separator className="mb-6" />
                    <div className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      Choose Subject ({verifiedOrder.field} Science)
                    </div>

                    {subjectsLoading ? (
                      <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        Loading subjects…
                      </div>
                    ) : subjects.length === 0 ? (
                      <Alert className="border-amber-300 bg-amber-50 text-amber-950">
                        <AlertTriangle className="h-4 w-4 text-amber-700" />
                        <AlertTitle className="font-bold text-amber-900">No Exams Open</AlertTitle>
                        <AlertDescription className="text-sm text-amber-900">
                          No exam is open right now. Please wait for the admin's announcement.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {subjects.map((sub) => {
                          const isSelected = selectedSubjectId === sub.id;
                          const isAvailable = sub.status === "available";

                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                if (isAvailable) setSelectedSubjectId(sub.id);
                              }}
                              disabled={!isAvailable}
                              className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors ${
                                isSelected
                                  ? "border-2 border-primary bg-[var(--primary-light)]/60"
                                  : isAvailable
                                    ? "border-border bg-background hover:border-primary/50 hover:bg-slate-50"
                                    : "cursor-not-allowed border-border/70 bg-slate-100/80 opacity-75"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="text-2xl" aria-hidden="true">
                                  {sub.code.startsWith("MATH")
                                    ? "📐"
                                    : sub.code.startsWith("PHYS")
                                      ? "⚡"
                                      : sub.code.startsWith("LOGIC") || sub.code.startsWith("PHIL")
                                        ? "💡"
                                        : sub.code.startsWith("PSYC")
                                          ? "🧠"
                                          : sub.code.startsWith("GEOG")
                                            ? "🌍"
                                            : "📊"}
                                </span>
                                <Badge
                                  variant="outline"
                                  className={`h-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    sub.status === "available"
                                      ? "border-secondary/30 bg-[var(--secondary-light)] text-[var(--secondary-dark)]"
                                      : sub.status === "taken"
                                        ? "border-[#C5D4EE] bg-[var(--primary-light)] text-primary"
                                        : "border-border bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {sub.status === "available"
                                    ? "● Available"
                                    : sub.status === "taken"
                                      ? "✓ Already taken"
                                      : "✕ Closed"}
                                </Badge>
                              </div>

                              <span className="font-[var(--font-display)] text-sm font-bold text-foreground sm:text-base">
                                {sub.title}
                              </span>
                              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground tabular-nums">
                                <span>📝 {sub.question_count || 20} Qs</span>
                                <span>•</span>
                                <span>⏱ {formatDurationText(sub.duration_minutes)}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Start Exam Action */}
                <div className="mt-7">
                  <Button
                    type="button"
                    disabled={isStartDisabled}
                    onClick={handleStartExam}
                    className="h-12 w-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    🚀 Start Exam
                  </Button>
                  {isStartDisabled && verifiedOrder && (
                    <p className="mt-2 text-center text-xs text-muted-foreground">
                      {!isPhoneValid || !isStudentIdValid
                        ? "Please enter a valid phone number and Student ID."
                        : !selectedSubject || selectedSubject.status !== "available"
                          ? "Please select an available subject card."
                          : ""}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* ── STEP 2: ACTIVE EXAM ENGINE ──────────────────── */}
          {step === "exam" && currentQ && (
            <div className="flex min-h-screen flex-col bg-background sm:min-h-0 sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border sm:shadow-sm">
              {/* Top Navigation & Sticky Countdown Timer */}
              <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-base" aria-hidden="true">🎓</span>
                    <Badge className="rounded-md bg-[var(--primary-light)] px-2 py-0.5 text-xs font-bold text-primary">
                      {selectedSubject?.title || "Exam"}
                    </Badge>
                    <Badge variant="outline" className="px-2 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                      Q {currentIdx + 1}/{totalQuestions}
                    </Badge>
                  </div>
                  <div className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
                    {verifiedOrder?.name} · {studentId}
                  </div>
                </div>

                <div
                  title="Remaining Exam Time"
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 font-[var(--font-mono)] text-sm font-bold tabular-nums sm:px-3.5 sm:text-base ${
                    isTimerDanger
                      ? "bg-destructive text-white"
                      : timeLeft <= 600
                        ? "bg-amber-500 text-slate-950"
                        : "bg-[#0F294A] text-[#38BDF8]"
                  }`}
                >
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formatTime(timeLeft)}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                {/* Question Navigator (Collapsible on Mobile to Save Screen Space) */}
                <Card className="border-border bg-slate-50/70 shadow-none">
                  <button
                    type="button"
                    onClick={() => setPaletteExpanded((p) => !p)}
                    aria-expanded={paletteExpanded}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        🗺️ Question Navigator
                      </span>
                      <Badge variant="outline" className="bg-background text-xs font-semibold text-primary tabular-nums">
                        {answeredCount} of {totalQuestions} answered
                      </Badge>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                      {paletteExpanded ? (
                        <>
                          Hide <ChevronUp className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          All <ChevronDown className="h-4 w-4" />
                        </>
                      )}
                    </span>
                  </button>

                  {paletteExpanded && (
                    <div className="border-t border-border px-4 pt-3 pb-4">
                      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Current
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-secondary" /> Answered
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full border border-border bg-background" /> Unanswered
                        </span>
                      </div>
                      <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
                        {questions.map((q, idx) => {
                          const isAnswered = !!answers[q.id];
                          const isCurrent = idx === currentIdx;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => {
                                setCurrentIdx(idx);
                                if (typeof window !== "undefined" && window.innerWidth <= 640) {
                                  setPaletteExpanded(false);
                                }
                              }}
                              title={`Jump to Question ${idx + 1}`}
                              className={`flex h-10 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors ${
                                isCurrent
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : isAnswered
                                    ? "border-secondary/40 bg-[var(--secondary-light)] text-[var(--secondary-dark)]"
                                    : "border-border bg-background text-foreground hover:border-primary/50"
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </Card>

                {/* Current Question */}
                <Card className="flex-1 border-border bg-card shadow-none">
                  <CardContent className="p-4 sm:p-6">
                    <Badge
                      variant="outline"
                      className="mb-3 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3 py-1 text-xs font-bold text-primary tabular-nums"
                    >
                      Question {currentIdx + 1} of {totalQuestions}
                    </Badge>

                    <div className="mb-5 font-[var(--font-display)] text-base font-bold leading-relaxed text-foreground sm:text-lg">
                      {currentQ.question_text}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {(currentQ.options || []).map((opt) => {
                        const isSelected = answers[currentQ.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt.id)}
                            className={`flex min-h-12 w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                              isSelected
                                ? "border-2 border-primary bg-[var(--primary-light)]/70"
                                : "border-border bg-background hover:border-primary/50 hover:bg-slate-50"
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {opt.id}
                            </span>
                            <span className="pt-0.5 text-sm font-medium leading-relaxed text-foreground sm:text-base">
                              {opt.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Question Navigation */}
                <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                      className="h-11 flex-1 border-border px-4 text-sm font-semibold text-primary sm:flex-none"
                    >
                      <ArrowLeft className="mr-1.5 h-4 w-4" />
                      Previous
                    </Button>

                    {currentIdx < totalQuestions - 1 && (
                      <Button
                        type="button"
                        onClick={() => setCurrentIdx((p) => Math.min(totalQuestions - 1, p + 1))}
                        className="h-11 flex-1 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:flex-none"
                      >
                        Next Question
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <Button
                    type="button"
                    onClick={() => setShowConfirmModal(true)}
                    className="h-11 w-full bg-secondary px-5 text-sm font-semibold text-secondary-foreground hover:bg-[var(--secondary-dark)] sm:w-auto"
                  >
                    <Flag className="mr-1.5 h-4 w-4" />
                    Submit Exam
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* ── CONFIRM SUBMIT MODAL ────────────────────────── */}
          <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
            <DialogContent className="bg-background p-6 sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-[var(--font-display)] text-xl font-extrabold text-foreground">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Submit Examination?
                </DialogTitle>
                <DialogDescription className="pt-2 text-sm text-muted-foreground">
                  You answered <strong className="text-foreground tabular-nums">{answeredCount}</strong> of{" "}
                  <strong className="text-foreground tabular-nums">{totalQuestions}</strong> questions.
                </DialogDescription>
              </DialogHeader>

              {totalQuestions - answeredCount > 0 && (
                <Alert className="border-amber-300 bg-amber-50 text-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <AlertDescription className="text-sm text-amber-900">
                    Notice: You have <strong className="tabular-nums">{totalQuestions - answeredCount}</strong> unanswered{" "}
                    {totalQuestions - answeredCount === 1 ? "question" : "questions"} that will be marked as incorrect.
                  </AlertDescription>
                </Alert>
              )}

              <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowConfirmModal(false)}
                  className="h-11 w-full sm:w-auto"
                >
                  Return to Questions
                </Button>
                <Button
                  type="button"
                  onClick={submitExamToServer}
                  className="h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto"
                >
                  Yes, Submit
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ── STEP 3: SUBMITTING / LOADING ────────────────── */}
          {step === "submitting" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="flex min-h-[280px] flex-col items-center justify-center gap-4 p-8 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" aria-label="Loading..." />
                <p className="text-sm font-medium text-muted-foreground sm:text-base">
                  {questions.length === 0
                    ? "Preparing your exam questions…"
                    : "Grading your submission & recording results…"}
                </p>
              </CardContent>
            </Card>
          )}

          {/* ── STEP 4: RESULT SCREEN ───────────────────────── */}
          {step === "result" && result && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="flex flex-col items-center p-6 text-center sm:p-10">
                <div className="mb-3 text-5xl" aria-hidden="true">
                  {result.score >= 24 ? "🏆" : result.score >= 21 ? "🎉" : result.score >= 15 ? "👍" : "📚"}
                </div>
                <h2 className="font-[var(--font-display)] text-2xl font-extrabold text-foreground sm:text-3xl">
                  Exam Completed!
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Student: <strong className="text-foreground">{result.student_name}</strong> · Subject:{" "}
                  <strong className="text-foreground">{result.subject_title}</strong> · Time used:{" "}
                  <strong className="text-foreground tabular-nums">{result.time_used_minutes} min</strong>
                </p>

                <div
                  className={`my-6 flex items-baseline gap-1.5 rounded-2xl border-2 px-8 py-5 ${
                    result.score >= 21
                      ? "border-secondary/40 bg-[var(--secondary-light)] text-[var(--secondary-dark)]"
                      : "border-amber-300 bg-amber-50 text-amber-900"
                  }`}
                >
                  <span className="font-[var(--font-display)] text-5xl font-extrabold tabular-nums">
                    {result.score?.toFixed(1)}
                  </span>
                  <span className="text-xl font-bold opacity-80">/ 30</span>
                </div>

                <p className="text-sm text-muted-foreground sm:text-base">
                  You correctly answered{" "}
                  <strong className="text-foreground tabular-nums">{result.correct_count}</strong> out of{" "}
                  <strong className="text-foreground tabular-nums">{result.total}</strong> questions.
                </p>

                {result.score >= 21 ? (
                  <Alert className="mt-5 max-w-md border-secondary/30 bg-[var(--secondary-light)] text-[var(--secondary-dark)]">
                    <CheckCircle2 className="h-4 w-4 text-secondary" />
                    <AlertDescription className="text-sm font-medium text-[var(--secondary-dark)]">
                      Congratulations! You have successfully passed this subject exam.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="mt-5 max-w-md border-amber-300 bg-amber-50 text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                    <AlertDescription className="text-sm font-medium text-amber-900">
                      Keep practicing to strengthen your concepts.
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  type="button"
                  className="mt-8 h-11 bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  onClick={() => {
                    setResult(null);
                    setStep("entry");
                    if (verifiedOrder) {
                      verifyOrderCode(verifiedOrder.code);
                    }
                  }}
                >
                  Take Another Subject
                </Button>
              </CardContent>
            </Card>
          )}

          {/* ── STEP 5: ERROR SCREEN ────────────────────────── */}
          {step === "error" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-6 text-center sm:p-10">
                <XCircle className="mb-3 h-12 w-12 text-destructive" aria-hidden="true" />
                <h2 className="font-[var(--font-display)] text-2xl font-extrabold text-foreground">
                  Notice
                </h2>
                <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
                  {errorMsg || "Something went wrong. Please try again."}
                </p>

                <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 border-border px-5 text-sm font-semibold text-primary"
                    onClick={() => {
                      setErrorMsg("");
                      setStep("entry");
                      if (verifiedOrder) {
                        verifyOrderCode(verifiedOrder.code);
                      }
                    }}
                  >
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Back to Selection
                  </Button>
                  <Button
                    type="button"
                    className="h-11 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    onClick={() => {
                      setErrorMsg("");
                      handleResetOrderCode();
                      setStep("entry");
                    }}
                  >
                    Start Over
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </main>
      {step !== "exam" && <Footer />}
    </div>
  );
}
