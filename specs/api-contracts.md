# Contratos de API

## Prueba de despliegue · SCB-06

GET /health devuelve 200 si el proceso sirve HTTP. GET /health/db ejecuta SELECT 1 y devuelve 200 o 503. Ambos aceptan HEAD y solo informan el estado. Las consultas de salud no escriben datos ni requieren tablas.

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
