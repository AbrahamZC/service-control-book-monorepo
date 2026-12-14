# Integraciones y despliegue

**Estado** — Plan de integración. Los entornos y las credenciales quedan fuera de esta etapa.

## Integraciones durante el uso

| Servicio | Uso | Pendiente |
| --- | --- | --- |
| Google Workspace · SCB-01 | Autenticar al usuario. La API verifica la identidad y la pertenencia al dominio autorizado antes de dar acceso. | Dominio exacto, sesión, autologin y experiencia cuando se requiere interacción |
| Supabase · SCB-03 y SCB-04 | PostgreSQL gestionado. La API accede a la base de datos. | Conexión por entorno, migraciones y datos iniciales |
| n8n · SCB-05 | Enviar correo a Genaro y al colaborador tras una creación confirmada. | Destinatarios, contenido, activación del flujo, tratamiento de fallos y duplicados |

## n8n (diferido por D-06)

Hay dos decisiones independientes.

1. **Cómo crear y mantener el flujo.** MCP, API de administración o configuración manual, según se decida. La carpeta [n8n](../n8n/) queda reservada para exportaciones revisadas y libres de credenciales o datos privados.
2. **Cómo activar el flujo en ejecución.** Se propone que la API envíe un evento a un webhook de n8n después de confirmar el alta. El mecanismo y los campos del evento siguen en revisión. Un posible criterio es identificar la creación por el ID interno del servicio para evitar correos repetidos.

## Gestión de plataformas · SCB-06

### API de prueba

En Render usar la rama `develop`, raíz `apps/api`, compilación `npm ci --include=dev && npm run build`, inicio `npm start` y Health Check Path `/health`. Render asigna PORT. Para ejecutar las pruebas locales usar `npm test` desde esa carpeta después de instalar.

Guardar DATABASE_URL solo en el entorno privado de la API. Usar la URI de Session pooler de Supabase con la contraseña codificada como componente de URL. El cliente verifica el certificado TLS. No se requieren claves de la Data API. Validar con GET /health/db antes de habilitar operaciones de negocio. No se necesitan migraciones para SELECT 1.

La plantilla local está en `.local/mcp/config.toml`. Codex lee la configuración del proyecto desde `.codex/config.toml` en la raíz del monorepo de confianza. Ambas ubicaciones se excluyen de Git. Usar los nombres `scb_vercel`, `scb_render` y `scb_supabase`. Activar cada servidor al identificar su destino y autorizarlo. La configuración del repositorio y los permisos concedidos en cada plataforma tienen alcances distintos.

| Plataforma | Recurso previsto | Método acordado |
| --- | --- | --- |
| Vercel | Importar la raíz del repositorio (`./`). [vercel.json](../vercel.json) instala y compila en `apps/web` y publica solo `apps/web/dist`. | MCP |
| Render | Servicio Node.js con raíz en `apps/api` | MCP |
| Supabase | Proyecto PostgreSQL | MCP |

MCP se utilizará para aprovisionar y configurar los recursos. La aplicación funcionará con sus conexiones normales a la API, PostgreSQL y los proveedores. Las acciones manuales se reservarán para casos imprescindibles, por ejemplo autorizar una cuenta u obtener una clave.

Antes de publicar se verificarán la URL de la API para la web, los orígenes permitidos, los retornos de Google y la configuración privada del servidor. Las claves de administración y de MCP quedan fuera de la aplicación y del repositorio.
