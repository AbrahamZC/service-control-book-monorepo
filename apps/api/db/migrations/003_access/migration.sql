-- Ni el rol de ejecución ni los clientes públicos administran las migraciones.
do $access$
declare
  space text := current_schema();
  client text;
  relation text;
begin
  if space is null or space not in ('scb', 'scb_demo') then
    raise exception 'Esquema de SCB inválido';
  end if;
  execute format('revoke all on all tables in schema %I from public', space);
  for client in select rolname from pg_roles where rolname in ('anon', 'authenticated', 'service_role')
  loop
    execute format('revoke all on schema %I from %I', space, client);
    execute format('revoke all on all tables in schema %I from %I', space, client);
  end loop;
  -- El historial de Prisma y el del ensayo local son privados.
  foreach relation in array array['_prisma_migrations','schema_migrations'] loop
    if to_regclass(format('%I.%I', space, relation)) is not null then
      execute format('alter table %I.%I enable row level security', space, relation);
    end if;
  end loop;

  -- La demostración pertenece al operador de pruebas y no crea roles globales.
  if space = 'scb' then
    create role scb_api nologin;
  end if;
  foreach relation in array array[
    'catalogs', 'partners', 'profiles', 'staff', 'holidays', 'users', 'sessions',
    'services', 'service_participants', 'service_milestones', 'team_assignments',
    'occupations', 'service_log'
  ] loop
    execute format('alter table %I.%I enable row level security', space, relation);
    if space = 'scb' then
      execute format('create policy backend on scb.%I to scb_api using (true) with check (true)', relation);
    end if;
  end loop;

  if space = 'scb' then
    grant usage on schema scb to scb_api;
    grant select on scb.catalogs, scb.holidays, scb.profiles to scb_api;
    grant select (id, name) on scb.partners to scb_api;
    grant select (id, first_names, last_names, partner_id, employee_type, email, active) on scb.staff to scb_api;
    grant select, insert on scb.users, scb.sessions to scb_api;
    grant update (revoked_at), delete on scb.sessions to scb_api;
    grant select, insert, update on scb.services to scb_api;
    grant select, insert, delete on scb.team_assignments to scb_api;
    grant select, insert, update, delete on scb.service_participants, scb.service_milestones,
      scb.occupations, scb.service_log to scb_api;
  end if;
end
$access$;
