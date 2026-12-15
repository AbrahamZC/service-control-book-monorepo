# 8 · Pruebas y refinamiento

SCB-01 a SCB-04, SCB-06 y SCB-07 · [Criterios de aceptación](../acceptance-criteria.md).

**Aceptada en producción · 14/12/2026.** El usuario confirmó el funcionamiento general e identificó expresamente la creación, modificación y exportación de servicios. El envío automático se registra en la [etapa 9](09-n8n.md).

- [x] QA-01 · Regresión de API y navegador con dominios, permisos, datos inválidos y cálculos económicos.
- [x] QA-02 · Revisión de escritorio y móvil, teclado, mensajes y ajustes visuales del [sistema de diseño](../design-system.md). Cobertura de Chrome a 360 y 1280 px.
- [x] QA-03 · Integrar la evidencia publicada de [INT-05](07-integration.md) para CRUD y recarga, [AUTH-04](04-authentication.md) para acceso y [etapa 0](../tasks.md) para conexión. CA-10 a CA-12.
- [x] QA-04 · Consolidar resultados de regresión, alcance de las pruebas y [guía de ejecución](../../README.md). Separar el correo de las pruebas del CRUD.
- [x] QA-05 · SCB-03, CA-41 y D-20. Comprobar calendario continuo, Hoy, animaciones y movimiento reducido.
- [x] QA-06 · SCB-03 y SCB-04, CA-42 y CA-43. Colores de Equipo y continuidad al editar.
- [x] QA-07 · SCB-03, CA-44. Selector opcional en vínculos y pruebas locales con Google simulado.
- [ ] QA-08 · CA-44. Falta evidencia individual de la autorización y selección de archivos con el cliente institucional de Google Picker. La aceptación general cubre la etapa y QA-07 documenta la prueba simulada.
- [x] QA-09 · SCB-03 y SCB-07. CA-45 y CA-46. Migración 006, hora local y consulta por código.
- [x] QA-10 · SCB-07. CA-47 y CA-48. Definir el formato, exportar e importar JSON y Excel, validar casos de error.
- [x] QA-11 · SCB-07. Exportación confirmada en producción. La evidencia local distingue los dos formatos y cubre también la importación.

### Regresión de cierre · 14/12/2026

Con el código de `623edcf` se compiló la web y pasaron las 31 pruebas de API y las 28 de navegador. Los recuentos por entrega que siguen corresponden a versiones anteriores. El cierre de sesión, las variantes de importación y la migración 006 tienen evidencia local. No se registraron por separado el historial remoto de Prisma ni una auditoría de contraste en producción.

### Evidencia local · QA-05

Desde la raíz, con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 24 pruebas aprobadas en Chrome. CA-21 verifica apertura, cierre y foco del menú móvil. CA-41 comprueba flechas, cruce julio-agosto, centrado de Hoy en consulta y edición, movimiento reducido, importes y retorno al error. P-10 quedó resuelta en D-21.

### Evidencia local · QA-06 y QA-07

Con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 26 pruebas aprobadas en Chrome. [Servicios](../../apps/web/tests/services.spec.ts) comprobó los cinco colores, los importes, el guardado y la recarga con API local. Con Google simulado se verificaron la autorización denegada, la cancelación, la carpeta, un enlace largo de estatus, la selección de una evidencia entre 30 campos, un error y el pegado externo. [Navegación](../../apps/web/tests/navigation.spec.ts) verificó las cuatro pestañas al editar con filtros y la captura libre sin variables de Drive.

### Evidencia local · QA-09 y QA-10

Desde la raíz, ejecutar `npm --prefix apps/api test`, `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Resultados locales de 29 pruebas API y 27 web aprobadas, compilación correcta.

- CA-45. [Pruebas de API](../../apps/api/test/services.test.js) con Prisma y PostgreSQL en memoria hasta la migración 006. Se preservaron el día histórico y el instante al editar enlaces. Chrome mostró el 14/12/2026 a las 16:49 GMT-05:00 en Lima y las 15:49 GMT-06:00 en Ciudad de México. Excel conservó los 123 milisegundos al reimportar.
- CA-46. Búsqueda por ID sin importar mayúsculas, persona o periodo, acceso de solo lectura, baja excluida, sesión requerida.
- CA-47 y CA-48. [Pruebas de navegador](../../apps/web/tests/services.spec.ts) con exportación e importación, cambio de nombre y código en celdas, conservación de Equipo, responsables, hitos y enlaces, rechazo de archivos dañados, versiones, enlaces inválidos, eventos duplicados y fórmulas. Se comprobaron las dos salidas del aviso y un alta sin conflicto. Se validaron con Microsoft Open XML SDK los tres libros de prueba bajo `apps/web/test-results` (servicio, copia y alta mínima), sin errores de estructura. No se ha comprobado visualmente en Excel de escritorio.
