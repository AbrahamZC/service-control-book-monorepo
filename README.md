# Service Control Book · GAPSI

Aplicación web para registrar servicios de GAPSI, asignar responsables y equipos, comparar planificación y ejecución, y conservar evidencias. El [aviso opcional de alta mediante n8n](n8n/README.md) se configura en Render y se dirige al creador del servicio.

El [plan de implementación](specs/implementation-plan.md) define el orden de las entregas. Consulta [tareas](specs/tasks.md) para ver la etapa activa, las comprobaciones y las decisiones pendientes. Inicio permite abrir Gestión de Servicios y comprobar la API y PostgreSQL.

## Ejecución de la web

Desde `apps/web`, con Node.js 22.18 o compatible, ejecutar `npm ci --include=dev` y `npm run dev`. Para comprobar la compilación de producción, ejecutar `npm run build` y después `npm run preview`.

Inicio y Servicios requieren una cuenta de Google Workspace de `grupoasesores.com.mx` registrada previamente en Staff activo. Se puede entrar sin tener servicios. En móvil se abre el menú con el botón de la cabecera.

### Probar Gestión de Servicios sobre la base existente

Las [etapas 5 a 7](specs/implementation-plan.md) usan `scb_demo` y las rutas privadas de la API. Antes de publicar la API de la etapa 8, aplicar la migración 006 en ese esquema. Ejecutar desde la raíz del repositorio con la configuración de migración existente.

```powershell
npm --prefix apps/api run db:migrate
npm --prefix apps/api run db:status
```

La [migración 006](apps/api/db/migrations/006_log_instant/migration.sql) agrega el instante de Bitácora con precisión de milisegundos. Los días históricos no cambian. La [migración 005](apps/api/db/migrations/005_service_creator/migration.sql) agrega el creador del servicio. Conserva los registros anteriores y deja su creador vacío. No se necesita ejecutar `db:up`, `db:seed` ni `db:reset` para actualizar la base. Publicar la API en Render con `SCB_SCHEMA=scb_demo` y la web en Vercel desde Git. Se mantienen las variables de la etapa 4.

1. Abrir [Gestión de Servicios](https://service-control-book-monorepo-izyx-ebon.vercel.app/services). Al ingresar, se filtra por la persona actual y por hoy ±3 meses. Pulsar **Limpiar filtros** para consultar los registros anteriores.
2. Abrir un registro del listado o usar su enlace directo. Solo pueden editar y dar de baja quienes lo crearon, sus responsables o su equipo.
3. Elegir **Nuevo servicio**, ingresar nombre y tipo y pulsar **Crear servicio**. Al recargar se deben conservar los datos. Para que otro colaborador pueda editarlo, asignarlo como responsable con fecha o incorporarlo al equipo con un perfil.
4. En **Equipo** probar 8 horas de Plan, 6 de Real y VAC con perfil Android a 17 MXN/h. Se esperan $136.00 y $102.00 MXN. La matriz permite recorrer los meses y los totales abarcan el servicio completo.
5. Para probar la baja, usar el servicio creado en el paso 3 y confirmar en el listado. El registro y su ID se conservan en la base.

### Buscar, registrar eventos e intercambiar servicios

- En **Gestión de Servicios**, escribir el ID de negocio completo y pulsar **Buscar**. **Volver a mis filtros** recupera la vista por persona y periodo.
- En **Bitácora**, usar **Registrar ahora** y corregir la hora local si corresponde. Guardar para confirmar. Una primera evidencia sin hora se fecha al guardar. El desfase GMT se calcula al visualizar el instante.
- En el **Detalle del servicio**, pulsar **Exportar** y elegir archivo SCB o Excel. En el listado, **Importar** abre un borrador para revisar. Con un ID vigente, se puede crear una copia sin ID o abrir la última versión guardada ignorando el archivo. El alta usa las tarifas vigentes.
- Consultar el [JSON y el mapa de celdas de Excel](specs/intercambio.md). Utilizar la plantilla de SCB y conservar sus filas y columnas. Estos archivos contienen datos de trabajo y deben permanecer fuera del repositorio.

### Probar el acceso

Para Vercel y Render usar la [configuración de Google](specs/integrations.md) y `SCB_SCHEMA=scb_demo` en la API de prueba. No se requieren nuevas migraciones para la etapa 4. Entrar en `/login` o abrir una ruta privada, comprobar el nombre en la cabecera, recargar y cerrar sesión.

En local, añadir `GOOGLE_CLIENT_ID` al `.env` de `apps/api` junto a la conexión de ejecución. Para desarrollo, usar `CORS_ORIGIN=http://localhost:5173` en `apps/api/.env.local` y `VITE_API_URL=http://localhost:10000` en `apps/web/.env.local`. Desde la raíz, ejecutar `npm --prefix apps/api run dev` y `npm --prefix apps/web run dev` en dos terminales. Abrir [localhost](http://localhost:5173/login). La web usa el ID público informado por la API si se omite `VITE_GOOGLE_CLIENT_ID`.

Para activar el [selector opcional de Google Drive](specs/integrations.md#google-picker-opcional--d-22) en los vínculos de Servicios, configurar las tres variables de Google de la web y volver a compilar. La captura manual sigue disponible.

En desarrollo, abrir **Sistema de diseño** al final del menú o ir a `/dev/design-system`. El [catálogo](specs/design-system.md) funciona sin credenciales ni backend. El botón «Ir a Inicio» permite volver a la aplicación. Para comprobar la conexión, la web debe tener `VITE_API_URL` y la API debe admitir su origen. Consultar [integraciones](specs/integrations.md).

Para ejecutar la suite completa desde la raíz, usar `npm --prefix apps/api test` y luego `npm --prefix apps/web test -- --workers=2`. Las [pruebas de Servicios](apps/web/tests/services.spec.ts) requieren la compilación de la API y se omiten si no existe. Usan el listener HTTP real con Prisma y PostgreSQL en memoria. Las pruebas de autenticación simulan Google. Playwright usa Chrome en Windows. En otros sistemas se puede instalar el navegador con `npx playwright install chromium`.

En Vercel seleccionar Vite y la raíz del repositorio (`./`). El archivo [vercel.json](vercel.json) configura la instalación, la compilación y la salida en `apps/web/dist`.

## Prisma y Supabase

Desde [apps/api](apps/api/) con Node.js 22.12 o posterior de la rama 22, instalar con `npm ci --include=dev` al clonar. Para una prueba con datos persistentes en el proyecto SCB, usar el esquema privado `scb_demo`.

1. En [Supabase SCB](https://supabase.com/dashboard/project/ejpbgsxeyaffcdijrtkz), abrir **Connect → Session pooler** y copiar la URI de PostgreSQL con puerto 5432.
2. En `apps/api/.env`, usar la plantilla [.env.example](apps/api/.env.example) si hace falta. Completar `SCB_MIGRATION_URL` con la URI sin parámetros y la contraseña codificada una sola vez. Un arroba de la contraseña se escribe `%40`. Si la conexión requiere la CA de Supabase, indicar la ruta absoluta del certificado en `NODE_EXTRA_CA_CERTS`. Conservar las credenciales fuera de Git y de la web.
3. Ejecutar `npm run db:up`. Genera Prisma Client, aplica las migraciones pendientes con `prisma migrate deploy` y ejecuta `prisma db seed` si la migración terminó correctamente. Se puede repetir. Las filas de ejemplo se insertan cuando faltan y se conservan los valores ya editados que coincidan con sus claves.
4. En **SQL Editor**, ejecutar `select business_id, name from scb_demo.services order by business_id`. En la primera carga se esperan diez servicios, de SCBDEMO01 a SCBDEMO10.

Desde la raíz del monorepo se puede ejecutar directamente `npm --prefix apps/api run db:up`. Si ya existe una demostración creada con SQL manual, revisar el historial antes de intentar adoptarla con Prisma. Consultar [integraciones](specs/integrations.md).

| Comando desde apps/api | Destino y resultado |
| --- | --- |
| `npm run db:migrate` | Supabase, esquema `scb_demo`. Aplica las migraciones y los 55 valores del catálogo. |
| `npm run db:seed` | Supabase, esquema `scb_demo`. Carga y comprueba las muestras después de migrar. |
| `npm run db:staff` | Agrega solo los colaboradores de prueba configurados en el equipo a `scb_demo.staff`. Conserva las demás tablas y los datos existentes. |
| `npm run db:status` | Supabase. Compara el historial de `scb_demo` con las migraciones del repositorio. |
| `npm run db:studio` | Abre Prisma Studio con la cuenta de migración. Seleccionar `scb_demo` antes de editar. |
| `npm run db:validate` y `npm run db:generate` | Validan el modelo y generan Prisma Client sin credenciales. |
| `npm test` o `npm run db:test` | Ejecutan la suite de la API o solo las pruebas de base de datos. Usan PostgreSQL en memoria. |
| `npm run db:demo` | Crea o abre el ensayo local persistente con PGlite y carga diez servicios. |
| `npm run db:studio -- --local` | Abre el servidor local de Studio para PGlite. Seguir la URL de la terminal y detener con Ctrl+C antes de volver a abrir la base. |
| `npm run db:reset -- --confirm-local` | Elimina y reconstruye exclusivamente la demostración local de PGlite. Se pierden sus cambios. |
| `npm run db:sql` | Exporta SQL para revisar el ensayo local. El historial de Supabase se mantiene con Prisma Migrate. |
| `npm run build` y `npm start` | Compilan e inician la API de salud, autenticación y Servicios con las variables del entorno. El arranque no aplica migraciones. |

### Staff de prueba

En el equipo de desarrollo, `apps/api/.local/staff-demo.json` puede contener una lista JSON de colaboradores autorizados con los campos `firstNames`, `lastNames` y `email`. El archivo está excluido de Git. Usar correos de `grupoasesores.com.mx` sin repetir. Una copia del repositorio sin este archivo conserva los cuatro colaboradores ficticios.

Para añadirlos a una demo ya instalada en Supabase, ejecutar `npm --prefix apps/api run db:staff` desde la raíz. Revisar `activosDePrueba` e `inactivos`. Los registros existentes conservan su nombre y estado. Las cargas completas con `db:up`, `db:seed` y la demostración local con `db:demo` también incluyen la lista cuando existe. El alta en Staff no genera usuarios, sesiones ni asignaciones.

La [etapa 3](specs/tasks/03-database.md) mantiene pendiente la instalación institucional en `scb`. Los permisos de Servicios de D-18 se aplican solo a `scb_demo`.

## Mapa del monorepo

| Carpeta | Contenido | Destino previsto |
| --- | --- | --- |
| [apps/web](apps/web/) | React, TypeScript, Tailwind CSS y sistema de diseño | Vercel |
| [apps/api](apps/api/) | API Node.js con TypeScript, migraciones y datos iniciales | Render y PostgreSQL en Supabase |
| [n8n](n8n/) | Espacio para el flujo de correo, si se versiona su exportación | n8n |
| [specs](specs/) | Fuentes, especificaciones, decisiones y tareas | Repositorio |

## Revisión de especificaciones

Empezar por [requerimientos](specs/requirements.md). Los documentos distinguen lo solicitado de las propuestas y las preguntas abiertas. El [registro de decisiones](specs/decisions.md) recoge las respuestas que afectan a varios documentos.

| Orden | Documento | Pregunta que resuelve |
| --- | --- | --- |
| 1 | [Requerimientos](specs/requirements.md) | ¿Qué incluye la entrega y de dónde sale cada requisito? |
| 2 | [Especificación funcional](specs/functional-spec.md) | ¿Qué podrá hacer el usuario en cada pantalla? |
| 3 | [Reglas de negocio](specs/business-rules.md) | ¿Qué se valida y cómo se calculan los costos? |
| 4 | [Arquitectura](specs/architecture.md) | ¿Dónde se implementa cada responsabilidad? |
| 5 | [Modelo de datos](specs/data-model.md) | ¿Qué información se conserva y cómo se relaciona? |
| 6 | [Contratos de API](specs/api-contracts.md) | ¿Qué intercambian la web y la API? |
| 7 | [Sistema de diseño](specs/design-system.md) | ¿Cómo se traducen las definiciones de Figma a componentes? |
| 8 | [Integraciones](specs/integrations.md) | ¿Cómo se conectan Workspace, n8n y las plataformas de despliegue? |
| 9 | [Criterios de aceptación](specs/acceptance-criteria.md) | ¿Cómo se comprueba cada resultado? |
| 10 | [Plan de implementación](specs/implementation-plan.md) | ¿En qué orden se entrega el trabajo? |

Consultar [tareas](specs/tasks.md) para conocer el avance y [AGENTS.md](AGENTS.md) para las pautas de trabajo con IA.
