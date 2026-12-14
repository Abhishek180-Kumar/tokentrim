create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text references reports(id),
  kind text not null check (kind in ('report','call','alert')),
  email text not null,
  company text, role text, spend_band text,
  created_at timestamptz not null default now()
);
-- Server uses the service key; keep RLS on and add no public policies.
alter table reports enable row level security;
alter table leads enable row level security;
