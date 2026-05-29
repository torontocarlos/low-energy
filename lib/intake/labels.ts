import { INTAKE_SECTIONS } from "./schema";
import { Answers, AnswerValue, IntakeField } from "./types";

const FIELD_INDEX: Record<string, IntakeField> = {};
for (const section of INTAKE_SECTIONS) {
  for (const f of section.fields) FIELD_INDEX[f.id] = f;
}

const OPTS = { yes: "Yes", no: "No", unsure: "Not sure" } as const;

export function getField(id: string): IntakeField | undefined {
  return FIELD_INDEX[id];
}

/** Human label for a single stored value (single-select / yesno / text). */
export function labelForValue(fieldId: string, value: AnswerValue): string {
  if (value === undefined || value === "") return "—";
  const field = FIELD_INDEX[fieldId];
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return labelsForMulti(fieldId, value).join(", ") || "—";
  // yesno/yesnounsure shortcuts
  if (field?.type === "yesno" || field?.type === "yesnounsure") {
    return (OPTS as Record<string, string>)[value] ?? value;
  }
  const opt = field?.options?.find((o) => o.value === value);
  return opt?.label ?? value;
}

/** Human labels for a multi-select, dropping the "none" sentinel. */
export function labelsForMulti(fieldId: string, values: AnswerValue): string[] {
  const arr = Array.isArray(values) ? values : [];
  const field = FIELD_INDEX[fieldId];
  return arr
    .filter((v) => v !== "none")
    .map((v) => field?.options?.find((o) => o.value === v)?.label ?? v);
}

export function freeText(answers: Answers, id: string): string | undefined {
  const v = answers[id];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export function isMultiEmpty(values: AnswerValue): boolean {
  const arr = Array.isArray(values) ? values : [];
  return arr.filter((v) => v !== "none").length === 0;
}
