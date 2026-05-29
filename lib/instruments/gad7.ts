import { Instrument, LIKERT_0_3, ScoreBand, bandFor } from "./types";

const BANDS: ScoreBand[] = [
  { min: 0, max: 4, label: "Minimal", tone: "low" },
  { min: 5, max: 9, label: "Mild", tone: "mild" },
  { min: 10, max: 14, label: "Moderate", tone: "moderate" },
  { min: 15, max: 21, label: "Severe", tone: "severe" },
];

export const GAD7: Instrument = {
  code: "GAD7",
  title: "Generalized Anxiety Disorder scale (GAD-7)",
  shortTitle: "Anxiety (GAD-7)",
  intro:
    "Over the last 2 weeks, how often have you been bothered by the following problems?",
  stem: "Over the last 2 weeks…",
  choices: LIKERT_0_3,
  items: [
    { id: "q1", text: "Feeling nervous, anxious, or on edge" },
    { id: "q2", text: "Not being able to stop or control worrying" },
    { id: "q3", text: "Worrying too much about different things" },
    { id: "q4", text: "Trouble relaxing" },
    { id: "q5", text: "Being so restless that it is hard to sit still" },
    { id: "q6", text: "Becoming easily annoyed or irritable" },
    { id: "q7", text: "Feeling afraid, as if something awful might happen" },
  ],
  bands: BANDS,
  attribution: "GAD-7 © Pfizer Inc. Free for clinical use with attribution.",
  score: (r) => {
    const ids = ["q1", "q2", "q3", "q4", "q5", "q6", "q7"];
    const score = ids.reduce((s, id) => s + (r[id] ?? 0), 0);
    const band = bandFor(score, BANDS);
    return {
      score,
      maxScore: 21,
      band: band?.label,
      tone: band?.tone,
      summary: `GAD-7 ${score}/21 — ${band?.label ?? "—"}`,
    };
  },
};
