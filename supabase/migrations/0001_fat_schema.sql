-- AHC Worry Pathway: Fatigue — data model (brief §9).
-- Prefix: fat_  (non-colliding in the ajax-harwood-clinic Supabase project).
--
-- NOTE (v0): the running app persists locally (localStorage) and does NOT use
-- this schema yet. This migration is provided so the eventual wiring matches
-- the brief. Do NOT apply to the production ajax-harwood-clinic project without
-- Carlos's sign-off and an RLS review (acceptance §14.9).

create extension if not exists "pgcrypto";

-- Sessions -----------------------------------------------------------------
create table if not exists fat_sessions (
  id                uuid primary key default gen_random_uuid(),
  magic_token_hash  text,
  email             text,
  app_version       text,
  intake_version    int,
  status            text not null default 'in_progress'
                      check (status in ('in_progress','completed','abandoned','crisis_interrupted')),
  is_ahc_patient    boolean default false,
  ahc_account_id    uuid,            -- nullable fk → dm_patient_accounts (see note)
  postal_fsa        text,
  consent_version   text,
  consent_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  completed_at      timestamptz
);

-- Intake payload (one row per session) -------------------------------------
create table if not exists fat_intake (
  session_id  uuid primary key references fat_sessions(id) on delete cascade,
  payload     jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Instrument results -------------------------------------------------------
create table if not exists fat_instrument_results (
  id                  uuid primary key default gen_random_uuid(),
  session_id          uuid not null references fat_sessions(id) on delete cascade,
  instrument_code     text not null,   -- 'PHQ9'|'GAD7'|'ISI'|'STOPBANG'|'AUDIT_C'|'DSQ_SF_PEM'|'MDQ'|'DAST10'
  instrument_version  text,
  raw_responses       jsonb not null default '{}'::jsonb,
  computed_score      jsonb not null default '{}'::jsonb,
  administered_at     timestamptz not null default now()
);
create index if not exists fat_instrument_results_session_idx
  on fat_instrument_results(session_id);

-- Flags --------------------------------------------------------------------
create table if not exists fat_flags (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid not null references fat_sessions(id) on delete cascade,
  flag_code       text not null,
  severity        text not null
                    check (severity in ('crisis','urgent','significant','caution','comorbidity','differential_pivot')),
  triggered_at    timestamptz not null default now(),
  acknowledged_at timestamptz
);
create index if not exists fat_flags_session_idx on fat_flags(session_id);

-- Outputs ------------------------------------------------------------------
create table if not exists fat_outputs (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid not null references fat_sessions(id) on delete cascade,
  output_type   text not null check (output_type in ('clinician_packet','patient_summary')),
  format        text,
  storage_url   text,
  generated_at  timestamptz not null default now()
);

-- Events (append-only) -----------------------------------------------------
create table if not exists fat_events (
  id          bigserial primary key,
  session_id  uuid references fat_sessions(id) on delete cascade,
  event_type  text not null,
  payload     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists fat_events_session_idx on fat_events(session_id);

-- Row-level security -------------------------------------------------------
-- Acceptance §14.9: NO anon/authenticated read access to fat_* tables.
-- Enable RLS and add NO permissive policies — access is via service-role
-- (server-side) only. Adjust when the resume/magic-link flow is implemented.
alter table fat_sessions            enable row level security;
alter table fat_intake              enable row level security;
alter table fat_instrument_results  enable row level security;
alter table fat_flags               enable row level security;
alter table fat_outputs             enable row level security;
alter table fat_events              enable row level security;

-- Retention (brief §9): purge 90 days after completion / last activity unless
-- the user opts into longer retention. Implement as a scheduled job, e.g.:
--   delete from fat_sessions
--   where coalesce(completed_at, updated_at) < now() - interval '90 days';
-- (cascades to child tables). Wire via pg_cron or an external scheduler.
