-- Grupo sin credenciales. El login del backend se vincula por separado.
create role scb_api nologin;
revoke all on schema scb from public;
revoke all on all tables in schema scb from public;
do $access$
declare
  client text;
  relation text;
begin
  for client in select rolname from pg_roles where rolname in ('anon', 'authenticated', 'service_role')
  loop
    execute format('revoke all on schema scb from %I', client);
    execute format('revoke all on all tables in schema scb from %I', client);
  end loop;

  -- El historial queda reservado al propietario de las migraciones.
  alter table scb.schema_migrations enable row level security;
  foreach relation in array array[
    'catalogs', 'partners', 'profiles', 'staff', 'holidays', 'users', 'sessions',
    'services', 'service_participants', 'service_milestones', 'team_assignments',
    'occupations', 'service_log'
  ] loop
    execute format('alter table scb.%I enable row level security', relation);
    execute format('create policy backend on scb.%I to scb_api using (true) with check (true)', relation);
  end loop;
end
$access$;

grant usage on schema scb to scb_api;
grant select on scb.catalogs, scb.holidays, scb.profiles to scb_api;
grant select (id, name) on scb.partners to scb_api;
grant select (id, first_names, last_names, partner_id, employee_type, email, active) on scb.staff to scb_api;
grant select, insert on scb.users, scb.sessions to scb_api;
grant update (revoked_at), delete on scb.sessions to scb_api;

-- Baja lógica. La API no recibe DELETE sobre la cabecera ni UPDATE sobre la tarifa pactada.
grant select, insert, update on scb.services to scb_api;
grant select, insert, delete on scb.team_assignments to scb_api;
grant select, insert, update, delete on scb.service_participants, scb.service_milestones,
  scb.occupations, scb.service_log to scb_api;
