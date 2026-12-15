# Plan de implementación del SCB

**Cierre funcional · 14/12/2026.** El usuario aceptó en producción las etapas 7, 8 y 9. Confirmó expresamente la creación, modificación y exportación de servicios y el envío automático de correo. Las [fichas de tareas](tasks.md) distinguen esa confirmación de las pruebas locales y las comprobaciones técnicas registradas por separado.

## Entregas realizadas

| Etapa | Resultado | Evidencia |
| --- | --- | --- |
| [0. Preparación e infraestructura](tasks.md) | Monorepo, SDD y conexión inicial de Vercel, Render y Supabase con TLS. | CA-11 y CA-12. Salud de la API y PostgreSQL comprobada desde la web. |
| [1. Sistema de diseño](tasks/01-design-system.md) | Tokens de GAPSI, controles reutilizables y catálogo local. | CA-13 a CA-16. Teclado, adaptación y exclusión del catálogo en producción. |
| [2. Layout y navegación](tasks/02-layout-navigation.md) | Cabecera, menú de dos niveles, rutas y áreas pública y privada. | CA-03, CA-20 y CA-21. Navegación, recargas y vista móvil. |
| [3. Base de datos](tasks/03-database.md) | Prisma, migraciones y datos de prueba en `scb_demo`. | Demostración inicial confirmada en Supabase. Véase [INT-05](tasks/07-integration.md) para la evidencia de la migración 005. |
| [4. Autenticación](tasks/04-authentication.md) | Google Workspace, Staff activo y sesión de siete días. | CA-01, CA-02 y CA-30 a CA-32. Etapa aceptada por el usuario. |
| [5. Interfaces y formularios](tasks/05-interfaces.md) | Listado paginado, filtros por personas y fechas, cuatro pestañas, matriz de tres meses y bitácora. | CA-18 y CA-33 a CA-38. Recorridos en Chrome a 360 y 1280 px. |
| [6. Backend y CRUD](tasks/06-backend-crud.md) | API de consulta, alta, edición y baja lógica. Prisma guarda las cuatro secciones en una transacción. La API valida permisos y calcula costos. | API-01 a API-04 completadas. [Pruebas del CRUD](../apps/api/test/services.test.js) y de la [migración 005](../apps/api/test/prisma.test.js) en PostgreSQL local. |
| [7. Integración](tasks/07-integration.md) | Web, API y PostgreSQL conectados con sesión de Staff. | INT-01 a INT-05. CRUD, recarga, costos y baja lógica comprobados en Vercel. Alta y edición confirmadas por el usuario. |
| [8. Pruebas y refinamiento](tasks/08-testing.md) | Calendario continuo, continuidad de edición, Google Picker opcional, hora local de Bitácora, búsqueda por código e [intercambio de archivos](intercambio.md). | QA-01 a QA-11. Regresión local y aceptación en producción, incluida la exportación. |
| [9. Automatización con n8n](tasks/09-n8n.md) | Tras confirmar el alta, Render envía el evento a n8n. Gmail notifica al creador con un enlace al detalle que conserva el destino al iniciar sesión. | SCB-05 · CA-08, CA-09 y CA-49. El usuario confirmó el correo automático en producción. |

## Cómo se integraron las últimas entregas

La entrega `cc43a27` reunió las etapas 5 y 6 y la integración local de la 7 según [D-17 a D-19](decisions.md). El refinamiento de la etapa 8 avanzó sobre el CRUD publicado. [D-20 a D-25](decisions.md) conservan los cambios de navegación, Equipo, Bitácora e intercambio.

### 9 · Del requisito de correo al flujo publicado

1. El [Req 02](sources/01-requerimientos.txt) contemplaba el correo. D-06 aplazó su implementación para permitir la primera publicación del CRUD.
2. Durante el refinamiento, el usuario reactivó SCB-05 y eligió como destinatario al creador. En `7680c36` se incorporaron el webhook desde la API y el retorno al servicio tras el login. El alta se conserva aunque falle la notificación.
3. En `623edcf` se amplió el evento con los datos del servicio y se incorporó la plantilla de Gmail. La [etapa 9](tasks/09-n8n.md) registra la incidencia del asunto y la aceptación final según [D-26 a D-28](decisions.md).

## Decisiones diferidas

- **DB-05.** La instalación institucional en `scb` y sus permisos quedan pendientes de autorización. El CRUD actual se habilita únicamente en `scb_demo` según [D-12 y D-18](decisions.md).

## Seguimiento SDD

Registrar avances y pruebas en las [fichas de tareas](tasks.md). Para cambios funcionales, actualizar primero la especificación y los [criterios de aceptación](acceptance-criteria.md). Antes de cambiar el plan por alcance o necesidad técnica, documentar el motivo, impacto y alternativa elegida en [decisiones](decisions.md).
