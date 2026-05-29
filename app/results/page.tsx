"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { ClinicianPacket } from "@/components/ClinicianPacket";
import { PatientSummary } from "@/components/PatientSummary";
import { computeResults } from "@/lib/results";
import { loadSession } from "@/lib/storage";
import { SessionData } from "@/lib/types";

export default function ResultsPage() {
  const [session, setSession] = useState<SessionData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<"patient" | "clinician">("patient");

  useEffect(() => {
    setSession(loadSession());
    setLoaded(true);
  }, []);

  const results = useMemo(() => (session ? computeResults(session) : null), [session]);

  if (!loaded) {
    return <div className="p-10 text-center text-muted">Loading…</div>;
  }

  if (!session || !results) {
    return (
      <main className="mx-auto max-w-readable px-4 py-16 text-center">
        <p className="text-muted">We couldn&apos;t find a summary on this device yet.</p>
        <Link href="/intake" className="mt-4 inline-block">
          <Button variant="primary">Start the questionnaire</Button>
        </Link>
      </main>
    );
  }

  if (session.status !== "completed") {
    return (
      <main className="mx-auto max-w-readable px-4 py-16 text-center">
        <p className="text-muted">Your questionnaire isn&apos;t finished yet.</p>
        <Link href="/intake" className="mt-4 inline-block">
          <Button variant="primary">Continue where I left off</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-readable px-4 py-8 sm:py-12">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm text-muted hover:text-ink">
          ← Home
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-line p-0.5">
            <button
              onClick={() => setView("patient")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === "patient" ? "bg-calm-600 text-white" : "text-muted hover:text-ink"
              }`}
            >
              Your summary
            </button>
            <button
              onClick={() => setView("clinician")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === "clinician" ? "bg-calm-600 text-white" : "text-muted hover:text-ink"
              }`}
            >
              For your clinician
            </button>
          </div>
          <Button variant="ghost" onClick={() => window.print()}>
            Print / PDF
          </Button>
        </div>
      </div>

      <Card>
        {view === "patient" ? (
          <PatientSummary session={session} results={results} />
        ) : (
          <ClinicianPacket session={session} results={results} />
        )}
      </Card>
    </main>
  );
}
