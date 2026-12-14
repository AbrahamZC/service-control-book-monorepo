-- Prisma selecciona el esquema mediante el parámetro schema de la conexión.
do $destino$
begin
  if current_schema() is null or current_schema() not in ('scb', 'scb_demo') then
    raise exception 'Se esperaba el esquema scb o scb_demo';
  end if;
  execute format('revoke all on schema %I from public', current_schema());
end
$destino$;

-- SCB-01 y SCB-04. Los códigos solo tienen significado dentro de su grupo.
create table catalogs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('service', 'participation', 'event', 'occupation', 'employee')),
  code text not null check (btrim(code) <> ''),
  label text not null check (btrim(label) <> ''),
  position smallint not null check (position > 0),
  unique (kind, code),
  unique (kind, position),
  check (kind <> 'occupation' or code ~ '^([1-9]|1[0-9]|2[0-4]|INC|COM|VAC|AUS|FES)$')
);

create table partners (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  contact text
);

create table profiles (
  code text primary key check (btrim(code) <> ''),
  name text not null check (btrim(name) <> ''),
  hourly_rate_mxn numeric(15,2) not null check (hourly_rate_mxn >= 0 and hourly_rate_mxn <> 'NaN')
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  first_names text not null check (btrim(first_names) <> ''),
  last_names text not null check (btrim(last_names) <> ''),
  partner_id uuid references partners,
  employee_kind text generated always as ('employee'::text) stored,
  employee_type text,
  gender text,
  email text check (email = btrim(email) and email <> ''),
  phone text,
  birth_date date,
  active boolean not null default true,
  foreign key (employee_kind, employee_type) references catalogs(kind, code)
);
create unique index staff_email_unique on staff (lower(email)) where email is not null;
create index staff_partner_idx on staff (partner_id);
create index staff_employee_type_idx on staff (employee_type);

create table holidays (
  id uuid primary key default gen_random_uuid(),
  holiday_date date not null,
  description text not null check (btrim(description) <> ''),
  unique (holiday_date, description)
);

-- Un registro de Staff puede existir antes de vincular su identidad de Google.
create table users (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null unique references staff,
  google_sub text not null unique check (btrim(google_sub) <> ''),
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash bytea primary key check (octet_length(token_hash) = 32),
  user_id uuid not null references users,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null check (expires_at > created_at),
  revoked_at timestamptz check (revoked_at >= created_at)
);
create index sessions_user_idx on sessions (user_id);
create index sessions_expiry_idx on sessions (expires_at);
