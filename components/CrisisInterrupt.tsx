"use client";

import { CRISIS_RESOURCES } from "@/lib/resources";
import { Button } from "./ui";

// Shown when the soft-form SI question or PHQ-9 item 9 is positive. Modeled on
// @ahc/pathway-kit/CrisisInterrupt. Non-blocking: the user may acknowledge and
// continue, but it is shown prominently and recorded.
export function CrisisInterrupt({ onAcknowledge }: { onAcknowledge: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/40 p-4">
      <div className="my-8 w-full max-w-readable rounded-2xl border border-urgent-200 bg-white p-6 shadow-xl sm:p-8">
        <h2 className="text-xl font-semibold text-urgent-700">You don't have to go through this alone</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink">
          You mentioned having some difficult thoughts. That took courage to share. Please know that
          support is available right now, and reaching out is a sign of strength.
        </p>

        <div className="mt-5 space-y-3">
          {CRISIS_RESOURCES.map((r) => (
            <div key={r.name} className="rounded-xl border border-urgent-200 bg-urgent-50 p-4">
              <p className="font-medium text-urgent-700">{r.name}</p>
              <p className="mt-1 text-sm text-ink">{r.detail}</p>
              {r.href && (
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-sm font-medium text-urgent-600 underline"
                >
                  {r.href.replace("https://", "")}
                </a>
              )}
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-muted">
          This has been flagged for your clinician so they can check in with you. You can continue
          preparing your summary whenever you feel ready.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="primary" onClick={onAcknowledge}>
            I understand — continue
          </Button>
        </div>
      </div>
    </div>
  );
}
