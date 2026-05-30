"use client";

import { useState } from "react";
import Link from "next/link";
import { SessionData } from "@/lib/types";

function CtaCard({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">{body}</p>
      <div className="mt-3">{action}</div>
    </div>
  );
}

const linkClass =
  "inline-flex items-center justify-center rounded-lg border border-calm-400 px-4 py-2 text-sm font-medium text-calm-700 hover:bg-calm-50";

export function CtaMenu({ session }: { session: SessionData }) {
  const [emailNote, setEmailNote] = useState(false);

  const mailto = () => {
    const subject = encodeURIComponent("My fatigue summary (Ajax Harwood Clinic)");
    const body = encodeURIComponent(
      "I prepared a fatigue summary to discuss with a clinician.\n\nTip: use 'Print or download' to save a PDF, then attach it to this email or bring it to your visit.\n",
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setEmailNote(true);
  };

  return (
    <div className="mt-10">
      <h3 className="text-base font-semibold text-ink">What would you like to do next?</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <CtaCard
          title="Book with Dr. Yu at Ajax Harwood Clinic"
          body="For patients of Ajax Harwood Clinic. Bring your summary to the visit."
          action={<a href="#" className={linkClass}>Book a visit</a>}
        />
        <CtaCard
          title="Email this to yourself"
          body="Keep a copy, or send it ahead to your own clinician — many people haven't raised this with anyone yet, and that's okay."
          action={
            <button onClick={mailto} className={linkClass}>
              {emailNote ? "Opening email…" : "Email to myself"}
            </button>
          }
        />
        <CtaCard
          title="Print or download"
          body="Save a PDF or print a copy of this summary and the clinician packet."
          action={
            <button onClick={() => window.print()} className={linkClass}>
              Print / Save as PDF
            </button>
          }
        />
        <CtaCard
          title="Request a referral through your family doctor"
          body="Not a patient of Ajax Harwood Clinic? Bring this summary to your own family doctor."
          action={<span className="text-sm text-faint">Bring the printed summary to your visit</span>}
        />
        <CtaCard
          title="Save and continue later"
          body="Your answers are saved on this device. Close the tab and return anytime — this summary will be here."
          action={
            <Link href="/" className={linkClass}>
              Back to start
            </Link>
          }
        />
      </div>
    </div>
  );
}
