import { ReactNode } from "react";

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "subtle";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-calm-600 text-white hover:bg-calm-700",
    ghost: "border border-line text-ink hover:bg-calm-50",
    subtle: "text-muted hover:text-ink hover:bg-calm-50",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8 ${className}`}>
      {children}
    </div>
  );
}

export function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  const left = total - current;
  return (
    <div className="no-print">
      <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
        <span>
          Step {current} of {total}
        </span>
        <span>{left === 0 ? "Last step" : `${left} ${left === 1 ? "section" : "sections"} to go`}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-calm-100">
        <div
          className="h-full rounded-full bg-calm-400 transition-all"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
      </div>
    </div>
  );
}

export function Pill({
  children,
  tone = "calm",
}: {
  children: ReactNode;
  tone?: "calm" | "warn" | "urgent" | "neutral";
}) {
  const tones = {
    calm: "bg-calm-100 text-calm-700",
    warn: "bg-warn-50 text-warn-700 border border-warn-200",
    urgent: "bg-urgent-50 text-urgent-700 border border-urgent-200",
    neutral: "bg-calm-50 text-muted",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
