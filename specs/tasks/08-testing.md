# 8 · Pruebas y refinamiento

SCB-01 a SCB-04 y SCB-06 · [Criterios de aceptación](../acceptance-criteria.md).

- [ ] QA-01 · Repetir pruebas unitarias, de integración y de extremo a extremo. Incluir dominios, permisos, datos inválidos y cálculos económicos. Conservar los casos de regresión.
- [ ] QA-02 · Revisar escritorio y móvil, teclado, mensajes y contraste frente al [sistema de diseño](../design-system.md). Documentar discrepancias y corregir detalles visuales.
- [ ] QA-03 · Incorporar la evidencia publicada de [INT-05](07-integration.md) para el CRUD y la recarga. Repetir los recorridos afectados por cambios y verificar el acceso, el cierre de sesión y la conexión desde Vercel. Comprobar CA-10, CA-11 y CA-12.
- [ ] QA-04 · Registrar resultado y evidencia por criterio vigente, limpiar artefactos y actualizar la guía de ejecución. Señalar limitaciones pendientes y mantener n8n diferido.
- [x] QA-05 · SCB-03, CA-41 y D-20. Comprobar calendario continuo, Hoy, animaciones y movimiento reducido.
- [x] QA-06 · SCB-03 y SCB-04, CA-42 y CA-43. Colores de Equipo y continuidad al editar.
- [x] QA-07 · SCB-03, CA-44. Selector opcional en vínculos y pruebas locales con Google simulado.
- [ ] QA-08 · CA-44. Probar autorización y selección reales con el cliente institucional tras configurar y publicar la web.

### Evidencia local · QA-05

Desde la raíz, con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 24 pruebas aprobadas en Chrome. CA-21 verifica apertura, cierre y foco del menú móvil. CA-41 comprueba flechas, cruce julio-agosto, centrado de Hoy en consulta y edición, movimiento reducido, importes y retorno al error. Repetir en Vercel tras publicar (QA-03). P-10 quedó resuelta en D-21.

### Evidencia local · QA-06 y QA-07

Con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 26 pruebas aprobadas en Chrome. [Servicios](../../apps/web/tests/services.spec.ts) comprobó los cinco colores, los importes, el guardado y la recarga con API local. Con Google simulado se verificaron la autorización denegada, la cancelación, la carpeta, un enlace largo de estatus, la selección de una evidencia entre 30 campos, un error y el pegado externo. [Navegación](../../apps/web/tests/navigation.spec.ts) verificó las cuatro pestañas al editar con filtros y la captura libre sin variables de Drive. QA-08 sigue pendiente.
