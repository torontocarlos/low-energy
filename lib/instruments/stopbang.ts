import { Instrument, ScoreBand, YES_NO, bandFor } from "./types";

// Cumulative STOP-BANG banding per the standard 0–8 risk stratification.
const BANDS: ScoreBand[] = [
  { min: 0, max: 2, label: "Low risk of obstructive sleep apnea", tone: "low" },
  { min: 3, max: 4, label: "Intermediate risk of OSA", tone: "moderate" },
  { min: 5, max: 8, label: "High risk of OSA", tone: "high" },
];

export const STOPBANG: Instrument = {
  code: "STOPBANG",
  title: "STOP-BANG Questionnaire",
  shortTitle: "Sleep apnea (STOP-BANG)",
  intro:
    "These questions screen for sleep apnea — a common, treatable cause of unrefreshing sleep and daytime fatigue. Answer as best you can; 'don't know' counts as no.",
  choices: YES_NO,
  items: [
    {
      id: "snore",
      text: "Do you snore loudly (louder than talking, or loud enough to be heard through a closed door)?",
    },
    {
      id: "tired",
      text: "Do you often feel tired, fatigued, or sleepy during the daytime?",
    },
    {
      id: "observed",
      text: "Has anyone observed you stop breathing, or choking / gasping, during your sleep?",
    },
    {
      id: "pressure",
      text: "Do you have, or are you being treated for, high blood pressure?",
    },
    { id: "bmi", text: "Is your body mass index more than 35 kg/m²?" },
    { id: "age", text: "Are you older than 50 years?" },
    {
      id: "neck",
      text: "Is your neck large? (collar size 40 cm / 16 inches or larger)",
    },
    { id: "male", text: "Were you assigned male at birth?" },
  ],
  bands: BANDS,
  attribution:
    "STOP-BANG Questionnaire — Chung et al., University of Toronto. Free for non-commercial use.",
  score: (r) => {
    const ids = ["snore", "tired", "observed", "pressure", "bmi", "age", "neck", "male"];
    const score = ids.reduce((s, id) => s + (r[id] ?? 0), 0);
    const band = bandFor(score, BANDS);
    return {
      score,
      maxScore: 8,
      band: band?.label,
      tone: band?.tone,
      summary: `STOP-BANG ${score}/8 — ${band?.label ?? "—"}`,
      detail: {
        observedApnea: (r["observed"] ?? 0) === 1,
        snore: (r["snore"] ?? 0) === 1,
      },
    };
  },
};
