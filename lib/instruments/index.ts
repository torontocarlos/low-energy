import { Instrument, InstrumentCode } from "./types";
import { PHQ9 } from "./phq9";
import { GAD7 } from "./gad7";
import { ISI } from "./isi";
import { STOPBANG } from "./stopbang";
import { AUDIT_C } from "./auditc";
import { DSQ_SF_PEM } from "./dsqsf";
import { MDQ } from "./mdq";
import { DAST10 } from "./dast10";

export * from "./types";
export { PHQ9, GAD7, ISI, STOPBANG, AUDIT_C, DSQ_SF_PEM, MDQ, DAST10 };

export const INSTRUMENTS: Record<InstrumentCode, Instrument> = {
  PHQ9,
  GAD7,
  ISI,
  STOPBANG,
  AUDIT_C,
  DSQ_SF_PEM,
  MDQ,
  DAST10,
};

export function getInstrument(code: InstrumentCode): Instrument {
  return INSTRUMENTS[code];
}

/** Codes administered to every user, in flow order. */
export const CORE_INSTRUMENTS: InstrumentCode[] = [
  "DSQ_SF_PEM", // conditional in flow, but core battery
  "ISI",
  "STOPBANG",
  "PHQ9",
  "GAD7",
  "AUDIT_C",
];
