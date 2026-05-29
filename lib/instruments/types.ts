// Shared instrument types for the fatigue pathway battery.
// Every instrument is data-driven so the renderer and scorer stay generic.

export type InstrumentCode =
  | "PHQ9"
  | "GAD7"
  | "ISI"
  | "STOPBANG"
  | "AUDIT_C"
  | "DSQ_SF_PEM"
  | "MDQ"
  | "DAST10";

export interface Choice {
  value: number;
  label: string;
}

export interface InstrumentItem {
  id: string;
  text: string;
  /** Optional per-item choices; falls back to the instrument-level `choices`. */
  choices?: Choice[];
  /** A second axis (e.g. DSQ-SF severity alongside frequency). */
  secondary?: {
    id: string;
    text: string;
    choices: Choice[];
  };
  /** DAST-10 item 3 is reverse-scored ("No" = 1 point). */
  reverse?: boolean;
}

export interface ScoreBand {
  /** Inclusive lower bound on the numeric score. */
  min: number;
  /** Inclusive upper bound. */
  max: number;
  label: string;
  /** Semantic level used for output styling, not a diagnosis. */
  tone: "low" | "mild" | "moderate" | "high" | "severe";
}

export interface ComputedScore {
  /** Primary numeric score, when the instrument has one. */
  score?: number;
  maxScore?: number;
  band?: string;
  tone?: ScoreBand["tone"];
  /** Boolean screen result for instruments that resolve to positive/negative. */
  positive?: boolean;
  /** Human-readable one-liner for the clinician packet. */
  summary: string;
  /** Extra structured detail (e.g. STOP-BANG component breakdown). */
  detail?: Record<string, unknown>;
  /** True when this instrument's responses indicate active crisis routing. */
  crisis?: boolean;
}

export type ResponseMap = Record<string, number>;

export interface Instrument {
  code: InstrumentCode;
  title: string;
  shortTitle: string;
  /** One-line framing shown above the items. Calm, plain-language. */
  intro: string;
  /** Stem question that prefixes each item, when applicable. */
  stem?: string;
  items: InstrumentItem[];
  /** Default choices used by items that don't override. */
  choices?: Choice[];
  bands?: ScoreBand[];
  attribution: string;
  /** Pure scoring function over the collected responses. */
  score: (responses: ResponseMap, ctx?: ScoringContext) => ComputedScore;
}

/** Context some instruments need (e.g. AUDIT-C sex-specific thresholds). */
export interface ScoringContext {
  sexAtBirth?: "female" | "male" | "intersex" | "unspecified";
}

export function bandFor(score: number, bands: ScoreBand[]): ScoreBand | undefined {
  return bands.find((b) => score >= b.min && score <= b.max);
}

/** Standard 0–3 Likert used by PHQ-9 / GAD-7. */
export const LIKERT_0_3: Choice[] = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

export const YES_NO: Choice[] = [
  { value: 1, label: "Yes" },
  { value: 0, label: "No" },
];
