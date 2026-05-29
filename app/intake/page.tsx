"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, ProgressBar } from "@/components/ui";
import { SectionForm } from "@/components/SectionForm";
import { InstrumentForm } from "@/components/InstrumentForm";
import { CrisisInterrupt } from "@/components/CrisisInterrupt";
import { ConsentStep, CONSENT_ACK_IDS } from "@/components/ConsentStep";
import { buildSteps, isCrisisActive, Step } from "@/lib/flow";
import { INSTRUMENTS } from "@/lib/instruments";
import { getSection } from "@/lib/intake/schema";
import { AnswerValue } from "@/lib/intake/types";
import { instrumentComplete, sectionComplete } from "@/lib/intake/validation";
import { loadOrCreate, saveSession } from "@/lib/storage";
import { SessionData } from "@/lib/types";

function stepComplete(step: Step, session: SessionData): boolean {
  if (step.kind === "consent") {
    const acks = (session.answers["_consent"] as string[]) ?? [];
    return CONSENT_ACK_IDS.every((id) => acks.includes(id));
  }
  if (step.kind === "section") {
    const section = getSection(step.id)!;
    return sectionComplete(section, session.answers);
  }
  return instrumentComplete(INSTRUMENTS[step.code], session.instrumentResponses[step.code]);
}

export default function IntakePage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [cursor, setCursor] = useState(0);
  const [savedFlash, setSavedFlash] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const s = loadOrCreate();
    setSession(s);
    setCursor(s.stepCursor ?? 0);
  }, []);

  const steps = useMemo(() => (session ? buildSteps(session) : []), [session]);

  if (!session) {
    return <div className="p-10 text-center text-muted">Loading…</div>;
  }

  const safeCursor = Math.min(cursor, steps.length - 1);
  const step = steps[safeCursor];
  const crisisShowing = isCrisisActive(session) && !session.crisisAcknowledged;

  const persist = (next: SessionData) => {
    setSession(next);
    saveSession(next);
  };

  const setAnswer = (id: string, value: AnswerValue) => {
    persist({ ...session, answers: { ...session.answers, [id]: value } });
  };

  const setInstrument = (code: keyof typeof INSTRUMENTS, itemId: string, value: number) => {
    const prev = session.instrumentResponses[code] ?? {};
    persist({
      ...session,
      instrumentResponses: { ...session.instrumentResponses, [code]: { ...prev, [itemId]: value } },
    });
  };

  const acknowledgeCrisis = () => persist({ ...session, crisisAcknowledged: true });

  const goNext = () => {
    if (!stepComplete(step, session)) {
      setAttempted(true);
      return;
    }
    setAttempted(false);
    if (safeCursor >= steps.length - 1) {
      const done: SessionData = {
        ...session,
        status: "completed",
        completedAt: new Date().toISOString(),
        stepCursor: safeCursor,
      };
      saveSession(done);
      setSession(done);
      router.push("/results");
      return;
    }
    const nextCursor = safeCursor + 1;
    persist({ ...session, stepCursor: nextCursor });
    setCursor(nextCursor);
    window.scrollTo({ top: 0 });
  };

  const goBack = () => {
    setAttempted(false);
    const prev = Math.max(0, safeCursor - 1);
    persist({ ...session, stepCursor: prev });
    setCursor(prev);
    window.scrollTo({ top: 0 });
  };

  const saveForLater = () => {
    saveSession({ ...session, stepCursor: safeCursor });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2500);
  };

  const complete = stepComplete(step, session);

  return (
    <main className="mx-auto max-w-readable px-4 py-8 sm:py-12">
      {crisisShowing && <CrisisInterrupt onAcknowledge={acknowledgeCrisis} />}

      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm text-muted hover:text-ink">
          ← Home
        </Link>
        <button onClick={saveForLater} className="text-sm font-medium text-calm-600 hover:text-calm-700">
          {savedFlash ? "Saved ✓" : "Save & continue later"}
        </button>
      </div>

      <div className="mb-8">
        <ProgressBar current={safeCursor + 1} total={steps.length} />
      </div>

      <Card>
        {step.kind === "consent" && (
          <ConsentStep
            accepted={(session.answers["_consent"] as string[]) ?? []}
            onChange={(next) => setAnswer("_consent", next)}
          />
        )}

        {step.kind === "section" && (
          <SectionForm section={getSection(step.id)!} answers={session.answers} onChange={setAnswer} />
        )}

        {step.kind === "instrument" && (
          <InstrumentForm
            instrument={INSTRUMENTS[step.code]}
            responses={session.instrumentResponses[step.code] ?? {}}
            onChange={(itemId, v) => setInstrument(step.code, itemId, v)}
          />
        )}

        {attempted && !complete && (
          <p className="mt-5 text-sm text-warn-700">
            Please answer the required questions (marked *) before continuing.
          </p>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <Button variant="subtle" onClick={goBack} disabled={safeCursor === 0}>
            Back
          </Button>
          <Button variant="primary" onClick={goNext} disabled={!complete}>
            {safeCursor >= steps.length - 1 ? "See my summary" : "Continue"}
          </Button>
        </div>
      </Card>

      <p className="mt-6 text-center text-xs text-faint">
        Your answers stay on this device. This tool prepares information for a clinician — it does not
        diagnose.
      </p>
    </main>
  );
}
