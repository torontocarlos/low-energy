import { Instrument, ScoreBand, YES_NO, bandFor } from "./types";

const BANDS: ScoreBand[] = [
  { min: 0, max: 0, label: "No problems reported", tone: "low" },
  { min: 1, max: 2, label: "Low level", tone: "mild" },
  { min: 3, max: 5, label: "Moderate level", tone: "moderate" },
  { min: 6, max: 8, label: "Substantial level", tone: "high" },
  { min: 9, max: 10, label: "Severe level", tone: "severe" },
];

export const DAST10: Instrument = {
  code: "DAST10",
  title: "Drug Abuse Screening Test (DAST-10)",
  shortTitle: "Drug use (DAST-10)",
  intro:
    "These questions are about your use of drugs (not including alcohol) over the past 12 months — this includes non-medical use of prescription medications as well as other drugs.",
  choices: YES_NO,
  items: [
    { id: "q1", text: "Have you used drugs other than those required for medical reasons?" },
    { id: "q2", text: "Do you abuse more than one drug at a time?" },
    {
      id: "q3",
      text: "Are you always able to stop using drugs when you want to?",
      reverse: true,
    },
    { id: "q4", text: "Have you had blackouts or flashbacks as a result of drug use?" },
    { id: "q5", text: "Do you ever feel bad or guilty about your drug use?" },
    {
      id: "q6",
      text: "Does your spouse (or parents) ever complain about your involvement with drugs?",
    },
    { id: "q7", text: "Have you neglected your family because of your use of drugs?" },
    { id: "q8", text: "Have you engaged in illegal activities in order to obtain drugs?" },
    {
      id: "q9",
      text: "Have you ever experienced withdrawal symptoms (felt sick) when you stopped taking drugs?",
    },
    {
      id: "q10",
      text: "Have you had medical problems as a result of your drug use (e.g. memory loss, hepatitis, convulsions, bleeding)?",
    },
  ],
  bands: BANDS,
  attribution: "Drug Abuse Screening Test (DAST-10) — Harvey Skinner, 1982. Public domain.",
  score: (r) => {
    const score = DAST10.items.reduce((s, item) => {
      const v = r[item.id] ?? 0;
      // Reverse item: "No" (0) scores a point.
      return s + (item.reverse ? (v === 0 ? 1 : 0) : v);
    }, 0);
    const band = bandFor(score, BANDS);
    return {
      score,
      maxScore: 10,
      band: band?.label,
      tone: band?.tone,
      summary: `DAST-10 ${score}/10 — ${band?.label ?? "—"}`,
    };
  },
};
