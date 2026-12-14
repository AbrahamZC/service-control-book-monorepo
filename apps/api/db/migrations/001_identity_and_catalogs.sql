-- SCB-01 y SCB-04. Los códigos solo tienen significado dentro de su grupo.
create table scb.catalogs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('service', 'participation', 'event', 'occupation', 'employee')),
  code text not null check (btrim(code) <> ''),
  label text not null check (btrim(label) <> ''),
  position smallint not null check (position > 0),
  unique (kind, code),
  unique (kind, position),
  check (kind <> 'occupation' or code ~ '^([1-9]|1[0-9]|2[0-4]|INC|COM|VAC|AUS|FES)$')
);

create table scb.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  contact text
);

create table scb.profiles (
  code text primary key check (btrim(code) <> ''),
  name text not null check (btrim(name) <> ''),
  hourly_rate_mxn numeric(15,2) not null check (hourly_rate_mxn >= 0 and hourly_rate_mxn <> 'NaN')
);

create table scb.staff (
  id uuid primary key default gen_random_uuid(),
  first_names text not null check (btrim(first_names) <> ''),
  last_names text not null check (btrim(last_names) <> ''),
  partner_id uuid references scb.partners,
  employee_kind text generated always as ('employee'::text) stored,
  employee_type text,
  gender text,
  email text check (email = btrim(email) and email <> ''),
  phone text,
  birth_date date,
  active boolean not null default true,
  foreign key (employee_kind, employee_type) references scb.catalogs(kind, code)
);
create unique index staff_email_unique on scb.staff (lower(email)) where email is not null;
create index staff_partner_idx on scb.staff (partner_id);
create index staff_employee_type_idx on scb.staff (employee_type);

create table scb.holidays (
  id uuid primary key default gen_random_uuid(),
  holiday_date date not null,
  description text not null check (btrim(description) <> ''),
  unique (holiday_date, description)
);

-- Un registro de Staff puede existir antes de vincular su identidad de Google.
create table scb.users (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null unique references scb.staff,
  google_sub text not null unique check (btrim(google_sub) <> ''),
  created_at timestamptz not null default now()
);

create table scb.sessions (
  token_hash bytea primary key check (octet_length(token_hash) = 32),
  user_id uuid not null references scb.users,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null check (expires_at > created_at),
  revoked_at timestamptz check (revoked_at >= created_at)
);
create index sessions_user_idx on scb.sessions (user_id);
create index sessions_expiry_idx on scb.sessions (expires_at);
