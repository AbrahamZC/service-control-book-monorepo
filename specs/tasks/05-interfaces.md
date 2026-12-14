# 5 · Interfaces y formularios

SCB-02 a SCB-04 · [CA-18 y CA-33 a CA-40](../acceptance-criteria.md) · [Formulario original](../sources/03-secciones-del-form.txt) · [Comportamiento](../functional-spec.md) · [Reglas](../business-rules.md).

- [x] UI-01 · P-01 a P-07 revisadas. Se conserva Inicio y se acuerdan paginación, filtros por persona y periodo, cuatro pestañas y calendario de tres meses. P-01 permanece abierta para una entrega móvil adicional y los instrumentos de GAPSI.
- [x] UI-02 · Listado, filtros, paginación, consulta, alta, edición y baja con confirmación. Probar carga, lista vacía y errores.
- [x] UI-03 · Formulario compartido. Campos básicos, enlaces, responsables dinámicos y los cinco hitos de planificación con costo y esfuerzo.
- [x] UI-04 · Ocupaciones por persona y perfil, Plan y Real, costos y totales, fechas de bitácora y pares de evidencias. Probar la matriz con teclado y en móvil.
- [x] UI-05 · Datos de la API según D-17. Ensayos aislados de solo lectura, campos inválidos, cancelación, cambios sin guardar y resultados correctos.

## Evidencia local · 14/12/2026

Desde la raíz, compilar primero la API con `npm --prefix apps/api run build`, luego ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- services.spec.ts --workers=1`. Las [pruebas de Servicios](../../apps/web/tests/services.spec.ts) generan capturas locales en el directorio de resultados de Playwright.

Se revisaron el listado, la consulta y las pestañas a 1280 y 360 px frente a los [parámetros documentados](../design-system.md). Los controles conservan el estilo del catálogo y el calendario tiene desplazamiento propio. Se comprobó la multiselección, una consulta sin permisos de escritura, los cinco hitos, los 15 pares de evidencias, la corrección de 25 horas, el teclado y los costos de RN-12. La aprobación visual del usuario y la comprobación remota son independientes.
