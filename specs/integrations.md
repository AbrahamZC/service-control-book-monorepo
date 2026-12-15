# Integraciones y despliegue

**Estado · 14/12/2026.** Portada, API y conexión a PostgreSQL comprobadas en la etapa 0. Sesión y recarga comprobadas en Vercel. El usuario confirmó el envío automático mediante [n8n y Gmail](tasks/09-n8n.md) en producción.

## Integraciones durante el uso

| Servicio | Uso | Estado |
| --- | --- | --- |
| Google Workspace · SCB-01 | La API comprueba la pertenencia a `grupoasesores.com.mx` y el vínculo con Staff activo ([D-14](decisions.md)). | [AUTH-04](tasks/04-authentication.md) aceptada y [regresión local](tasks/08-testing.md) completada |
| Supabase · SCB-03 y SCB-04 | PostgreSQL gestionado. La API accede a la base de datos. | Instalación institucional y verificación de DB-05 aplazadas por D-12 |
| n8n · SCB-05 | Avisar al creador por Gmail tras confirmar el alta. | [N8N-04](tasks/09-n8n.md) aceptada en producción |

## Acceso con Google · Etapa 4

La opción elegida para la prueba es [Internal](https://support.google.com/cloud/answer/15549945?hl=es) en la organización de GAPSI. La API aplica las siguientes reglas de forma independiente de la audiencia configurada en Google.

1. [Validar el token de identidad de Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) en la API, incluidas firma, audiencia, emisor y vigencia.
2. Exigir correo verificado y el dominio exacto `grupoasesores.com.mx` tanto en el correo como en el campo firmado `hd`. Si falta `hd` o difiere, denegar el acceso.
3. En el primer ingreso, comprobar que el correo corresponde a una persona activa de Staff y vincular su cuenta mediante `sub`. En ingresos posteriores, verificar el vínculo y la actividad de la persona.

Intentar el [inicio automático](https://developers.google.com/identity/gsi/web/guides/automatic-sign-in-sign-out) cuando Google lo permita y ofrecer el botón de acceso cuando requiera interacción. El usuario confirmó la etapa 4. Se observó la sesión corporativa en Vercel sin identificar la modalidad de ingreso.

Usar un [cliente OAuth web](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) para identidad básica. Registrar como orígenes JavaScript `http://localhost`, `http://localhost:5173` y `https://service-control-book-monorepo-izyx-ebon.vercel.app`. La respuesta llega a JavaScript. No se usa un secreto de cliente ni se necesita una URI de redirección para este flujo.

| Entorno | Configuración para probar con el Staff de DB-07 |
| --- | --- |
| Render | `GOOGLE_CLIENT_ID` del cliente web, `GOOGLE_ALLOWED_DOMAIN=grupoasesores.com.mx`, `SCB_SCHEMA=scb_demo` y `CORS_ORIGIN=https://service-control-book-monorepo-izyx-ebon.vercel.app`. Mantener `DATABASE_URL` y la CA de Supabase. |
| Vercel | `VITE_API_URL=https://service-control-book-monorepo.onrender.com` para salud. Si se configuró `VITE_GOOGLE_CLIENT_ID` debe coincidir con el ID público de la API. |
| API local | `npm run dev` en `apps/api` lee `.env` y aplica `.env.local` para sobrescribir el origen con `http://localhost:5173`. Usar `SCB_SCHEMA=scb_demo` y el mismo cliente web. |
| Web local | `npm run dev` en `apps/web` con `VITE_API_URL=http://localhost:10000` en `.env.local`. Puede obtener el identificador público de la API. |

La API crea una sesión de siete días y guarda la huella SHA-256 de un valor aleatorio de 32 bytes. La cookie se limita al host con HttpOnly y SameSite=Lax. En HTTPS también usa Secure y el prefijo `__Host-`. Todas las rutas privadas usan `/api` en el origen de la web. [Vercel](https://vercel.com/docs/rewrites) reenvía estas peticiones al destino de [vercel.json](../vercel.json) antes de resolver la SPA. Al cambiar de servicio en Render, actualizar también ese destino. En desarrollo Vite usa `VITE_API_URL` para el reenvío.

## Gestión de Servicios · Etapas 5 a 7

La web usa `/api/lookups` y `/api/services` bajo el mismo origen de la sesión de SCB. El destino de Vercel y el proxy local se mantienen. No agregar variables de Supabase a la web. Los permisos de [D-18](decisions.md) se habilitan únicamente con `SCB_SCHEMA=scb_demo` en la API.

Actualizar la base de prueba existente antes de publicar. Ejecutar `npm --prefix apps/api run db:migrate` seguido de `npm --prefix apps/api run db:status` desde la raíz. La versión `005_service_creator` permite guardar al creador de las nuevas altas. No requiere cargar ejemplos de nuevo. La comprobación de salud no garantiza que esté aplicada la migración. Publicar desde Git y ejecutar la [prueba de integración](tasks/07-integration.md).

## n8n · aviso de alta

1. **Render.** Una vez confirmada la transacción, la API envía el [evento de alta](api-contracts.md#webhook-saliente--scb-05) mediante POST HTTPS a `N8N_WEBHOOK_URL`. Si existe `N8N_WEBHOOK_TOKEN`, viaja en la cabecera `X-SCB-Token`. La API usa `CORS_ORIGIN` para construir el enlace público. Sin URL se conserva el CRUD con los avisos desactivados.
2. **n8n y Gmail.** El [flujo](../n8n/README.md) usa `eventId` para identificar reintentos. Gmail recibe la dirección del creador de Staff y los datos de la [plantilla HTML](../n8n/servicio-creado.html). La credencial OAuth de envío se gestiona en n8n, separada del acceso a SCB. Mantener la URL del webhook y los secretos fuera de la web, de Git y de los registros.
3. **Vercel.** El enlace `/services?id=<UUID>` abre el detalle. Si falta la sesión, la web conserva el destino durante el ingreso con Google y aplica los permisos habituales de Staff.

## Gestión de plataformas · SCB-06

### API de prueba

En Render usar la rama `develop`, raíz `apps/api`, compilación `npm ci --include=dev && npm run build`, inicio `npm start` y Health Check Path `/health`. Render asigna PORT. Para ejecutar las pruebas locales usar `npm test` desde esa carpeta después de instalar.

Guardar DATABASE_URL solo en el entorno privado de la API. Usar la URI de Session pooler de Supabase con la contraseña codificada como componente de URL. El cliente verifica el certificado TLS. No se requieren claves de la Data API. Validar con GET /health/db antes de habilitar operaciones de negocio. No se necesitan migraciones para SELECT 1.

En Render se configuró `NODE_EXTRA_CA_CERTS` con la ruta del certificado de Supabase y `CORS_ORIGIN` con el origen exacto de la web. En Vercel, `VITE_API_URL` identifica la URL pública de la API. Cada aplicación incluye un archivo `.env.example`. Mantener las credenciales privadas en el servidor.

| Plataforma | Recurso | Método |
| --- | --- | --- |
| Vercel | Raíz del repositorio (`./`). [vercel.json](../vercel.json) instala y compila en `apps/web` y publica `apps/web/dist`. Los enlaces directos a la SPA se resuelven mediante `/index.html` según la [guía de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas). | Git |
| Render | Servicio Node.js con raíz en `apps/api` | Git |
| Supabase | PostgreSQL del proyecto institucional SCB | Conexión del backend y migraciones SQL versionadas |

La configuración local de MCP es opcional y está excluida de Git. No usar el conector personal de Supabase para operar sobre SCB (D-07).

### Base de datos de la etapa 3

Las [pruebas locales](tasks/03-database.md) usan PGlite. La carga remota se inicia únicamente al ejecutar los [comandos de Prisma](../README.md) para el proyecto SCB (`ejpbgsxeyaffcdijrtkz`). La conexión privada `SCB_MIGRATION_URL` debe ser una URI directa o de Session pooler con puerto 5432, base `postgres`, contraseña codificada y sin parámetros. Los comandos fijan el esquema y requieren TLS. El archivo local de variables se carga desde `apps/api/.env`. El servidor sigue utilizando `DATABASE_URL`. No guardar la cuenta de migración en Vercel ni añadirla al arranque de Render.

- **Pruebas remotas.** `npm run db:up` migra y carga `scb_demo`. La carga usa Prisma Client en una transacción. Si falla, revisar el mensaje y `npm run db:status`. Las migraciones aplicadas se conservan. La carga es repetible. Si Prisma detecta un esquema ocupado sin historial (P3005), revisar su origen antes de establecer una línea base. Evitar cualquier limpieza automática.
- **Esquema institucional.** La ejecución queda pendiente por [D-12](decisions.md). Cuando se autorice, `npm run db:migrate -- --scb` aplicará solamente la estructura, los permisos y los catálogos en `scb`. La cuenta necesita permisos para crear el esquema y el rol sin login `scb_api`. Verificar con `npm run db:status -- --scb`. Ni `db:seed` ni `db:up` aceptan esa opción.
- **Cambios posteriores.** Crear una nueva carpeta versionada con su `migration.sql` en [migraciones](../apps/api/db/migrations/) y actualizar el [modelo](../apps/api/prisma/schema.prisma). Revisar las restricciones SQL y ejecutar las pruebas. Prisma Migrate aplica los archivos pendientes. Editar el modelo por sí solo no modifica la base. No reescribir migraciones ya aplicadas.

### Error P1011 en Windows

Si Windows indica que la raíz de la cadena de certificados no es de confianza, descargar la CA del proyecto desde **Database Settings → SSL Configuration** en Supabase. Guardarla en `apps/api/.local/certs/` y configurar `NODE_EXTRA_CA_CERTS` en `apps/api/.env` con la ruta absoluta del certificado entre comillas. Usar barras `/` en la ruta de Windows. No añadir parámetros a `SCB_MIGRATION_URL`.

Al ejecutar de nuevo el comando, el lanzador pasa esa ruta a Prisma Migrate mediante `sslcert` y a los procesos Node mediante `NODE_EXTRA_CA_CERTS`. Mantener la verificación TLS activa. Probar con `npm run db:status` desde `apps/api`. Si aparecen migraciones pendientes, `npm run db:up` las aplica y carga las muestras en `scb_demo`.

Antes de habilitar las operaciones de negocio, comprobar la versión aplicada, los permisos y las 55 opciones de catálogo. Mantener `scb` fuera de los esquemas expuestos por la Data API y vincular una cuenta de ejecución de privilegios mínimos a `scb_api`. La comprobación de salud solo ejecuta `SELECT 1`.

Antes de publicar se verificarán la URL de la API para la web, los orígenes permitidos, los retornos de Google y la configuración privada del servidor. Las claves de administración y de MCP quedan fuera de la aplicación y del repositorio.

## Google Picker opcional · D-22

1. Usar el proyecto de Google Cloud del login. Habilitar Google Picker API y Google Drive API en [Biblioteca](https://console.cloud.google.com/apis/library). Revisar el permiso `https://www.googleapis.com/auth/drive.file` en Google Auth Platform → Acceso a los datos. Se pide al pulsar el icono de Drive.
2. En [Credenciales](https://console.cloud.google.com/apis/credentials), verificar los orígenes JavaScript del cliente OAuth web indicados en la etapa 4. Crear una clave de navegador restringida a las dos API. Permitir los sitios `https://service-control-book-monorepo-izyx-ebon.vercel.app/*`, `http://localhost:5173/*` y `https://docs.google.com/*` según la [guía de Google Picker](https://developers.google.com/workspace/drive/picker/guides/web-picker-sample).
3. En Vercel y para desarrollo en `apps/web/.env.local`, fijar `VITE_GOOGLE_CLIENT_ID` igual a `GOOGLE_CLIENT_ID` de Render, `VITE_GOOGLE_PICKER_API_KEY` con la clave restringida y `VITE_GOOGLE_PICKER_APP_ID` con el número de proyecto de IAM y administración → Configuración. Las tres variables son públicas en la compilación. No incluir el secreto de OAuth. Reiniciar Vite o volver a desplegar Vercel.
4. Comprobar CA-44 con la cuenta institucional. Elegir una carpeta, un documento y una evidencia, cancelar otra selección y pegar una URL externa. Guardar y recargar. Revisar que los destinatarios ya tengan permisos en Drive. SCB no cambia permisos ni copia archivos. El acceso temporal de Drive se usa en memoria en el navegador y nunca se envía a Render.

Si faltan credenciales o la organización bloquea Drive se pueden seguir pegando enlaces HTTPS. El selector de evidencias permite archivos de Drive. Los enlaces directos de Gmail se pegan manualmente.
