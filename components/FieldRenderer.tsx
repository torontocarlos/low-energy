"use client";

import { AnswerValue, FieldOption, IntakeField, YESNOUNSURE_OPTS, YESNO_OPTS } from "@/lib/intake/types";

function optionsFor(field: IntakeField): FieldOption[] {
  if (field.type === "yesno") return YESNO_OPTS;
  if (field.type === "yesnounsure") return YESNOUNSURE_OPTS;
  return field.options ?? [];
}

function ChoiceCard({
  selected,
  label,
  onClick,
  multi,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
        selected
          ? "border-calm-400 bg-calm-50 text-ink"
          : "border-line bg-white text-muted hover:border-calm-200 hover:bg-calm-50/40"
      }`}
    >
      <span
        className={`mt-0.5 flex h-4 w-4 flex-none items-center justify-center border ${
          multi ? "rounded" : "rounded-full"
        } ${selected ? "border-calm-600 bg-calm-600" : "border-faint bg-white"}`}
      >
        {selected && (
          <span className={multi ? "text-[10px] leading-none text-white" : "h-1.5 w-1.5 rounded-full bg-white"}>
            {multi ? "✓" : ""}
          </span>
        )}
      </span>
      <span className="leading-snug">{label}</span>
    </button>
  );
}

export function FieldRenderer({
  field,
  value,
  freeTextValue,
  onChange,
  onFreeTextChange,
}: {
  field: IntakeField;
  value: AnswerValue;
  freeTextValue?: string;
  onChange: (v: AnswerValue) => void;
  onFreeTextChange?: (v: string) => void;
}) {
  const opts = optionsFor(field);
  const isSingle = field.type === "single" || field.type === "yesno" || field.type === "yesnounsure";
  const selected = Array.isArray(value) ? value : [];

  return (
    <div>
      <label className="block text-base font-medium text-ink">
        {field.label}
        {field.required && <span className="ml-1 text-faint">*</span>}
      </label>
      {field.help && <p className="mt-1 text-sm text-muted">{field.help}</p>}

      <div className="mt-3">
        {field.type === "text" && (
          <input
            type="text"
            value={(value as string) ?? ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-calm-400"
          />
        )}

        {field.type === "textarea" && (
          <textarea
            value={(value as string) ?? ""}
            placeholder={field.placeholder}
            rows={3}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-calm-400"
          />
        )}

        {field.type === "number" && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={value === undefined || value === null ? "" : (value as number)}
              min={field.min}
              max={field.max}
              placeholder={field.placeholder}
              onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
              className="w-32 rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-calm-400"
            />
            {field.unit && <span className="text-sm text-muted">{field.unit}</span>}
          </div>
        )}

        {field.type === "time" && (
          <input
            type="time"
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-40 rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-calm-400"
          />
        )}

        {isSingle && (
          <div className="grid gap-2 sm:grid-cols-1">
            {opts.map((o) => (
              <ChoiceCard
                key={o.value}
                label={o.label}
                selected={value === o.value}
                onClick={() => onChange(o.value)}
              />
            ))}
          </div>
        )}

        {field.type === "multi" && (
          <div className="grid gap-2">
            {opts.map((o) => {
              const isSel = selected.includes(o.value);
              return (
                <ChoiceCard
                  key={o.value}
                  label={o.label}
                  multi
                  selected={isSel}
                  onClick={() => {
                    // "None of these" is mutually exclusive with other choices.
                    if (o.value === "none") {
                      onChange(isSel ? [] : ["none"]);
                      return;
                    }
                    const without = selected.filter((v) => v !== "none");
                    onChange(isSel ? without.filter((v) => v !== o.value) : [...without, o.value]);
                  }}
                />
              );
            })}
          </div>
        )}

        {field.withFreeText && (
          <input
            type="text"
            value={freeTextValue ?? ""}
            placeholder={field.withFreeText.label}
            onChange={(e) => onFreeTextChange?.(e.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-calm-400"
          />
        )}
      </div>
    </div>
  );
}
