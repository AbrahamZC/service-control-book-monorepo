-- Los eventos históricos mantienen su día sin asignar una hora ficticia.
alter table service_log
  add column occurred_at timestamptz(3),
  add constraint log_one_time check (occurred_at is null or occurred_on is null);
