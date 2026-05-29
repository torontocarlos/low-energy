"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { buildScenarioSession, SCENARIOS } from "@/lib/scenarios";
import { saveSession } from "@/lib/storage";

// Dev harness (noindex). Seeds a completed session and jumps to the outputs so
// the differential / flags / summaries can be checked against each profile.
export default function DevPage() {
  const router = useRouter();

  const load = (id: string) => {
    const sc = SCENARIOS.find((s) => s.id === id)!;
    saveSession(buildScenarioSession(sc));
    router.push("/results");
  };

  return (
    <main className="mx-auto max-w-readable px-4 py-12">
      <p className="text-sm font-medium text-calm-600">Dev / QA harness</p>
      <h1 className="mt-1 text-2xl font-semibold text-ink">Test scenarios</h1>
      <p className="mt-2 text-sm text-muted">
        Each button seeds a completed session and opens the outputs. Toggle “For your clinician” on
        the results page to inspect the differential and flags. (Brief §14.11.)
      </p>

      <div className="mt-6 space-y-3">
        {SCENARIOS.map((s) => (
          <Card key={s.id} className="!p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-ink">{s.label}</p>
                <p className="mt-0.5 text-sm text-muted">{s.note}</p>
              </div>
              <Button variant="primary" onClick={() => load(s.id)}>
                Load
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Link href="/" className="mt-8 inline-block text-sm text-muted hover:text-ink">
        ← Home
      </Link>
    </main>
  );
}
