import Link from "next/link";

// Canonical AHC clinic identifier — a thin top bar with an emerald dot and the
// clinic name in AHC teal, linking home. Present on every patient-facing page
// (mounted in the root layout). Matches the reference implementation in
// `w-memory` / `docs/CLINIC_BRANDING.md`. The clinic-name string is identical
// across all AHC apps; do not vary it.
export function ClinicHeader() {
  return (
    <header className="no-print border-b border-line bg-paper">
      <div className="mx-auto flex max-w-readable items-center px-4">
        <Link
          href="/"
          aria-label="Ajax Harwood Clinic — home"
          className="group inline-flex items-center gap-2 py-3"
        >
          <span
            className="h-2.5 w-2.5 flex-none rounded-full bg-emerald-500"
            aria-hidden
          />
          <span className="text-[13px] font-semibold uppercase tracking-[0.13em] text-calm-700 group-hover:text-calm-600">
            Ajax Harwood Clinic
          </span>
        </Link>
      </div>
    </header>
  );
}
