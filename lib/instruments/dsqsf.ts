import { Choice, Instrument } from "./types";

// DSQ-SF post-exertional malaise (PEM) subscale.
// Each symptom is rated on two axes over the past 6 months: frequency and severity.
const FREQUENCY: Choice[] = [
  { value: 0, label: "None of the time" },
  { value: 1, label: "A little of the time" },
  { value: 2, label: "About half the time" },
  { value: 3, label: "Most of the time" },
  { value: 4, label: "All of the time" },
];

const SEVERITY: Choice[] = [
  { value: 0, label: "Not present" },
  { value: 1, label: "Mild" },
  { value: 2, label: "Moderate" },
  { value: 3, label: "Severe" },
  { value: 4, label: "Very severe" },
];

// Published operationalization: a symptom "counts" when frequency ≥ 2 AND
// severity ≥ 2 (≥ "about half the time" and ≥ moderate). v0 flags PEM positive
// when ≥ 1 of the 5 PEM symptoms meets this bar (sensitive). Tunable below.
const FREQ_THRESHOLD = 2;
const SEV_THRESHOLD = 2;
const POSITIVE_COUNT = 1;

const ITEM_IDS = ["pem1", "pem2", "pem3", "pem4", "pem5"];

export const DSQ_SF_PEM: Instrument = {
  code: "DSQ_SF_PEM",
  title: "DePaul Symptom Questionnaire — Short Form (PEM subscale)",
  shortTitle: "Post-exertional malaise (DSQ-SF)",
  intro:
    "For each item, tell us how often you have experienced it over the past 6 months, and how severe it has been when present. Take your time.",
  items: ITEM_IDS.map((id, i) => ({
    id: `${id}_freq`,
    text: [
      "Dead, heavy feeling after starting to exercise",
      "Next-day soreness or fatigue after non-strenuous, everyday activities",
      "Mentally tired after the slightest effort",
      "Minimum exercise makes you physically tired",
      "Physically drained or sick after mild activity",
    ][i],
    choices: FREQUENCY,
    secondary: { id: `${id}_sev`, text: "Severity when present", choices: SEVERITY },
  })),
  attribution:
    "DePaul Symptom Questionnaire — Short Form. Jason et al., DePaul University Center for Community Research. Free with attribution.",
  score: (r) => {
    let presentCount = 0;
    const presentItems: string[] = [];
    ITEM_IDS.forEach((id, i) => {
      const freq = r[`${id}_freq`] ?? 0;
      const sev = r[`${id}_sev`] ?? 0;
      if (freq >= FREQ_THRESHOLD && sev >= SEV_THRESHOLD) {
        presentCount += 1;
        presentItems.push(DSQ_SF_PEM.items[i].text);
      }
    });
    const positive = presentCount >= POSITIVE_COUNT;
    return {
      positive,
      score: presentCount,
      maxScore: 5,
      tone: positive ? "high" : "low",
      band: positive ? "PEM screen POSITIVE" : "PEM screen negative",
      summary: `DSQ-SF PEM: ${positive ? "POSITIVE" : "negative"} (${presentCount}/5 symptoms ≥ moderate & ≥ half the time)`,
      detail: { presentCount, presentItems, freqThreshold: FREQ_THRESHOLD, sevThreshold: SEV_THRESHOLD },
    };
  },
};
