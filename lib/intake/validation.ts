import { Instrument } from "../instruments/types";
import { IntakeSection } from "./types";
import { Answers, IntakeField } from "./types";

/** Fields whose condition currently holds (or have none). */
export function visibleFields(section: IntakeSection, answers: Answers): IntakeField[] {
  return section.fields.filter((f) => !f.condition || f.condition(answers));
}

function hasValue(v: unknown): boolean {
  if (v === undefined || v === null || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/** A section is complete when every *visible, required* field has a value. */
export function sectionComplete(section: IntakeSection, answers: Answers): boolean {
  return visibleFields(section, answers)
    .filter((f) => f.required)
    .every((f) => hasValue(answers[f.id]));
}

/** All instrument items answered (DSQ-SF needs both axes). */
export function instrumentComplete(
  instrument: Instrument,
  responses: Record<string, number> | undefined,
): boolean {
  if (!responses) return false;
  return instrument.items.every((item) => {
    const primary = responses[item.id] !== undefined;
    const secondary = item.secondary ? responses[item.secondary.id] !== undefined : true;
    return primary && secondary;
  });
}
