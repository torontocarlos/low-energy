"use client";

import { APP_VERSION, INTAKE_VERSION, SessionData } from "./types";

// v0 persistence is local-only. No PHI leaves the device. The fat_* Supabase
// schema (supabase/migrations) is the eventual home; wiring is out of scope
// for v0 per the build decision.
const KEY = "ahc_fatigue_session_v1";

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `s_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function newSession(): SessionData {
  const now = new Date().toISOString();
  return {
    id: uid(),
    appVersion: APP_VERSION,
    intakeVersion: INTAKE_VERSION,
    status: "in_progress",
    answers: {},
    instrumentResponses: {},
    stepCursor: 0,
    startedAt: now,
    updatedAt: now,
  };
}

export function loadSession(): SessionData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export function saveSession(session: SessionData): void {
  if (typeof window === "undefined") return;
  const next = { ...session, updatedAt: new Date().toISOString() };
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export function loadOrCreate(): SessionData {
  return loadSession() ?? newSession();
}
