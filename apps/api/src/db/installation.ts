import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const directory = new URL('../../db/', import.meta.url)

// El ensayo sin servidor mantiene la identidad de los archivos de la etapa 3.
// Las bases de Supabase usan exclusivamente el historial de Prisma Migrate.
const previous: Record<string, string> = {
  '001_identity_and_catalogs': 'e017a559f04f17066908439a4d89a215ae2e0693ef869815698c0e57a2e62add',
  '002_services': 'eaf3b04531c3b41702582c372cd6ecfa74b9c50890506098d69028a2bdacc566',
  '003_access': 'e5bf0612d6bc4e82c3cd3a9d004db26939b615f562e17033196b90b22bc6c772',
  '004_catalogs': 'dc9900c6a642e16f928df37632d2d3ed6e48fa31db8763d6893c905fda257dc7',
}

function versionedFile(name: string) {
  const path = name === '004_catalogs' ? 'seeds/catalogs.sql' : `migrations/${name}.sql`
  const sql = readFileSync(new URL(`migrations/${name}/migration.sql`, directory), 'utf8').replaceAll('\r\n', '\n').trim()
  const hash = createHash('sha256').update(sql).digest('hex')
  return `
do $migration$
begin
  if exists (select 1 from scb.schema_migrations where version = '${path}' and checksum not in ('${hash}', '${previous[name] ?? hash}')) then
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
  const names = readdirSync(new URL('migrations/', directory), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
  if (!names.length || names.some(name => !/^\d+_[a-z_]+$/.test(name))
    || new Set(names.map(name => name.split('_')[0])).size !== names.length) {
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

set local search_path = scb, pg_catalog, pg_temp;
${names.map(versionedFile).join('\n')}

commit;
`
}

export const outputFile = fileURLToPath(new URL('../scb-install.sql', import.meta.url))
