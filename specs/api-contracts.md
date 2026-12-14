# Contratos de API

## Prueba de despliegue · SCB-06

GET /health devuelve 200 si el proceso sirve HTTP. GET /health/db ejecuta SELECT 1 y devuelve 200 o 503. Ambos aceptan HEAD y solo informan el estado. Las consultas de salud no escriben datos ni requieren tablas.

## Autenticación · SCB-01 y SCB-02

Las respuestas se sirven con `Cache-Control: no-store`. La web utiliza el mismo origen para `/api`. Los POST exigen el origen autorizado. El servidor verifica las credenciales sin escribirlas en logs. Los errores tienen la forma `{ "status": "código" }`.

| Método y ruta | Entrada | Respuesta |
| --- | --- | --- |
| GET `/api/auth/me` | Cookie de sesión si existe. | 200 con `user` (id, staffId, name) y `expiresAt` en UTC. Sin sesión vigente, 401 con el identificador público `clientId`, `nonce` para Google y cookie de desafío de 15 minutos. |
| POST `/api/auth/google` | JSON con `credential` de Google y cookie de desafío. | 200 con el mismo cuerpo que `me` y cookie de sesión. 400 si falta la credencial, 401 si falla la verificación, 403 si falla la autorización. |
| POST `/api/auth/logout` | Cookie de sesión si existe. | 204 tras revocar la sesión actual y retirar la cookie. Repetir el cierre también devuelve 204. |

La API exige sesión para las demás rutas de `/api` antes de buscar el recurso. 401 sin sesión, 403 para un origen no autorizado, 405 para un método incorrecto, 413 por exceso de tamaño, 415 para una credencial fuera de JSON y 503 ante un fallo de configuración, verificación externa o persistencia. Los endpoints de salud siguen siendo públicos.

## Operaciones de negocio

**Estado** — Inventario de operaciones para revisión. La comunicación prevista es HTTP con JSON. Rutas, métodos, esquemas y códigos de respuesta se concretarán al validar los flujos.

| Requisito | Operación | Resultado esperado |
| --- | --- | --- |
| SCB-01 | Establecer y consultar sesión | Identidad corporativa vinculada a Staff activo para la cabecera o respuesta de acceso denegado |
| SCB-03 | Listar y consultar servicios | Resumen de servicios vigentes y detalle de las cuatro secciones |
| SCB-03 | Crear servicio | Nombre y tipo obligatorios. ID de negocio opcional y único. Aviso diferido según D-06. |
| SCB-03 | Actualizar servicio | Cambios persistidos sin emitir un nuevo aviso de alta |
| SCB-03 | Dar de baja un servicio | Baja lógica que conserva su ID, sus relaciones y sus evidencias |
| SCB-04 | Consultar datos de apoyo | Opciones que requiere el formulario, sin exponer campos de Staff innecesarios |

Para cada operación se documentarán los permisos, la entrada, la respuesta, las validaciones y los errores que la interfaz deba mostrar. La entrega del evento a n8n se define por separado en [integraciones](integrations.md).
