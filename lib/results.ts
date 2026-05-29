import { computeDifferential, computeConditionalWorkup } from "./differential";
import { computeFlags, sortFlags } from "./flags";
import { scoreAll } from "./scoring";
import { ComputedResults, SessionData } from "./types";

/** Single entry point: turn a session into everything the outputs need. */
export function computeResults(session: SessionData): ComputedResults {
  const scores = scoreAll(session);
  const flags = sortFlags(computeFlags(session.answers, scores));
  const differential = computeDifferential(session.answers, scores);
  const conditionalWorkup = computeConditionalWorkup(session.answers, scores);
  const pemPositive = scores["DSQ_SF_PEM"]?.positive === true;
  const crisis = flags.some((f) => f.severity === "crisis");
  return { scores, flags, differential, pemPositive, crisis, conditionalWorkup };
}
