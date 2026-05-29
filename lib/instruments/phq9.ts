import { Instrument, LIKERT_0_3, ScoreBand, bandFor } from "./types";

const BANDS: ScoreBand[] = [
  { min: 0, max: 4, label: "Minimal", tone: "low" },
  { min: 5, max: 9, label: "Mild", tone: "mild" },
  { min: 10, max: 14, label: "Moderate", tone: "moderate" },
  { min: 15, max: 19, label: "Moderately severe", tone: "high" },
  { min: 20, max: 27, label: "Severe", tone: "severe" },
];

export const PHQ9: Instrument = {
  code: "PHQ9",
  title: "Patient Health Questionnaire (PHQ-9)",
  shortTitle: "Depression (PHQ-9)",
  intro:
    "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
  stem: "Over the last 2 weeks…",
  choices: LIKERT_0_3,
  items: [
    { id: "q1", text: "Little interest or pleasure in doing things" },
    { id: "q2", text: "Feeling down, depressed, or hopeless" },
    { id: "q3", text: "Trouble falling or staying asleep, or sleeping too much" },
    { id: "q4", text: "Feeling tired or having little energy" },
    { id: "q5", text: "Poor appetite or overeating" },
    {
      id: "q6",
      text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    },
    {
      id: "q7",
      text: "Trouble concentrating on things, such as reading the newspaper or watching television",
    },
    {
      id: "q8",
      text: "Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving around a lot more than usual",
    },
    {
      id: "q9",
      text: "Thoughts that you would be better off dead, or of hurting yourself in some way",
    },
  ],
  bands: BANDS,
  attribution: "PHQ-9 © Pfizer Inc. Free for clinical use with attribution.",
  score: (r) => {
    const ids = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9"];
    const score = ids.reduce((s, id) => s + (r[id] ?? 0), 0);
    const band = bandFor(score, BANDS);
    const item9 = r["q9"] ?? 0;
    return {
      score,
      maxScore: 27,
      band: band?.label,
      tone: band?.tone,
      crisis: item9 >= 1,
      summary: `PHQ-9 ${score}/27 — ${band?.label ?? "—"}${
        item9 >= 1 ? ` · ITEM 9 POSITIVE (self-harm thoughts: "${LIKERT_0_3[item9].label}")` : ""
      }`,
      detail: { item9 },
    };
  },
};
