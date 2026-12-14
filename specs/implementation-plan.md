# Plan de implementación del SCB

**Etapas activas · 7 — Validación publicada (INT-05), 8 — Refinamiento y 9 — Automatización.** El CRUD de Servicios ya está implementado. La entrega `cc43a27` reunió las etapas 5 y 6 y la integración local de la 7, según [D-17 a D-19](decisions.md). Los resultados de pruebas por entrega están en las [tareas de refinamiento](tasks/08-testing.md). La verificación remota se registra por separado.

## Entregas realizadas

| Etapa | Resultado | Evidencia |
| --- | --- | --- |
| [0. Preparación e infraestructura](tasks.md) | Monorepo, SDD y conexión inicial de Vercel, Render y Supabase con TLS. | CA-11 y CA-12. Salud de la API y PostgreSQL comprobada desde la web. |
| [1. Sistema de diseño](tasks/01-design-system.md) | Tokens de GAPSI, controles reutilizables y catálogo local. | CA-13 a CA-16. Teclado, adaptación y exclusión del catálogo en producción. |
| [2. Layout y navegación](tasks/02-layout-navigation.md) | Cabecera, menú de dos niveles, rutas y áreas pública y privada. | CA-03, CA-20 y CA-21. Navegación, recargas y vista móvil. |
| [3. Base de datos](tasks/03-database.md) | Prisma, migraciones y datos de prueba en `scb_demo`. | Demostración inicial confirmada en Supabase. La migración 005 se verifica en INT-05. |
| [4. Autenticación](tasks/04-authentication.md) | Google Workspace, Staff activo y sesión de siete días. | CA-01, CA-02 y CA-30 a CA-32. Etapa aceptada por el usuario. |
| [5. Interfaces y formularios](tasks/05-interfaces.md) | Listado paginado, filtros por personas y fechas, cuatro pestañas, matriz de tres meses y bitácora. | CA-18 y CA-33 a CA-38. Recorridos en Chrome a 360 y 1280 px. |
| [6. Backend y CRUD](tasks/06-backend-crud.md) | API de consulta, alta, edición y baja lógica. Prisma guarda las cuatro secciones en una transacción. La API valida permisos y calcula costos. | API-01 a API-04 completadas. [Pruebas del CRUD](../apps/api/test/services.test.js) y de la [migración 005](../apps/api/test/prisma.test.js) en PostgreSQL local. |
| [7. Integración local](tasks/07-integration.md) | Web conectada a la API de Servicios con sesión, catálogos y datos persistentes en el ensayo. | INT-01 a INT-04 completadas. Se comprobó la lectura tras recargar, la recuperación ante errores y el vencimiento de sesión. |

## Trabajo pendiente, en orden

### 7 · Confirmar la entrega publicada

Seguir [INT-05](tasks/07-integration.md) y la [guía de ejecución](../README.md). Antes de repetir una operación, comprobar el estado del entorno.

1. Confirmar que `scb_demo` tiene la migración 005 del creador. Si falta, aplicarla conservando los datos existentes.
2. Confirmar que Render y Vercel sirven la versión que incluye el CRUD. Desplegar lo que falte desde Git.
3. Probar con dos cuentas de Staff el listado con y sin filtros, el acceso por enlace, el alta, los permisos de edición, la recarga y la baja de un servicio creado para la prueba.

**Cierre de la etapa 7.** Registrar en INT-05 la versión publicada y el resultado del recorrido completo, incluidos costos, evidencias e ID reservado tras la baja.

### 8 · Regresión y refinamiento

Revisar con el usuario la interfaz publicada en escritorio y móvil. Corregir los hallazgos de diseño, teclado, accesibilidad y mensajes. Repetir las pruebas afectadas, comprobar el acceso, el cierre de sesión y la conexión, y consolidar la evidencia de los criterios vigentes en [QA-01 a QA-04](tasks/08-testing.md).

Por [D-23 y D-24](decisions.md), incluir la migración 006 para Bitácora, la búsqueda por código y el [intercambio](intercambio.md) de servicios en la etapa 8. Verificar por separado la instalación y el recorrido publicado.

### [9 · Automatización n8n](tasks/09-n8n.md)

SCB-05 vuelve al alcance por D-26. Implementar el aviso al creador después de confirmar el alta y el retorno autenticado al detalle. Validar CA-08, CA-09 y CA-49 en local y comprobar por separado la entrega real.

## Decisiones diferidas

- **DB-05.** La instalación institucional en `scb` y sus permisos quedan pendientes de autorización. El CRUD actual se habilita únicamente en `scb_demo` según [D-12 y D-18](decisions.md).

## Seguimiento SDD

Registrar avances y pruebas en las [fichas de tareas](tasks.md). Para cambios funcionales, actualizar primero la especificación y los [criterios de aceptación](acceptance-criteria.md). Antes de cambiar el plan por alcance o necesidad técnica, documentar el motivo, impacto y alternativa elegida en [decisiones](decisions.md).
