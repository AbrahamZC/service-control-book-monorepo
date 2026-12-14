# Integraciones y despliegue

**Estado** — Portada, API y conexión a PostgreSQL comprobadas en la etapa 0. Autenticación corporativa pendiente. n8n diferido.

## Integraciones durante el uso

| Servicio | Uso | Pendiente |
| --- | --- | --- |
| Google Workspace · SCB-01 | Autenticar al usuario. La API verifica la identidad y la pertenencia al dominio autorizado antes de dar acceso. | Dominio exacto, sesión, autologin y experiencia cuando se requiere interacción |
| Supabase · SCB-03 y SCB-04 | PostgreSQL gestionado. La API accede a la base de datos. | Migraciones y datos iniciales en la etapa 3 |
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

Antes de publicar se verificarán la URL de la API para la web, los orígenes permitidos, los retornos de Google y la configuración privada del servidor. Las claves de administración y de MCP quedan fuera de la aplicación y del repositorio.
