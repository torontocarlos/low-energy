"use client";

import { Instrument, ResponseMap } from "@/lib/instruments/types";

function OptionRow({
  options,
  value,
  onChange,
}: {
  options: { value: number; label: string }[];
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  return (
    <div className="grid gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
            value === o.value
              ? "border-calm-400 bg-calm-50 text-ink"
              : "border-line bg-white text-muted hover:border-calm-200 hover:bg-calm-50/40"
          }`}
        >
          <span
            className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border ${
              value === o.value ? "border-calm-600 bg-calm-600" : "border-faint"
            }`}
          >
            {value === o.value && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          </span>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function InstrumentForm({
  instrument,
  responses,
  onChange,
}: {
  instrument: Instrument;
  responses: ResponseMap;
  onChange: (itemId: string, value: number) => void;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{instrument.shortTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{instrument.intro}</p>

      <ol className="mt-6 space-y-7">
        {instrument.items.map((item, i) => {
          const choices = item.choices ?? instrument.choices ?? [];
          return (
            <li key={item.id} className="border-t border-line pt-5 first:border-0 first:pt-0">
              <p className="text-sm font-medium text-ink">
                <span className="mr-2 text-faint">{i + 1}.</span>
                {item.text}
              </p>
              <div className="mt-3">
                <OptionRow
                  options={choices}
                  value={responses[item.id]}
                  onChange={(v) => onChange(item.id, v)}
                />
              </div>
              {item.secondary && (
                <div className="mt-3 rounded-lg bg-calm-50/60 p-3">
                  <p className="mb-2 text-xs font-medium text-muted">{item.secondary.text}</p>
                  <OptionRow
                    options={item.secondary.choices}
                    value={responses[item.secondary.id]}
                    onChange={(v) => onChange(item.secondary!.id, v)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="mt-6 text-xs text-faint">{instrument.attribution}</p>
    </div>
  );
}
