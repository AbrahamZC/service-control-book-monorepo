# 7 · Integración frontend y backend

SCB-01 a SCB-04 · [CA-01 a CA-07](../acceptance-criteria.md) · [Contratos](../api-contracts.md).

- [x] INT-01 · Implementar cliente HTTP común, sesión y errores. Cargar catálogos, colaboradores, perfiles y festivos desde la API.
- [x] INT-02 · Usar la API desde la primera versión del formulario según D-17. Conservar los valores editados ante un error y actualizar el listado al guardar.
- [x] INT-03 · Probar alta, consulta, edición y baja desde el navegador local, recargando tras cada paso y comparando fechas, ocupaciones, costos, totales y evidencias.
- [x] INT-04 · Verificar expiración de sesión y recuperación ante errores. Comprobar que producción no incluye datos simulados.
- [x] INT-05 · CRUD aceptado en producción el 14/12/2026. El usuario confirmó expresamente la creación y la modificación de servicios.

## Evidencia local · 14/12/2026

Ejecutar `npm --prefix apps/api test`, `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2`, en ese orden. Las pruebas conjuntas se omiten si falta la API compilada. Se ejecutaron las 24 pruebas web en Chrome, incluidas cinco de [Servicios](../../apps/web/tests/services.spec.ts). El [entorno de prueba](../../apps/api/test/services-harness.js) crea sesiones locales de Staff y pasa las peticiones al listener HTTP de Node, Prisma y PGlite. Se usa el esquema de prueba con las migraciones reales. Google y las plataformas remotas quedan fuera del ensayo.

## Evidencia publicada · 14/12/2026

El usuario informó de la publicación y de sus pruebas de alta y edición. En [Vercel](https://service-control-book-monorepo-izyx-ebon.vercel.app/) con sesión corporativa activa se comprobaron los siguientes puntos.

- [x] API y PostgreSQL conectados. Un servicio con los filtros iniciales y 11 al limpiarlos. Paginación en ambos sentidos.
- [x] Consulta de SCBDEMO01 tras recargar, sin acciones de edición. Cinco hitos, dos festivos coincidentes y 15 eventos con campos de evidencia.
- [x] Rechazo de un alta vacía. Alta temporal, recarga, edición de nombre y asignación de la persona autenticada con perfil Android. Tras recargar persistieron el cambio y los totales de $136.00 de Plan y $102.00 de Real en meses distintos.
- [x] Baja lógica del registro temporal. Tras recargar volvieron a aparecer 11 vigentes. Se rechazó reutilizar su ID y se descartó el borrador. Se conservaron los registros previos.

### Alcance de la evidencia de INT-05

La prueba cruzada de lectura y edición con otra cuenta de Staff tiene cobertura local. La aceptación general no detalla ese recorrido en producción ni identifica las revisiones exactas de Render y Vercel. El creador está operativo. La consulta anterior del historial de Prisma falló con P1001, por lo que el estado de la migración 005 no quedó documentado mediante `db:status`.
