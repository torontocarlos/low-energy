import { Choice, Instrument, ScoreBand, bandFor } from "./types";

const BANDS: ScoreBand[] = [
  { min: 0, max: 7, label: "No clinically significant insomnia", tone: "low" },
  { min: 8, max: 14, label: "Subthreshold insomnia", tone: "mild" },
  { min: 15, max: 21, label: "Moderate insomnia", tone: "moderate" },
  { min: 22, max: 28, label: "Severe insomnia", tone: "severe" },
];

const SEVERITY: Choice[] = [
  { value: 0, label: "None" },
  { value: 1, label: "Mild" },
  { value: 2, label: "Moderate" },
  { value: 3, label: "Severe" },
  { value: 4, label: "Very severe" },
];

const SATISFACTION: Choice[] = [
  { value: 0, label: "Very satisfied" },
  { value: 1, label: "Satisfied" },
  { value: 2, label: "Moderately satisfied" },
  { value: 3, label: "Dissatisfied" },
  { value: 4, label: "Very dissatisfied" },
];

const NOTICEABLE: Choice[] = [
  { value: 0, label: "Not at all noticeable" },
  { value: 1, label: "A little" },
  { value: 2, label: "Somewhat" },
  { value: 3, label: "Much" },
  { value: 4, label: "Very much noticeable" },
];

const INTERFERE: Choice[] = [
  { value: 0, label: "Not at all interfering" },
  { value: 1, label: "A little" },
  { value: 2, label: "Somewhat" },
  { value: 3, label: "Much" },
  { value: 4, label: "Very much interfering" },
];

const WORRIED: Choice[] = [
  { value: 0, label: "Not at all worried" },
  { value: 1, label: "A little" },
  { value: 2, label: "Somewhat" },
  { value: 3, label: "Much" },
  { value: 4, label: "Very much worried" },
];

export const ISI: Instrument = {
  code: "ISI",
  title: "Insomnia Severity Index (ISI)",
  shortTitle: "Insomnia (ISI)",
  intro:
    "These questions are about your sleep over the last 2 weeks.",
  items: [
    {
      id: "q1",
      text: "Difficulty falling asleep",
      choices: SEVERITY,
    },
    { id: "q2", text: "Difficulty staying asleep", choices: SEVERITY },
    { id: "q3", text: "Problem waking up too early", choices: SEVERITY },
    {
      id: "q4",
      text: "How satisfied / dissatisfied are you with your current sleep pattern?",
      choices: SATISFACTION,
    },
    {
      id: "q5",
      text: "How noticeable to others do you think your sleep problem is in terms of impairing the quality of your life?",
      choices: NOTICEABLE,
    },
    {
      id: "q6",
      text: "How worried / distressed are you about your current sleep problem?",
      choices: WORRIED,
    },
    {
      id: "q7",
      text: "To what extent do you consider your sleep problem to interfere with your daily functioning (e.g. daytime fatigue, mood, ability to function at work / daily chores, concentration, memory)?",
      choices: INTERFERE,
    },
  ],
  bands: BANDS,
  attribution: "Insomnia Severity Index — Charles M. Morin. Free for clinical use with attribution.",
  score: (r) => {
    const ids = ["q1", "q2", "q3", "q4", "q5", "q6", "q7"];
    const score = ids.reduce((s, id) => s + (r[id] ?? 0), 0);
    const band = bandFor(score, BANDS);
    return {
      score,
      maxScore: 28,
      band: band?.label,
      tone: band?.tone,
      summary: `ISI ${score}/28 — ${band?.label ?? "—"}`,
    };
  },
};
