# Integraciones y despliegue

**Estado** — Portada, API y conexión a PostgreSQL comprobadas en la etapa 0. Autenticación corporativa pendiente. n8n diferido.

## Integraciones durante el uso

| Servicio | Uso | Pendiente |
| --- | --- | --- |
| Google Workspace · SCB-01 | La API comprueba la identidad corporativa y el vínculo con Staff activo. | Dominio exacto, sesión, autologin y experiencia cuando se requiere interacción |
| Supabase · SCB-03 y SCB-04 | PostgreSQL gestionado. La API accede a la base de datos. | Instalación institucional y verificación de DB-05 aplazadas por D-12 |
| n8n · SCB-05 | Enviar correo a Genaro y al colaborador tras una creación confirmada. | Destinatarios, contenido, activación del flujo, tratamiento de fallos y duplicados |

## n8n (diferido por D-06)

Hay dos decisiones independientes.

1. **Cómo crear y mantener el flujo.** MCP, API de administración o configuración manual, según se decida. La carpeta [n8n](../n8n/) queda reservada para exportaciones revisadas y libres de credenciales o datos privados.
2. **Cómo activar el flujo en ejecución.** Se propone que la API envíe un evento a un webhook de n8n después de confirmar el alta. El mecanismo y los campos del evento siguen en revisión. Un posible criterio es identificar la creación por el ID interno del servicio para evitar correos repetidos.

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

Las [pruebas y muestras](tasks/03-database.md) usan PGlite. La prueba crea una base en memoria y la demostración utiliza un directorio local excluido de Git. Ninguna de las dos usa una conexión remota.

La instalación institucional queda pendiente por [D-12](decisions.md). Cuando se retome DB-05, el destino es SCB (`ejpbgsxeyaffcdijrtkz`). Se usará una cuenta de migración con permiso para crear el esquema y el grupo sin login `scb_api`. La ejecución explícita desde la API requiere `SCB_MIGRATION_URL` en el entorno privado del proceso y TLS verificado. La URL de ejecución de Render (`DATABASE_URL`) queda separada. También se podrá revisar el SQL generado para el editor del proyecto.

Antes de habilitar las operaciones de negocio, comprobar la versión aplicada, los permisos y las 55 opciones de catálogo. Mantener `scb` fuera de los esquemas expuestos por la Data API y vincular una cuenta de ejecución de privilegios mínimos a `scb_api`. La comprobación de salud solo ejecuta `SELECT 1`.

Antes de publicar se verificarán la URL de la API para la web, los orígenes permitidos, los retornos de Google y la configuración privada del servidor. Las claves de administración y de MCP quedan fuera de la aplicación y del repositorio.
