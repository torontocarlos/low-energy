# ahc-worry-fatigue — v0.1

A pre-visit information-gathering tool for adults whose presenting concern is fatigue.
It **does not diagnose**. It collects a structured, workup-grade history, administers the
validated screens that the standard primary-care fatigue workup uses, and produces two
outputs: a **clinician differential-support packet** and a **plain-language patient summary**.

Built from the clinical brief v0.1 (Dr. Carlos Yu, 2026-05-27).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run typecheck
```

- `/` — landing
- `/intake` — the questionnaire (save-and-continue is automatic, per-device)
- `/results` — both outputs, with a toggle and Print/PDF
- `/dev` — QA harness: one-click seed of the six test profiles from brief §14.11

## The "make it useful" idea (since no instrument diagnoses fatigue)

The value isn't any single score — it's the **synthesis**. `lib/differential.ts` is a
deterministic rule engine that reads the whole structured intake + every instrument score
and emits a **ranked list of considerations** (depression/anxiety, sleep, iatrogenic,
lifestyle, endocrine, anemia, post-viral/PEM, cardiopulmonary, malignancy, psychosocial),
each with the specific evidence lines that raised it, ranked by signal strength. It narrows
nothing — the clinician does — but it turns 25 minutes of patient time into a packet a
10-minute appointment can't otherwise assemble. PEM-positivity gates the patient advice so
we never tell a PEM patient to "build up activity."

This matches the brief §15 recommendation: rule-engine for v0 (deterministic, auditable),
with a Claude-API enhancement layer reserved for v2.

## v0 build decisions (my recommendations — open to change)

- **Stack:** Next.js (App Router) + TypeScript + Tailwind. Vercel-ready.
- **Persistence:** local-only (`localStorage`). **No PHI leaves the device.** The
  production `ajax-harwood-clinic` Supabase and `dm_patient_accounts` are **not touched**.
  The `fat_*` schema is shipped as `supabase/migrations/0001_fat_schema.sql` for later wiring.
- **Outputs:** rendered in-app; "Print / Save as PDF" uses the browser. Server-side PDF and
  email delivery are stubbed (the email CTA opens a prefilled `mailto:`).
- **Save-and-continue:** local resume. Magic-link/email resume is stubbed for v0.
- **Full 14-section intake is implemented, not trimmed** (per the brief's note on length).

## Answers to "Questions for the coder" (§15)

1. **DSQ-SF added** as a new instrument (`lib/instruments/dsqsf.ts`); MDQ also implemented.
2. **Regional crisis lookup by FSA** — stubbed (`lib/resources.ts`, `regionalResources`);
   national Canadian resources (9-8-8, ER) always shown. Needs the shared FSA dataset.
3. **`dm_patient_accounts` identity lookup** — not wired (no Supabase in v0). The AHC booking
   CTA is a placeholder.
4. **PDF generation** — browser print for v0; swap for the shared server-side approach later.
5. **Soft-form SI → crisis before PHQ-9:** implemented. `soft_si` in §5.6 triggers the
   `CrisisInterrupt` overlay immediately, independent of PHQ-9 (`lib/flow.ts:isCrisisActive`).
6. **Differential block:** deterministic rule engine, per your recommendation.

## Not in v0 (needs your input / infra)

- Supabase wiring, RLS enforcement, retention purge job (schema + notes are in the migration).
- Real booking / referral / identity-match against AHC accounts.
- Server-side PDF + email packet delivery.
- DSQ-SF licensing confirmation (§12) and the PEM threshold (currently: ≥1 of 5 PEM symptoms
  at frequency ≥ "about half the time" and severity ≥ moderate — tunable in `dsqsf.ts`).

## Layout

```
app/            landing, /intake stepper, /results, /dev harness
components/     field + instrument renderers, crisis interrupt, consent, outputs, CTA
lib/instruments/ the 8 screens (items + scoring + bands + attribution)
lib/intake/     14-section schema, validation, label helpers
lib/flow.ts     dynamic state machine (conditional DSQ-SF / MDQ / DAST-10, crisis routing)
lib/differential.ts  the ranked-considerations engine + lab panel
lib/flags.ts    red-flag logic (§6)
lib/results.ts  single entry point: session → scores + flags + differential
supabase/migrations/  fat_* schema for later
```

> Clinical content is authoritative; implementation details are recommendations subject to
> sign-off. Changes to instrument scoring, red-flag logic, or output content need Carlos's
> explicit approval.
