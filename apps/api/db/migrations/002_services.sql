-- SCB-03. El alta mínima requiere nombre y tipo. Los detalles se completan después.
create table scb.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]'),
  service_kind text generated always as ('service'::text) stored,
  service_type text not null,
  annex varchar(100) check (annex ~ '^[[:alnum:]]+$'),
  business_id varchar(100) unique check (business_id ~ '^[[:alnum:]]+$'),
  folder_url varchar(200),
  status_url varchar(100),
  budget_mxn numeric(15,2) check (budget_mxn >= 0 and budget_mxn <> 'NaN'),
  planned_hours smallint check (planned_hours between 0 and 9999),
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (service_kind, service_type) references scb.catalogs(kind, code)
);
create index services_active_idx on scb.services (created_at desc, id) where deleted_at is null;
create index services_type_idx on scb.services (service_type);

create table scb.service_participants (
  service_id uuid not null references scb.services,
  staff_id uuid not null references scb.staff,
  role_kind text generated always as ('participation'::text) stored,
  role_code text not null,
  assigned_on date not null,
  primary key (service_id, staff_id, role_code),
  foreign key (role_kind, role_code) references scb.catalogs(kind, code)
);
create index participants_staff_idx on scb.service_participants (staff_id);
create index participants_role_idx on scb.service_participants (role_code);

create table scb.service_milestones (
  service_id uuid not null references scb.services,
  milestone text not null check (milestone in ('Definiciones', 'Desarrollos', 'SIT', 'UAT', 'GoLive')),
  starts_on date,
  ends_on date,
  primary key (service_id, milestone),
  check (ends_on >= starts_on)
);

create table scb.team_assignments (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references scb.services,
  staff_id uuid not null references scb.staff,
  profile_code text not null references scb.profiles(code),
  hourly_rate_mxn numeric(15,2) not null check (hourly_rate_mxn >= 0 and hourly_rate_mxn <> 'NaN'),
  unique (service_id, staff_id, profile_code)
);
create index assignments_staff_idx on scb.team_assignments (staff_id);
create index assignments_profile_idx on scb.team_assignments (profile_code);

create table scb.occupations (
  assignment_id uuid not null references scb.team_assignments,
  work_date date not null,
  mode text not null check (mode in ('PLAN', 'REAL')),
  occupation_kind text generated always as ('occupation'::text) stored,
  code text not null,
  primary key (assignment_id, work_date, mode),
  foreign key (occupation_kind, code) references scb.catalogs(kind, code)
);
create index occupations_code_idx on scb.occupations (code);

create table scb.service_log (
  service_id uuid not null references scb.services,
  event_kind text generated always as ('event'::text) stored,
  event_code text not null,
  occurred_on date,
  evidence_url_1 text,
  evidence_url_2 text,
  primary key (service_id, event_code),
  foreign key (event_kind, event_code) references scb.catalogs(kind, code)
);
create index service_log_event_idx on scb.service_log (event_code);
