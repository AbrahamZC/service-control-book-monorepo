# 7 · Integración frontend y backend

SCB-01 a SCB-04 · [CA-01 a CA-07](../acceptance-criteria.md) · [Contratos](../api-contracts.md).

- [x] INT-01 · Implementar cliente HTTP común, sesión y errores. Cargar catálogos, colaboradores, perfiles y festivos desde la API.
- [x] INT-02 · Usar la API desde la primera versión del formulario según D-17. Conservar los valores editados ante un error y actualizar el listado al guardar.
- [x] INT-03 · Probar alta, consulta, edición y baja desde el navegador local, recargando tras cada paso y comparando fechas, ocupaciones, costos, totales y evidencias.
- [x] INT-04 · Verificar expiración de sesión y recuperación ante errores. Comprobar que producción no incluye datos simulados.
- [ ] INT-05 · Aplicar la migración 005 en `scb_demo`, publicar ambas aplicaciones y confirmar el flujo en Vercel, Render y Supabase.

## Evidencia local · 14/12/2026

Ejecutar `npm --prefix apps/api test`, `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2`, en ese orden. Las pruebas conjuntas se omiten si falta la API compilada. Se ejecutaron las 24 pruebas web en Chrome, incluidas cinco de [Servicios](../../apps/web/tests/services.spec.ts). El [entorno de prueba](../../apps/api/test/services-harness.js) crea sesiones locales de Staff y pasa las peticiones al listener HTTP de Node, Prisma y PGlite. Se usa el esquema de prueba con las migraciones reales. Google y las plataformas remotas quedan fuera del ensayo.

## Prueba publicada pendiente

La conexión local al host de PostgreSQL devolvió `ENOTFOUND` y `npm --prefix apps/api run db:status` devolvió `P1001`. No se modificó Supabase.

1. Desde un equipo con acceso al proyecto SCB, ejecutar `npm --prefix apps/api run db:migrate` y después `npm --prefix apps/api run db:status`. Verificar `scb_demo` actualizado. Conservar la carga actual.
2. Desplegar la API y la web desde Git con los entornos de [integraciones](../integrations.md). Verificar el listado con sesión real, primero con los filtros predeterminados y después sin filtros.
3. Crear un servicio propio con nombre y tipo. Recargar. En otra cuenta de Staff, consultar por enlace y comprobar que se muestra solo lectura. Incorporarla al equipo o como responsable y comprobar que puede editar.
4. Revisar los costos y enlaces después de recargar. Dar de baja únicamente el servicio de ensayo recién creado, confirmar su ausencia y probar que su ID sigue reservado. Registrar aquí el resultado.
