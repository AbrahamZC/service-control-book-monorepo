-- Un solo bloque transaccional para Prisma y el ensayo en PGlite.
-- Se rechazan las conexiones que no hayan seleccionado la demostración.
do $demo$
begin
  if not coalesce(
    (current_schema() = 'scb' and current_setting('scb.demo', true) = 'local')
    or (current_schema() = 'scb_demo' and current_setting('scb.demo', true) = 'prisma'),
    false
  ) then
    raise exception 'Carga de demostración deshabilitada';
  end if;

insert into partners (name, contact) values
  ('Gapsi', 'gapsi@example.invalid'),
  ('Rekluti', 'rekluti@example.invalid'),
  ('Algorithm', 'algorithm@example.invalid'),
  ('Acorde', 'acorde@example.invalid')
on conflict (name) do nothing;

insert into profiles (code, name, hourly_rate_mxn) values
  ('PMS', 'Project Manager', 20),
  ('LDT', 'Líder Técnico', 25),
  ('DFE', 'Desarrollador Front End', 15),
  ('DBE', 'Desarrollador Back End', 15),
  ('DFS', 'Desarrollador Full Stack', 16),
  ('DAN', 'Desarrollador Android', 17),
  ('DIO', 'Desarrollador iOS', 18)
on conflict (code) do nothing;

-- Las identidades, contactos y asociaciones son ficticios.
insert into staff (first_names, last_names, email, employee_type, partner_id)
select d.first_name, 'Ejemplo', d.email, d.employee_type, p.id
from (values
  ('Ana', 'ana@example.invalid', 'INT', 'Gapsi'),
  ('Bruno', 'bruno@example.invalid', 'PRO', 'Rekluti'),
  ('Clara', 'clara@example.invalid', 'PRO', 'Algorithm'),
  ('Diego', 'diego@example.invalid', 'FRE', 'Acorde')
) as d(first_name, email, employee_type, partner)
join partners p on p.name = d.partner
on conflict do nothing;

insert into holidays (holiday_date, description) values
  ('2026-07-04', 'Día de la independencia'),
  ('2026-07-04', 'Día del niño')
on conflict (holiday_date, description) do nothing;

create temporary table demo_services on commit drop as
select n, 'SCBDEMO' || lpad(n::text, 2, '0') as ref,
       date '2026-07-01' + (n - 1) * 6 as start_date
from generate_series(1, 10) as sample(n);

insert into services (name, service_type, business_id, annex, folder_url, status_url, budget_mxn, planned_hours)
select 'Servicio de prueba ' || n, (array['PRY','STA','BOL','CAP'])[(n - 1) % 4 + 1],
       ref, 'ANX' || n, 'https://example.invalid/folder/' || n, 'https://example.invalid/status/' || n,
       1000 * n, 40 * n
from demo_services
on conflict (business_id) do nothing;

insert into service_participants (service_id, staff_id, role_code, assigned_on)
select s.id, st.id, person.role_code, d.start_date
from demo_services d
join services s on s.business_id = d.ref
cross join (values ('ana','AUT'),('bruno','PMI'),('clara','LIF'),('diego','LIT'),('ana','LIT')) as person(alias, role_code)
join staff st on st.email = person.alias || '@example.invalid'
where d.n > 1 and (person.alias <> 'ana' or person.role_code <> 'LIT' or d.n = 2)
on conflict do nothing;

insert into service_milestones (service_id, milestone, starts_on, ends_on)
select s.id, m.name, d.start_date + m.offset_days, d.start_date + m.offset_days + 2
from demo_services d
join services s on s.business_id = d.ref
cross join (values ('Definiciones',0), ('Desarrollos',3), ('SIT',6), ('UAT',9), ('GoLive',12)) as m(name, offset_days)
on conflict do nothing;

insert into team_assignments (service_id, staff_id, profile_code, hourly_rate_mxn)
select s.id, st.id, p.code, p.hourly_rate_mxn
from demo_services d
join services s on s.business_id = d.ref
cross join (values ('ana','DAN',1), ('ana','DFS',2), ('bruno','PMS',2), ('clara','DIO',3),
                   ('diego','LDT',4), ('clara','DFE',5), ('diego','DBE',6)) as member(alias, profile, first_service)
join staff st on st.email = member.alias || '@example.invalid'
join profiles p on p.code = member.profile
where d.n >= member.first_service
on conflict do nothing;

-- El primer servicio reproduce RN-12. Los restantes cubren ambas modalidades y los cinco códigos.
insert into occupations (assignment_id, work_date, mode, code)
select a.id, d.start_date + cell.offset_days, cell.mode, cell.code
from demo_services d
join services s on s.business_id = d.ref
join team_assignments a on a.service_id = s.id
cross join lateral (values
  (0, 'PLAN', '8'),
  (0, 'REAL', (5 + d.n % 4)::text),
  (1, 'PLAN', (array['VAC','INC','COM','AUS','FES'])[(d.n - 1) % 5 + 1]),
  (1, 'REAL', (array['VAC','INC','COM','AUS','FES'])[(d.n - 1) % 5 + 1])
) as cell(offset_days, mode, code)
on conflict do nothing;

insert into service_log (service_id, event_code, occurred_on, evidence_url_1, evidence_url_2)
select s.id, e.code, d.start_date + e.position - 1,
       'https://example.invalid/' || d.ref || '/' || e.code || '/correo',
       case when e.position < d.n or d.n = 10 then 'https://example.invalid/' || d.ref || '/' || e.code || '/video' end
from demo_services d
join services s on s.business_id = d.ref
join catalogs e on e.kind = 'event' and e.position <= case when d.n = 10 then 15 else d.n end
on conflict do nothing;
end
$demo$;
