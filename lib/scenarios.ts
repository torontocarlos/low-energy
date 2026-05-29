import { INSTRUMENTS } from "./instruments";
import { InstrumentCode, ResponseMap } from "./instruments/types";
import { Answers } from "./intake/types";
import { CONSENT_ACK_IDS } from "./consent";
import { APP_VERSION, INTAKE_VERSION, SessionData } from "./types";

// Dev-only fixtures mirroring the five (+crisis) test profiles in brief §14.11.
// They seed a completed session so the outputs can be inspected without filling
// the full 25-minute intake by hand. Not part of the patient-facing flow.

function fill(code: InstrumentCode, value: number, overrides: ResponseMap = {}): ResponseMap {
  const r: ResponseMap = {};
  for (const item of INSTRUMENTS[code].items) {
    r[item.id] = value;
    if (item.secondary) r[item.secondary.id] = value;
  }
  return { ...r, ...overrides };
}

const BASE_ANSWERS: Answers = {
  _consent: [...CONSENT_ACK_IDS],
  age: 45,
  sex_at_birth: "female",
  postal_fsa: "L1S",
  opener_freetext: "I'm tired all the time and it's not getting better.",
  duration: "1to6m",
  onset: "months",
  trigger_freetext: "",
  tired_type: ["physical"],
  rest_restorative: "sometimes",
  fatigue_diurnal: "afternoon",
  pem_screen_q1: "never",
  pem_decreasing_tolerance: "no",
  total_sleep_workday_h: 7,
  total_sleep_offday_h: 8,
  night_awakenings: "one",
  snoring_loud: "no",
  witnessed_apnea: "no",
  rls: "no",
  parasomnia_features: ["none"],
  shift_work: "no",
  naps_pattern: "no",
  mood_down: "no",
  soft_si: "no",
  stressors_multi_select: ["none"],
  weight_change_unintentional: "none",
  appetite_change: "unchanged",
  constitutional_symptoms: ["none"],
  hyperthyroid_features: ["none"],
  hypothyroid_features: ["none"],
  known_thyroid: "no",
  med_list_freetext: "None",
  med_classes: ["none"],
  diet_pattern: "omnivore",
  activity_level: "light",
  nicotine_use: "no",
  cannabis_use: "none",
  other_substances_used: "no",
  known_conditions: ["none"],
  pregnancy_status_periconception: "no",
  heavy_menses: "no",
  menorrhagia: "no",
  impact_work: "some",
  impact_relationships: "some",
  impact_pleasure: "less",
  impact_iadl: "some",
  goals_freetext: "Get through a day without crashing.",
  visit_hopes: ["understand", "rule_out"],
};

const BASE_INSTRUMENTS: Partial<Record<InstrumentCode, ResponseMap>> = {
  PHQ9: fill("PHQ9", 0),
  GAD7: fill("GAD7", 0),
  ISI: fill("ISI", 0),
  STOPBANG: fill("STOPBANG", 0),
  AUDIT_C: fill("AUDIT_C", 0),
};

export interface Scenario {
  id: string;
  label: string;
  note: string;
  answers: Answers;
  instruments: Partial<Record<InstrumentCode, ResponseMap>>;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "depression_insomnia",
    label: "Depression + insomnia",
    note: "PHQ-9 moderately severe, ISI severe, anhedonia, stressors. MDQ administered, negative.",
    answers: {
      ...BASE_ANSWERS,
      tired_type: ["mental", "emotional"],
      rest_restorative: "rarely",
      mood_down: "often",
      impact_pleasure: "no",
      stressors_multi_select: ["job", "financial"],
    },
    instruments: {
      ...BASE_INSTRUMENTS,
      PHQ9: fill("PHQ9", 2, { q3: 3, q4: 3, q9: 0 }), // ~17, item9 negative
      GAD7: fill("GAD7", 1, { q1: 2, q2: 2 }),
      ISI: fill("ISI", 3, { q1: 4, q4: 4, q7: 4 }), // severe
      MDQ: fill("MDQ", 0, { problem: 0, same_period: 0 }),
    },
  },
  {
    id: "osa",
    label: "Strong OSA candidate",
    note: "STOP-BANG 8/8, witnessed apnea, severe ISI → osa_strong significant flag.",
    answers: {
      ...BASE_ANSWERS,
      sex_at_birth: "male",
      age: 56,
      tired_type: ["sleepy", "physical"],
      rest_restorative: "no",
      snoring_loud: "yes",
      witnessed_apnea: "yes",
      am_headache: "yes",
    },
    instruments: {
      ...BASE_INSTRUMENTS,
      STOPBANG: fill("STOPBANG", 1), // all yes → 8/8
      ISI: fill("ISI", 4), // 28 severe
    },
  },
  {
    id: "pem",
    label: "PEM-positive post-viral",
    note: "DSQ-SF positive, decreasing tolerance, recent COVID → differential pivot + PEM-aware output.",
    answers: {
      ...BASE_ANSWERS,
      duration: "gt6m",
      tired_type: ["physical", "mental"],
      rest_restorative: "no",
      pem_screen_q1: "often",
      pem_recovery: "gt2d",
      pem_disproportionate: "yes",
      pem_decreasing_tolerance: "yes",
      known_conditions: ["recent_infection"],
      recent_covid_freetext: "Had COVID 4 months ago; never bounced back; I crash for days after doing too much.",
    },
    instruments: {
      ...BASE_INSTRUMENTS,
      DSQ_SF_PEM: fill("DSQ_SF_PEM", 3), // freq 3 / sev 3 for all → positive
    },
  },
  {
    id: "iatrogenic",
    label: "Iatrogenic (medications)",
    note: "Multiple sedating meds + recent addition → iatrogenic high signal.",
    answers: {
      ...BASE_ANSWERS,
      med_list_freetext: "metoprolol 50mg, pregabalin 75mg, lorazepam 1mg at night, cetirizine 10mg",
      med_classes: ["beta_blocker", "gabapentinoid", "benzo_z", "antihistamine"],
      med_changes_recent: "Started pregabalin about 3 weeks ago.",
    },
    instruments: { ...BASE_INSTRUMENTS },
  },
  {
    id: "alarm",
    label: "Alarm features",
    note: "Unintentional weight loss + night sweats + lymphadenopathy → urgent flags.",
    answers: {
      ...BASE_ANSWERS,
      weight_change_unintentional: "lost",
      weight_change_amount: "about 15 lbs over 2 months",
      appetite_change: "decreased",
      constitutional_symptoms: ["fever_night_sweats", "lymphadenopathy"],
    },
    instruments: { ...BASE_INSTRUMENTS },
  },
  {
    id: "crisis",
    label: "Crisis (SI positive)",
    note: "Soft-form SI + PHQ-9 item 9 positive → crisis flag in both outputs.",
    answers: {
      ...BASE_ANSWERS,
      mood_down: "often",
      soft_si: "yes",
    },
    instruments: {
      ...BASE_INSTRUMENTS,
      PHQ9: fill("PHQ9", 2, { q9: 2 }),
    },
  },
];

export function buildScenarioSession(s: Scenario): SessionData {
  const now = new Date().toISOString();
  return {
    id: `scenario_${s.id}`,
    appVersion: APP_VERSION,
    intakeVersion: INTAKE_VERSION,
    status: "completed",
    answers: s.answers,
    instrumentResponses: s.instruments,
    stepCursor: 0,
    startedAt: now,
    updatedAt: now,
    completedAt: now,
    crisisAcknowledged: true,
  };
}
