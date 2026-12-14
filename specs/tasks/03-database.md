# 3 · Base de datos

SCB-01, SCB-03 y SCB-04 · [CA-07, CA-17 y CA-22 a CA-29](../acceptance-criteria.md) · [Modelo](../data-model.md) · [Reglas](../business-rules.md).

- [x] DB-01 · Resolver [P-02 a P-08](../decisions.md) en lo que afecta al esquema. Definir sesiones, usuarios, responsables, perfiles, horas, tarifas y evidencias, con sus claves, nulabilidad, unicidad, índices y baja lógica.
- [x] DB-02 · Preparar [migraciones versionadas](../../apps/api/db/migrations/) para identidad, datos auxiliares, servicios, responsables, hitos, equipo, ocupaciones y bitácora. Restringir permisos y proteger datos personales.
- [x] DB-03 · Separar los [catálogos](../../apps/api/db/migrations/004_catalogs/migration.sql) de las [muestras](../../apps/api/db/seeds/demo.sql). Verificar tipos, horas, códigos y orden de los 15 eventos.
- [x] DB-04 · Preparar 4 partners, 7 perfiles, Staff y festivos de ejemplo. Cargar 10 servicios de demostración, hitos, responsables, bitácoras parciales y distintas ocupaciones Plan/Real en una base de prueba.
- [ ] DB-05 · Probar desde cero y volver a ejecutar sin duplicados. Validar integridad, datos inválidos y recuperación ante fallos. Aplicar las migraciones aprobadas al proyecto institucional identificado y verificar los resultados sin copiar datos de prueba a producción.
  - [x] Verificación local de la instalación, repetición, integridad, permisos y recuperación.
  - [ ] Instalación y verificación institucional aplazadas por el usuario según [D-12](../decisions.md).
- [x] DB-06 · [D-13](../decisions.md) y [CA-27 y CA-28](../acceptance-criteria.md). Incorporar Prisma Client, Prisma Migrate, carga de muestras, reconstrucción local y Studio. Ensayar en una base descartable y documentar la conexión a Supabase por separado.
- [x] DB-07 · SCB-01 y SCB-04, CA-29. Agregar a Staff al desarrollador y al revisor en la demo, conservar los cuatro colaboradores ficticios y verificar la carga local y remota por separado.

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

## Supabase · 14/12/2026

**DB-06 · Demostración confirmada por el usuario.** Tras configurar la CA de Supabase para resolver P1011 en Windows, el usuario confirmó que la base funciona en Supabase. El comando indicado, `npm --prefix apps/api run db:up`, aplica las migraciones y carga las muestras en `scb_demo`. El código de carga comprueba que existan los diez servicios de ejemplo y al menos 55 opciones de catálogo.

La repetición sin duplicados se comprobó localmente. La consulta independiente `npm --prefix apps/api run db:status` devolvió P1001 desde la terminal restringida. No se ha confirmado una segunda carga en Supabase, la lectura del historial remoto ni la inspección de las filas en Studio.

**DB-05 · Pendiente por [D-12](../decisions.md).** Cuando se retome la instalación de `scb`, aplicar las migraciones sin datos ficticios y comprobar el historial, las 13 tablas de aplicación, los permisos, las 55 opciones de catálogo y la ausencia de servicios de prueba. Ver [integraciones](../integrations.md). El desarrollo de la [autenticación](04-authentication.md) puede comenzar con la base de pruebas.

## DB-07 · Staff de prueba · 14/12/2026

- **Local.** Dos cargas de la [demostración](../../README.md#staff-de-prueba) con la lista privada conservaron seis personas activas, diez servicios, 54 asignaciones, 216 ocupaciones y cero usuarios. La suite de la API cubre el alta parcial con Prisma, la repetición con diferencias de mayúsculas y la conservación de nombres y bajas.
- **Supabase.** La terminal devolvió P1001. En el [editor de Staff](https://supabase.com/dashboard/project/ejpbgsxeyaffcdijrtkz/editor/17706?schema=scb_demo) se importaron solo dos filas en `scb_demo.staff`. Se verificaron los dos correos autorizados con `active = TRUE` y las cuatro personas ficticias activas. El resultado remoto se comprobó en el panel. La ejecución remota de `db:staff` sigue sin verificarse.
- **Alcance.** El acceso con Google y el selector de colaboradores se probarán en sus respectivas etapas. No se asignaron servicios ni permisos al revisor.
