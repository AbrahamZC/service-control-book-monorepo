# 3 · Base de datos

SCB-01, SCB-03 y SCB-04 · [CA-07, CA-17 y CA-22 a CA-26](../acceptance-criteria.md) · [Modelo](../data-model.md) · [Reglas](../business-rules.md).

- [x] DB-01 · Resolver [P-02 a P-08](../decisions.md) en lo que afecta al esquema. Definir sesiones, usuarios, responsables, perfiles, horas, tarifas y evidencias, con sus claves, nulabilidad, unicidad, índices y baja lógica.
- [x] DB-02 · Preparar [migraciones versionadas](../../apps/api/db/migrations/) para identidad, datos auxiliares, servicios, responsables, hitos, equipo, ocupaciones y bitácora. Restringir permisos y proteger datos personales.
- [x] DB-03 · Separar los [catálogos](../../apps/api/db/migrations/004_catalogs/migration.sql) de las [muestras](../../apps/api/db/seeds/demo.sql). Verificar tipos, horas, códigos y orden de los 15 eventos.
- [x] DB-04 · Preparar 4 partners, 7 perfiles, Staff y festivos de ejemplo. Cargar 10 servicios de demostración, hitos, responsables, bitácoras parciales y distintas ocupaciones Plan/Real en una base de prueba.
- [ ] DB-05 · Probar desde cero y volver a ejecutar sin duplicados. Validar integridad, datos inválidos y recuperación ante fallos. Aplicar las migraciones aprobadas al proyecto institucional identificado y verificar los resultados sin copiar datos de prueba a producción.
  - [x] Verificación local de la instalación, repetición, integridad, permisos y recuperación.
  - [ ] Instalación y verificación institucional aplazadas por el usuario según [D-12](../decisions.md).
- [x] DB-06 · [D-13](../decisions.md) y [CA-27 y CA-28](../acceptance-criteria.md). Incorporar Prisma Client, Prisma Migrate, carga de muestras, reconstrucción local y Studio. Ensayar en una base descartable y documentar la conexión a Supabase por separado.

## Evidencia local · 14/12/2026

Comandos desde [apps/api](../../apps/api/) con Node.js 22.18.0 y PostgreSQL 18.3 en PGlite 0.5.8. Los [ensayos de base de datos](../../apps/api/test/database.test.js) usan memoria. La [demostración](../../apps/api/db/demo.js) guarda su base local en `.local/scb-demo` dentro de esa carpeta.

| Comprobación | Resultado |
| --- | --- |
| `npm ci --include=dev --offline` y `npm test` | Instalación limpia con caché local. Compilación correcta y 14 de 14 pruebas aprobadas, 10 de base de datos y 4 de salud. |
| `npm run db:sql` · CA-17 y CA-24 | El SQL exportado coincidió en ambas compilaciones. Tras aplicarlo dos veces en una base vacía quedaron 13 tablas de aplicación, el historial con 4 versiones y 55 opciones. Cero servicios y cuentas. Un error simulado en la segunda migración revirtió el esquema completo. Se pudo reintentar y se rechazó una versión con huella alterada. |
| CA-22 y CA-26 | Se denegó la lectura a roles locales equivalentes a `anon`, `authenticated` y `service_role`. Se verificaron las políticas de fila y los permisos de `scb_api` sin login. Fallaron las identidades sin Staff, los vínculos duplicados y las sesiones con huella o vigencia inválidas. |
| `npm run db:demo` · CA-17 y CA-26 | Dos ejecuciones mantuvieron 4 partners, 7 perfiles, 4 personas ficticias, ambos festivos del 04/07/2026 y 10 servicios. Las pruebas confirmaron 37 participaciones, 50 hitos, 54 asignaciones, 216 ocupaciones y 60 entradas de bitácora. Se verificaron los 15 eventos con DEV antes de SOL. |
| CA-07 y CA-23 | Se admitieron Plan y Real en el mismo día, 1, 24 y VAC. Se rechazaron 0, 25, decimales, celdas repetidas, fechas invertidas y códigos de otros grupos. |
| CA-25 | Se admitió el alta mínima y se conservó el ID tras la baja. En SCBDEMO01, cambiar la tarifa del perfil de 17 a 20 MXN/h mantuvo Plan en 136 MXN, Real en 102 MXN y presupuesto en 1 000 MXN. El cálculo de referencia se comprobó en SQL. La API lo implementará en la etapa 6. |

## DB-06 · Prisma 7.10.0 · 14/12/2026

- Se instalaron las dependencias en `apps/api` con npm y caché local. Se verificó la versión del motor de Prisma para Windows. La instalación limpia en una copia desechable con `npm ci --include=dev --offline` utilizó el mismo motor local.
- `npm run db:validate`, generación del cliente y compilación correctas. `npm test` pasó 16 de 16 pruebas, incluidas las dos de [Prisma](../../apps/api/test/prisma.test.js), también en la instalación limpia.
- Se aplicaron los cuatro archivos de migración sobre PGlite y se cargó dos veces el esquema de ensayo con Prisma Client. Se comprobaron 55 opciones, 10 servicios, 54 asignaciones y 216 ocupaciones, la integridad de `scb`, los costos y el alta mínima.
- Se comprobó la reconstrucción de una copia local descartable y el inicio del servidor de Studio. Se rechazaron el destino equivocado, la ausencia de URI, los intentos de cargar en `scb` y el reinicio sin confirmación.

## Pendientes de red

**Seguimiento de DB-06 · P1011 en Windows.** Se configuró la CA de Supabase en el entorno local excluido de Git. Se verificaron el certificado, el parámetro `sslcert`, la validación estricta y la carga de la CA por el proceso Node. El intento de `SELECT 1` desde Prisma devolvió P1001 con DNS ENOTFOUND en la terminal restringida. Falta verificar la conexión desde el equipo con acceso a la red. Ver [integraciones](../integrations.md).

La prueba de `prisma migrate deploy` contra un puerto local quedó bloqueada por la restricción de red de la terminal (P1001). La comprobación del SQL y el cliente en memoria no acredita la ejecución por red. Quedan por confirmar las dos ejecuciones en Supabase de `npm run db:up`, el historial con `npm run db:status` y la inspección de registros en Studio. Se necesita `SCB_MIGRATION_URL` en el entorno privado.

La instalación institucional en `scb` continúa pendiente por D-12. Consultar [integraciones](../integrations.md). El login de Google y el CRUD siguen en sus etapas.
