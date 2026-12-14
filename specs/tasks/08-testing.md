# 8 · Pruebas y refinamiento

SCB-01 a SCB-04 y SCB-06 · [Criterios de aceptación](../acceptance-criteria.md).

- [ ] QA-01 · Repetir pruebas unitarias, de integración y de extremo a extremo. Incluir dominios, permisos, datos inválidos y cálculos económicos. Conservar los casos de regresión.
- [ ] QA-02 · Revisar escritorio y móvil, teclado, mensajes y contraste frente al [sistema de diseño](../design-system.md). Documentar discrepancias y corregir detalles visuales.
- [ ] QA-03 · Incorporar la evidencia publicada de [INT-05](07-integration.md) para el CRUD y la recarga. Repetir los recorridos afectados por cambios y verificar el acceso, el cierre de sesión y la conexión desde Vercel. Comprobar CA-10, CA-11 y CA-12.
- [ ] QA-04 · Registrar resultado y evidencia por criterio vigente, limpiar artefactos y actualizar la guía de ejecución. Señalar limitaciones pendientes y mantener n8n diferido.

- [x] QA-05 · SCB-03, CA-41 y D-20. Comprobar calendario continuo, Hoy, animaciones y movimiento reducido.

### Evidencia local · QA-05

Desde la raíz, con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 24 pruebas aprobadas en Chrome. CA-21 verifica apertura, cierre y foco del menú móvil. CA-41 comprueba flechas, cruce julio-agosto, centrado de Hoy en consulta y edición, movimiento reducido, importes y retorno al error. Repetir en Vercel tras publicar (QA-03). La captura de horas sigue pendiente de P-10.
