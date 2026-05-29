"use client";

import { FieldRenderer } from "./FieldRenderer";
import { IntakeSection, Answers, AnswerValue } from "@/lib/intake/types";
import { visibleFields } from "@/lib/intake/validation";

export function SectionForm({
  section,
  answers,
  onChange,
}: {
  section: IntakeSection;
  answers: Answers;
  onChange: (id: string, value: AnswerValue) => void;
}) {
  const fields = visibleFields(section, answers);
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
      {section.blurb && <p className="mt-2 text-sm leading-relaxed text-muted">{section.blurb}</p>}
      <div className="mt-6 space-y-7">
        {fields.map((field) => (
          <FieldRenderer
            key={field.id}
            field={field}
            value={answers[field.id]}
            freeTextValue={field.withFreeText ? (answers[field.withFreeText.id] as string) : undefined}
            onChange={(v) => onChange(field.id, v)}
            onFreeTextChange={
              field.withFreeText ? (v) => onChange(field.withFreeText!.id, v) : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
