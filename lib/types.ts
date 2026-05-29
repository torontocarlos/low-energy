import { ComputedScore, InstrumentCode, ResponseMap } from "./instruments/types";
import { Answers } from "./intake/types";

export type SessionStatus =
  | "in_progress"
  | "completed"
  | "abandoned"
  | "crisis_interrupted";

/** Everything we persist locally for save-and-continue (v0: localStorage). */
export interface SessionData {
  id: string;
  appVersion: string;
  intakeVersion: number;
  status: SessionStatus;
  answers: Answers;
  instrumentResponses: Partial<Record<InstrumentCode, ResponseMap>>;
  /** Index into the *static* maximal step list — recomputed on resume. */
  stepCursor: number;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  crisisAcknowledged?: boolean;
}

export type FlagSeverity =
  | "crisis"
  | "urgent"
  | "significant"
  | "comorbidity"
  | "caution"
  | "differential_pivot";

export interface Flag {
  code: string;
  severity: FlagSeverity;
  /** Clinician-facing title. */
  title: string;
  /** Clinician-facing detail. */
  clinicianNote: string;
  /** Kind, plain-language framing for the patient summary (urgent flags). */
  patientNote?: string;
}

export interface DifferentialItem {
  key: string;
  label: string;
  /** Higher = stronger signal from this user's intake. */
  strength: number;
  /** "strong" | "moderate" | "low" — derived from strength for display. */
  level: "strong" | "moderate" | "low";
  /** Clinician evidence bullets. */
  evidence: string[];
  /** Gentle, non-diagnostic phrasing for the patient summary. */
  patientPhrase?: string;
}

export interface ComputedResults {
  scores: Partial<Record<InstrumentCode, ComputedScore>>;
  flags: Flag[];
  differential: DifferentialItem[];
  pemPositive: boolean;
  crisis: boolean;
  /** Conditional lab/investigation additions beyond the standard panel. */
  conditionalWorkup: string[];
}

export const APP_VERSION = "0.1.0";
export const INTAKE_VERSION = 1;
