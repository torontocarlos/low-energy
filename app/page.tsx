"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { loadSession } from "@/lib/storage";

export default function Home() {
  const [hasSession, setHasSession] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const s = loadSession();
    setHasSession(!!s && (s.stepCursor ?? 0) > 0);
    setCompleted(s?.status === "completed");
  }, []);

  return (
    <main className="mx-auto max-w-readable px-4 py-12 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-calm-600">
        Energy &amp; Fatigue
      </p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
        Tired all the time?
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        Being exhausted, drained, or not bouncing back is one of the most common reasons people see a
        clinician — and one of the hardest to sort out in a short appointment. This tool gives you the
        time and space to lay it all out, so your visit can focus on the conversation.
      </p>

      <Card className="mt-8">
        <h2 className="text-base font-semibold text-ink">What to expect</h2>
        <ul className="mt-4 space-y-3 text-sm text-muted">
          <li className="flex gap-3">
            <span className="text-calm-400">•</span>
            <span>A series of questions about your energy, sleep, mood, health, and daily life — about 20–25 minutes.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-calm-400">•</span>
            <span>A few short, well-established questionnaires along the way.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-calm-400">•</span>
            <span>
              You can <span className="font-medium text-ink">save and continue at any time</span> — no
              need to finish in one sitting.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-calm-400">•</span>
            <span>
              At the end you get two summaries: one in plain language for you, and one to bring to a
              clinician.
            </span>
          </li>
        </ul>
      </Card>

      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Link href="/intake">
          <Button variant="primary">{hasSession ? "Resume where I left off" : "Begin"}</Button>
        </Link>
        {completed && (
          <Link href="/results">
            <Button variant="ghost">View my summary</Button>
          </Link>
        )}
        {hasSession && (
          <Link href="/intake" className="text-sm text-muted hover:text-ink">
            (your answers are saved on this device)
          </Link>
        )}
      </div>

      <div className="mt-10 rounded-xl border border-line bg-calm-50/50 p-5 text-sm leading-relaxed text-muted">
        <p>
          <span className="font-medium text-ink">This tool does not diagnose anything.</span> It gathers
          and organizes information to prepare for a conversation with a clinician. It is not for
          emergencies — if you have severe or sudden symptoms, call 911 or go to the emergency
          department.
        </p>
      </div>

      <p className="mt-6 text-xs text-faint">For adults (18+) asking about their own energy and fatigue.</p>
    </main>
  );
}
