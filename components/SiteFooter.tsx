// Canonical AHC footer — present on every patient-facing page (mounted in the
// root layout). Carries the disclaimer, the canonical crisis line (§3 of the
// style guide), clinic identification, and a short build SHA for support.
// Server component: the SHA is read from Vercel's build env.
const buildSha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-line bg-paper">
      <div className="mx-auto max-w-readable px-4 py-8 text-xs leading-relaxed text-muted">
        <p>
          These tools do not provide a diagnosis and are not a substitute for
          medical advice.
        </p>
        <p className="mt-2">
          If you&apos;re in crisis, call or text{" "}
          <span className="font-semibold text-ink">9-8-8</span> any time, or call{" "}
          <span className="font-semibold text-ink">911</span> in an emergency.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 flex-none rounded-full bg-emerald-500"
              aria-hidden
            />
            <a
              href="https://ajaxharwoodclinic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-calm-700 hover:text-calm-600"
            >
              Ajax Harwood Clinic
            </a>
          </span>
          {buildSha && (
            <span className="text-faint">
              <span aria-hidden>· </span>build {buildSha}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
