import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const directory = new URL('../../db/', import.meta.url)
const project = 'ejpbgsxeyaffcdijrtkz'

export function isScbTarget(raw: string) {
  if (raw !== raw.trim() || !URL.canParse(raw)) return false
  const url = new URL(raw)
  const direct = url.hostname === `db.${project}.supabase.co`
  const pooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname)
    && url.username.endsWith('.' + project)
  return /^postgres(ql)?:$/.test(url.protocol) && (direct || pooler)
    && !!url.username && (!url.port || url.port === '5432') && url.pathname === '/postgres'
    && !url.search && !url.hash
}

// El editor SQL y las pruebas reciben exactamente la misma transacción.
function versionedFile(path: string) {
  const sql = readFileSync(new URL(path, directory), 'utf8').replaceAll('\r\n', '\n').trim()
  const hash = createHash('sha256').update(sql).digest('hex')
  return `
do $migration$
begin
  if exists (select 1 from scb.schema_migrations where version = '${path}' and checksum <> '${hash}') then
    raise exception 'Ha cambiado una versión ya aplicada: ${path}';
  end if;
  if not exists (select 1 from scb.schema_migrations where version = '${path}') then
    ${sql}
    insert into scb.schema_migrations(version, checksum) values ('${path}', '${hash}');
  end if;
end
$migration$;`
}

export function installationSQL() {
  const names = readdirSync(new URL('migrations/', directory)).filter(name => name.endsWith('.sql')).sort()
  if (!names.length || names.some(name => !/^\d{3}_[a-z_]+\.sql$/.test(name))
    || new Set(names.map(name => name.slice(0, 3))).size !== names.length) {
    throw new Error('Revisar nombres y versiones de las migraciones.')
  }

  return `-- Service Control Book · Solo estructura y catálogos. Sin datos de demostración.
begin;
set local search_path = pg_catalog, pg_temp;
set local lock_timeout = '10s';
select pg_advisory_xact_lock(hashtext('scb.install'));

do $bootstrap$
begin
  if to_regnamespace('scb') is null then
    create schema scb;
    revoke all on schema scb from public;
    create table scb.schema_migrations (
      version text primary key,
      checksum text not null,
      applied_at timestamptz not null default now()
    );
  elsif to_regclass('scb.schema_migrations') is null then
    raise exception 'Ya existe un esquema scb ajeno al historial. Revisar antes de continuar.';
  end if;
end
$bootstrap$;

${names.map(name => versionedFile('migrations/' + name)).join('\n')}
${versionedFile('seeds/catalogs.sql')}

commit;
`
}

export const outputFile = fileURLToPath(new URL('../scb-install.sql', import.meta.url))
