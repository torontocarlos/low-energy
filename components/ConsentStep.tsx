"use client";

import { useState } from "react";
import { CONSENT_ACKS } from "@/lib/consent";

const ACKS = CONSENT_ACKS;

export function ConsentStep({
  accepted,
  onChange,
}: {
  accepted: string[];
  onChange: (next: string[]) => void;
}) {
  const [local, setLocal] = useState<string[]>(accepted);

  const toggle = (id: string) => {
    const next = local.includes(id) ? local.filter((x) => x !== id) : [...local, id];
    setLocal(next);
    onChange(next);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Before we begin</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        We ask a lot of questions because tiredness has many possible causes, and good preparation
        makes the conversation with your clinician shorter and more useful. It takes about 20–25
        minutes, and <span className="font-medium text-ink">you can save and continue at any time</span>.
      </p>

      <div className="mt-6 space-y-3">
        {ACKS.map((a) => {
          const checked = local.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => toggle(a.id)}
              aria-pressed={checked}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                checked ? "border-calm-400 bg-calm-50" : "border-line bg-white hover:border-calm-200"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded border ${
                  checked ? "border-calm-600 bg-calm-600 text-white" : "border-faint"
                }`}
              >
                {checked && "✓"}
              </span>
              <span className="leading-snug text-ink">{a.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { CONSENT_ACK_IDS } from "@/lib/consent";
