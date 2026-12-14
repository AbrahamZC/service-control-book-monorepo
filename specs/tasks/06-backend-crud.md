# 6 · Backend y CRUD

SCB-01, SCB-03 y SCB-04 · [CA-04 a CA-07 y CA-19](../acceptance-criteria.md) · [Contratos](../api-contracts.md).

- [x] API-01 · Entradas, respuestas, errores y permisos definidos. GET `/api/lookups` agrupa las cuatro consultas de apoyo. Solo se entregan identificador y nombre de Staff activo.
- [x] API-02 · GET y POST en `/api/services` y GET, PUT y DELETE en `/api/services/:id`. Aplicar filtros y permisos de D-18 antes de paginar o modificar.
- [x] API-03 · Validar datos, relaciones, fechas y ocupaciones. Fijar la tarifa del perfil al asignarlo, calcular los totales en el servidor y verificar [RN-11 y RN-12](../business-rules.md).
- [x] API-04 · Probar las cuatro secciones como unidad transaccional, incluidos errores de una sección, permisos y política de eliminación. Verificar persistencia con consultas directas a la API.

## Evidencia local · 14/12/2026

`npm --prefix apps/api test` compila la API, genera Prisma Client y ejecuta 28 pruebas. Los [escenarios de Servicios](../../apps/api/test/services.test.js) cubren la sesión, el origen, las cuatro relaciones de permiso, los dos filtros, los intervalos inclusivos y la baja con el ID reservado. Un formulario inválido conserva el estado anterior. Se comprobó que editar con un cambio de tarifa en el perfil mantiene el valor histórico y que una nueva asignación toma la tarifa nueva.

La [prueba de actualización](../../apps/api/test/prisma.test.js) instala las primeras cuatro migraciones, carga los ejemplos y edita un nombre antes de aplicar la [005](../../apps/api/db/migrations/005_service_creator/migration.sql). Se conservaron 10 servicios, 54 asignaciones, 216 ocupaciones y el cambio de nombre, sin atribuir creadores. La comprobación publicada corresponde a [INT-05](07-integration.md).
