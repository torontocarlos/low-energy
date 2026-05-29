import { Choice, Instrument } from "./types";

const FREQ: Choice[] = [
  { value: 0, label: "Never" },
  { value: 1, label: "Monthly or less" },
  { value: 2, label: "2–4 times a month" },
  { value: 3, label: "2–3 times a week" },
  { value: 4, label: "4 or more times a week" },
];

const TYPICAL: Choice[] = [
  { value: 0, label: "1 or 2" },
  { value: 1, label: "3 or 4" },
  { value: 2, label: "5 or 6" },
  { value: 3, label: "7 to 9" },
  { value: 4, label: "10 or more" },
];

const BINGE: Choice[] = [
  { value: 0, label: "Never" },
  { value: 1, label: "Less than monthly" },
  { value: 2, label: "Monthly" },
  { value: 3, label: "Weekly" },
  { value: 4, label: "Daily or almost daily" },
];

export const AUDIT_C: Instrument = {
  code: "AUDIT_C",
  title: "Alcohol Use Disorders Identification Test — Consumption (AUDIT-C)",
  shortTitle: "Alcohol (AUDIT-C)",
  intro:
    "Alcohol can directly contribute to fatigue and disrupt sleep. A standard drink is roughly one 341 mL beer (5%), one 142 mL glass of wine (12%), or one 43 mL shot of spirits (40%).",
  items: [
    { id: "q1", text: "How often do you have a drink containing alcohol?", choices: FREQ },
    {
      id: "q2",
      text: "How many standard drinks do you have on a typical day when you are drinking?",
      choices: TYPICAL,
    },
    {
      id: "q3",
      text: "How often do you have six or more standard drinks on one occasion?",
      choices: BINGE,
    },
  ],
  attribution: "AUDIT-C — World Health Organization. Free for clinical use.",
  score: (r, ctx) => {
    const score = (r["q1"] ?? 0) + (r["q2"] ?? 0) + (r["q3"] ?? 0);
    // Sex-specific thresholds: ≥4 (male), ≥3 (female / unspecified — use the
    // more sensitive cut so we don't under-flag).
    const threshold = ctx?.sexAtBirth === "male" ? 4 : 3;
    const positive = score >= threshold;
    return {
      score,
      maxScore: 12,
      positive,
      tone: positive ? "moderate" : "low",
      band: positive ? "Positive screen" : "Negative screen",
      summary: `AUDIT-C ${score}/12 — ${positive ? "positive" : "negative"} (threshold ≥${threshold})`,
      detail: { threshold },
    };
  },
};
