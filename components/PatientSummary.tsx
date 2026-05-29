import { Answers } from "@/lib/intake/types";
import { freeText, labelForValue, labelsForMulti } from "@/lib/intake/labels";
import { CRISIS_RESOURCES, PEM_RESOURCES, SUPPORT_RESOURCES } from "@/lib/resources";
import { ComputedResults, SessionData } from "@/lib/types";
import { CtaMenu } from "./CtaMenu";

function SummaryHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-7 text-base font-semibold text-ink print-block">{children}</h3>;
}

export function PatientSummary({
  session,
  results,
}: {
  session: SessionData;
  results: ComputedResults;
}) {
  const a: Answers = session.answers;
  const pem = results.pemPositive;

  const types = labelsForMulti("tired_type", a["tired_type"]);
  const duration = labelForValue("duration", a["duration"]).toLowerCase();

  // "What we noticed": gentle phrases from the considerations with real signal.
  const noticed = results.differential
    .filter((d) => d.level === "strong" || d.level === "moderate")
    .map((d) => d.patientPhrase)
    .filter(Boolean) as string[];

  // Urgent things to surface kindly.
  const urgent = results.flags.filter((f) => f.severity === "urgent" && f.patientNote);
  const crisis = results.flags.find((f) => f.severity === "crisis");

  return (
    <article className="leading-relaxed text-ink">
      <h2 className="text-xl font-semibold">Your fatigue summary</h2>
      <p className="mt-1 text-sm text-muted">
        A plain-language recap to bring to a conversation with a clinician. Take what&apos;s useful.
      </p>

      <SummaryHeading>What you described</SummaryHeading>
      <p className="mt-1 text-sm text-muted">
        You&apos;ve been dealing with{" "}
        {types.length ? types.map((t) => t.split(" — ")[0].toLowerCase()).join(", ") : "tiredness"} that
        has been going on for {duration}.{" "}
        {labelForValue("impact_work", a["impact_work"]) !== "—" &&
          a["impact_work"] !== "none" &&
          "It's been affecting your day-to-day, which is worth taking seriously."}
      </p>

      {crisis && (
        <div className="mt-4 rounded-xl border border-urgent-200 bg-urgent-50 p-4 print-block">
          <p className="text-sm font-medium text-urgent-700">You&apos;re not alone</p>
          <p className="mt-1 text-sm text-ink">{crisis.patientNote}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {CRISIS_RESOURCES.map((r) => (
              <li key={r.name}>
                <span className="font-medium">{r.name}:</span> {r.detail}
              </li>
            ))}
          </ul>
        </div>
      )}

      {noticed.length > 0 && (
        <>
          <SummaryHeading>What we noticed in what you shared</SummaryHeading>
          <p className="mt-1 text-sm text-muted">
            None of these are diagnoses — they&apos;re things worth talking through with a clinician.
          </p>
          <ul className="mt-2 space-y-2">
            {noticed.map((n, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink">
                <span className="text-calm-400">•</span>
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {pem && (
        <div className="mt-6 rounded-xl border border-warn-200 bg-warn-50 p-4 print-block">
          <p className="text-sm font-semibold text-warn-700">An important pattern: post-exertional malaise</p>
          <p className="mt-1 text-sm text-ink">
            You described a pattern where activity makes you significantly worse afterward — sometimes a
            day or two later. This is called <b>post-exertional malaise</b>. It matters because the
            standard advice for tiredness — gradually build up your activity — can actually make this
            pattern worse. The right approach is something called <b>pacing</b>, and your clinician
            should know about this pattern. There are resources at the bottom of this summary that
            explain it further.
          </p>
        </div>
      )}

      {urgent.length > 0 && (
        <>
          <SummaryHeading>Important things to know</SummaryHeading>
          <ul className="mt-2 space-y-2">
            {urgent.map((f) => (
              <li key={f.code} className="rounded-lg border border-urgent-200 bg-urgent-50 p-3 text-sm text-ink print-block">
                {f.patientNote}
              </li>
            ))}
          </ul>
        </>
      )}

      <SummaryHeading>What the workup usually looks like</SummaryHeading>
      <p className="mt-1 text-sm text-muted">
        Most of the time, fatigue is explained by a small number of common things — mental health,
        sleep, lifestyle, medications, sometimes anemia or thyroid. Expect a conversation about your
        history, a focused exam, and a small set of blood tests; sometimes a sleep study or another
        targeted check. Sometimes it takes a few visits to sort out. Sometimes it resolves before the
        answer is clear. And sometimes the answer doesn&apos;t come into view right away — what matters
        then is feeling supported while you keep looking.
      </p>

      <SummaryHeading>What might help in the meantime</SummaryHeading>
      {pem ? (
        <p className="mt-1 text-sm text-muted">
          Until you&apos;ve talked to a clinician, <b>pacing</b> — staying within your current activity
          tolerance rather than pushing through — is the most evidence-based approach for the pattern
          you described. Please don&apos;t try to &ldquo;build up&rdquo; through it; that often backfires
          here.
        </p>
      ) : (
        <ul className="mt-1 space-y-1.5 text-sm text-muted">
          <li>• Keep a steady sleep and wake time, even on days off.</li>
          <li>• Go easy on alcohol and on caffeine later in the day.</li>
          <li>• Hydration, regular meals, and gentle movement as you&apos;re able.</li>
          <li>• If mood is part of the picture, reaching out for support counts as taking care of your energy.</li>
        </ul>
      )}

      <SummaryHeading>What this is not</SummaryHeading>
      <p className="mt-1 text-sm text-muted">
        This is not a diagnosis. It&apos;s structured preparation for a conversation with a clinician.
      </p>

      <SummaryHeading>Resources</SummaryHeading>
      <ul className="mt-1 space-y-1.5 text-sm">
        {SUPPORT_RESOURCES.map((r) => (
          <li key={r.name}>
            <span className="font-medium text-ink">{r.name}</span> — <span className="text-muted">{r.detail}</span>
          </li>
        ))}
        {pem &&
          PEM_RESOURCES.map((r) => (
            <li key={r.name}>
              <span className="font-medium text-ink">{r.name}</span> — <span className="text-muted">{r.detail}</span>
            </li>
          ))}
      </ul>

      <div className="no-print">
        <CtaMenu session={session} />
      </div>
    </article>
  );
}
