import { INSTRUMENTS } from "./instruments";
import { InstrumentCode } from "./instruments/types";
import { INTAKE_SECTIONS } from "./intake/schema";
import { Answers } from "./intake/types";
import { SessionData } from "./types";

export type Step =
  | { kind: "consent" }
  | { kind: "section"; id: string; title: string }
  | { kind: "instrument"; code: InstrumentCode; title: string };

// PEM screen → DSQ-SF trigger. Sensitive by design (PEM is a make-or-break
// clinical distinction and we'd rather administer the confirmatory subscale).
export function pemScreenPositive(a: Answers): boolean {
  const q1 = a["pem_screen_q1"];
  if (q1 === "often" || q1 === "always") return true;
  if (q1 === "sometimes") {
    return (
      a["pem_recovery"] === "gt2d" ||
      a["pem_recovery"] === "weeks" ||
      a["pem_disproportionate"] === "yes"
    );
  }
  return false;
}

/** PHQ-9 ≥ 10 (computed live) → administer MDQ. */
export function phq9TriggersMdq(session: SessionData): boolean {
  const responses = session.instrumentResponses["PHQ9"];
  if (!responses) return false;
  const score = INSTRUMENTS.PHQ9.score(responses).score ?? 0;
  return score >= 10;
}

/** Build the ordered, dynamic step list from current answers/responses (§10). */
export function buildSteps(session: SessionData): Step[] {
  const a = session.answers;
  const steps: Step[] = [{ kind: "consent" }];

  const section = (id: string): Step => {
    const s = INTAKE_SECTIONS.find((x) => x.id === id)!;
    return { kind: "section", id: s.id, title: s.title };
  };
  const instrument = (code: InstrumentCode): Step => ({
    kind: "instrument",
    code,
    title: INSTRUMENTS[code].shortTitle,
  });

  steps.push(section("demographics"));
  steps.push(section("opening"));
  steps.push(section("characterization"));
  steps.push(section("pem_screen"));
  if (pemScreenPositive(a)) steps.push(instrument("DSQ_SF_PEM"));
  steps.push(section("sleep_architecture"));
  steps.push(instrument("ISI"));
  steps.push(instrument("STOPBANG"));
  steps.push(section("mood_context"));
  steps.push(instrument("PHQ9"));
  steps.push(instrument("GAD7"));
  if (phq9TriggersMdq(session)) steps.push(instrument("MDQ"));
  steps.push(section("weight_appetite"));
  steps.push(section("constitutional"));
  steps.push(section("endocrine"));
  steps.push(section("medications"));
  steps.push(section("diet_activity_substances"));
  steps.push(instrument("AUDIT_C"));
  if (a["other_substances_used"] === "yes") steps.push(instrument("DAST10"));
  steps.push(section("history"));
  // Reproductive context: only if applicable (sex at birth female in v0).
  const repro = INTAKE_SECTIONS.find((s) => s.id === "reproductive")!;
  if (!repro.condition || repro.condition(a)) steps.push(section("reproductive"));
  steps.push(section("impact_goals"));

  return steps;
}

/** Crisis condition: soft-form SI positive OR PHQ-9 item 9 ≥ 1. */
export function isCrisisActive(session: SessionData): boolean {
  if (session.answers["soft_si"] === "yes") return true;
  const phq9 = session.instrumentResponses["PHQ9"];
  if (phq9 && (phq9["q9"] ?? 0) >= 1) return true;
  return false;
}

/** Major-block markers for an honest progress indicator (brief tone note). */
export function progressFor(steps: Step[], cursor: number): { current: number; total: number } {
  return { current: Math.min(cursor + 1, steps.length), total: steps.length };
}
