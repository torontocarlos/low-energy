import { INSTRUMENTS } from "./instruments";
import { ComputedScore, InstrumentCode, ResponseMap, ScoringContext } from "./instruments/types";
import { Answers } from "./intake/types";
import { SessionData } from "./types";

export function scoringContext(answers: Answers): ScoringContext {
  const sex = answers["sex_at_birth"];
  return {
    sexAtBirth:
      sex === "female" || sex === "male" || sex === "intersex"
        ? (sex as ScoringContext["sexAtBirth"])
        : "unspecified",
  };
}

/** Score every instrument that has responses recorded on the session. */
export function scoreAll(session: SessionData): Partial<Record<InstrumentCode, ComputedScore>> {
  const ctx = scoringContext(session.answers);
  const out: Partial<Record<InstrumentCode, ComputedScore>> = {};
  (Object.keys(session.instrumentResponses) as InstrumentCode[]).forEach((code) => {
    const responses = session.instrumentResponses[code] as ResponseMap | undefined;
    if (!responses) return;
    out[code] = INSTRUMENTS[code].score(responses, ctx);
  });
  return out;
}
