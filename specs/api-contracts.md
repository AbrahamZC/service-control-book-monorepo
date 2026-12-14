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

**D-17 y D-18 · SCB-03 y SCB-04.** Todos estos endpoints requieren sesión de Staff activo. Las escrituras exigen el origen autorizado. Se habilitan en `scb_demo`. El esquema institucional queda bloqueado hasta definir sus permisos. La consulta y el alta están disponibles para todo Staff activo. La edición y baja exigen RN-17. El listado y detalle devuelven `canManage`, que se vuelve a comprobar en cada escritura.

| Requisito | Operación | Resultado esperado |
| --- | --- | --- |
| SCB-01 | Establecer y consultar sesión | Identidad corporativa vinculada a Staff activo para la cabecera o respuesta de acceso denegado |
| SCB-03 | Listar y consultar servicios | Resumen de servicios vigentes y detalle de las cuatro secciones |
| SCB-03 | Crear servicio | Nombre y tipo obligatorios. ID de negocio opcional y único. Tras confirmar se aplica RN-22. |
| SCB-03 | Actualizar servicio | Cambios persistidos sin emitir un nuevo aviso de alta |
| SCB-03 | Dar de baja un servicio | Baja lógica que conserva su ID, sus relaciones y sus evidencias |
| SCB-04 | Consultar datos de apoyo | Opciones que requiere el formulario, sin exponer campos de Staff innecesarios |

| Método y ruta | Resultado |
| --- | --- |
| GET `/api/lookups` | `staff` con ID y nombre, `profiles` con código, etiqueta y tarifa, `holidays` con fecha y descripción, `serviceTypes`, `roles`, `events` y `occupations` ordenados. Las opciones se expresan como `value` y `label`. |
| GET `/api/services?page=1` | `items`, `page`, `pageSize` y `total`. Cinco vigentes por página en orden de creación descendente y desempate por UUID. Cada resumen incluye `id`, `name`, `businessId`, `type`, `typeLabel`, `budget`, `effort` y `teamSize`. |
| GET `/api/services/:id` | Objeto de las cuatro secciones, con UUID interno y costos Plan y Real por integrante y totales, calculados en el servidor en MXN. |
| POST `/api/services` | JSON con nombre y tipo como mínimo. 201 con `id` del nuevo servicio. |
| PUT `/api/services/:id` | Reemplazo del formulario con los cuatro arreglos de detalle. 200 con `id`. Las asignaciones que permanecen conservan su tarifa e identidad. |
| DELETE `/api/services/:id` | 204 tras asignar la fecha de baja. La consulta posterior devuelve 404. |

La variante `GET /api/services?code=SCBDEMO01` busca un ID de negocio completo entre los vigentes, independientemente de persona o fechas. Devuelve el mismo listado con permisos del solicitante. El filtro no distingue mayúsculas. Mantener visibles todas las coincidencias si solo difieren en capitalización.

Para la importación, `GET /api/services/by-code?code=...` devuelve `id` para el ID de negocio exacto vigente, null si no existe o está de baja y `reserved` si está de baja. Exige la misma sesión de Staff. La baja no revela el contenido ni el UUID del servicio.

El listado permite `staff` repetido con UUID de Staff, `from` y `to` en formato ISO de fecha. Los parámetros ausentes dejan el filtro libre. La web envía por defecto el Staff actual y hoy ±3 meses. Aplicar RN-18 antes de paginar. La fecha de creación se interpreta en el calendario de Ciudad de México.

### Formulario

- `name` y `type` son obligatorios. `businessId`, `annex`, `folder`, `status`, `budget` y `effort` son cadenas opcionales. Un vacío representa ausencia. Los importes de presupuesto y costos se transmiten en decimal sin símbolo. El esfuerzo se expresa en horas enteras.
- `participants` agrupa `staff` (UUID), `role` y `date`. `milestones` contiene `name`, `start` y `end`. Las fechas usan `AAAA-MM-DD`.
- `team` contiene `staff` y `profile` con `days.Plan` y `days.Real` como mapas de fecha a código de ocupación. Se omiten celdas vacías. Ignorar tarifas y costos recibidos del navegador. La respuesta incorpora `rate` y `costs` por integrante y `totals` para todo el servicio.
- `log` contiene `code`, `at` (milisegundos Unix enteros o null), `date` (día heredado o vacío), `email` y `video`. Los dos últimos representan las ligas de evidencia. Se completan los cinco hitos y los quince eventos vacíos al consultar.

Validar antes de confirmar la transacción según [reglas](business-rules.md). Los errores incluyen `status` y, en validación, el identificador de campo `field` cuando corresponda. Usar 400 para solicitud o página inválida, 401 para sesión vencida, 403 para permiso u origen, 404 para registro ausente o de baja, 409 para ID duplicado, 422 para campos y relaciones inválidos, 503 para indisponibilidad. No devolver excepciones internas. Verificar CA-04 a CA-07, CA-19 y CA-33 a CA-37. El aviso no modifica la respuesta HTTP del alta.

## Webhook saliente · SCB-05

POST HTTPS a la URL configurada en Render. Enviar JSON con `event` igual a `service.created`, `eventId` igual a `service.created:<UUID>`, `recipient` con el correo del creador de Staff, `serviceId` con el UUID interno y `serviceUrl` con la URL absoluta `/services?id=<UUID>`. Enviar el mismo identificador como `Idempotency-Key`. Si se configura la credencial compartida, usar la cabecera `X-SCB-Token`. El 2xx indica recepción por n8n. La entrega de correo se comprueba aparte.

El mismo JSON incluye `serviceName` y `businessId` del servicio guardado (cadena vacía si falta el código), `serviceType` con la etiqueta del catálogo, `creatorName` con el nombre completo del Staff autenticado y `createdAt` con el instante de alta de PostgreSQL en ISO 8601 UTC. Se conservan los valores originales en los reintentos. La respuesta del CRUD sigue siendo `{ "id": "<UUID>" }`.
