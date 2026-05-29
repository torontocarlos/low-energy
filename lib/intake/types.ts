// Data-driven intake model. The flow engine and a single generic field
// renderer consume these; adding/reordering questions is a data edit.

export type AnswerValue = string | string[] | number | undefined;
export type Answers = Record<string, AnswerValue>;

export type FieldType =
  | "text"
  | "textarea"
  | "single" // radio — one choice
  | "multi" // checkboxes — many choices
  | "number"
  | "time"
  | "yesno" // single with Yes / No
  | "yesnounsure"; // single with Yes / No / Not sure

export interface FieldOption {
  value: string;
  label: string;
}

export interface IntakeField {
  id: string;
  type: FieldType;
  label: string;
  /** Smaller helper text under the label. */
  help?: string;
  options?: FieldOption[];
  placeholder?: string;
  unit?: string;
  min?: number;
  max?: number;
  required?: boolean;
  /** Show this field only when the predicate holds. */
  condition?: (a: Answers) => boolean;
  /** Free-text companion for a multi-select ("other / details"). */
  withFreeText?: { id: string; label: string };
}

export interface IntakeSection {
  id: string;
  title: string;
  /** Calm one-line framing shown at the top of the section. */
  blurb?: string;
  fields: IntakeField[];
  /** Whole-section gate (e.g. reproductive context only if applicable). */
  condition?: (a: Answers) => boolean;
}

export const YESNO_OPTS: FieldOption[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export const YESNOUNSURE_OPTS: FieldOption[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];
