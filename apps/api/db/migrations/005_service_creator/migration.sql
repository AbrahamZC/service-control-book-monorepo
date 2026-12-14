-- D-18. Las altas previas no se atribuyen a ninguna persona.
alter table services add column created_by uuid references staff(id);
create index services_creator_idx on services (created_by) where deleted_at is null;
