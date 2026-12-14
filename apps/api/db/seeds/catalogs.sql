-- Solo valores de referencia de 02-tablas. El orden de bitácora sigue P-07.
insert into scb.catalogs (kind, code, label, position) values
  ('service', 'PRY', 'Proyectos', 1),
  ('service', 'STA', 'Staffing', 2),
  ('service', 'BOL', 'Bolsa de horas', 3),
  ('service', 'CAP', 'Capacitación interna', 4),
  ('participation', 'AUT', 'Autorizador', 1),
  ('participation', 'PMI', 'Project Manager', 2),
  ('participation', 'LIF', 'Líder Funcional', 3),
  ('participation', 'LIT', 'Líder Técnico', 4),
  ('event', 'AUT', 'Correo y video de Autorización comercial', 1),
  ('event', 'KIF', 'Correo y video de Kickoff', 2),
  ('event', 'PLT', 'Correo y video de la Presentación del Plan de trabajo', 3),
  ('event', 'CDT', 'Correo y video Certificación Diseño Técnico con Sistemas', 4),
  ('event', 'DTO', 'Correo y video Certificación DT con OSI', 5),
  ('event', 'DTA', 'Correo y video Certificación DT con Arquitectura', 6),
  ('event', 'DTC', 'Correo y video Certificación DT con Calidad', 7),
  ('event', 'DEV', 'Correo y video Presentación y Entrega DEV', 8),
  ('event', 'SOL', 'Correo y video Explicación y solicitud de DEPENDENCIAS', 9),
  ('event', 'QAS', 'Correo y video Presentación y Entrega QA', 10),
  ('event', 'PLC', 'Correo y video Explicación Plan CutOver', 11),
  ('event', 'PRO', 'Correo y video Presentación y Entrega PROD', 12),
  ('event', 'TS1', 'Correo y video Transfer Skill 1', 13),
  ('event', 'TS2', 'Correo y video Transfer Skill 2', 14),
  ('event', 'TS3', 'Correo y video Transfer Skill 3', 15),
  ('occupation', 'INC', 'Incapacidad', 25),
  ('occupation', 'COM', 'Compensación por sobre esfuerzo o buen desempeño', 26),
  ('occupation', 'VAC', 'Vacación', 27),
  ('occupation', 'AUS', 'Ausencia no determinada', 28),
  ('occupation', 'FES', 'Festivo', 29),
  ('employee', 'INT', 'Interno', 1),
  ('employee', 'PRO', 'Proveedor', 2),
  ('employee', 'FRE', 'Freelancer', 3)
on conflict (kind, code) do nothing;

insert into scb.catalogs (kind, code, label, position)
select 'occupation', h::text, h::text, h
from generate_series(1, 24) as hours(h)
on conflict (kind, code) do nothing;
