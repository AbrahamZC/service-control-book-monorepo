# 8 · Pruebas y refinamiento

SCB-01 a SCB-04 y SCB-06 · [Criterios de aceptación](../acceptance-criteria.md).

- [ ] QA-01 · Repetir pruebas unitarias, de integración y de extremo a extremo. Incluir dominios, permisos, datos inválidos y cálculos económicos. Conservar los casos de regresión.
- [ ] QA-02 · Revisar escritorio y móvil, teclado, mensajes y contraste frente al [sistema de diseño](../design-system.md). Documentar discrepancias y corregir detalles visuales.
- [ ] QA-03 · Incorporar la evidencia publicada de [INT-05](07-integration.md) para el CRUD y la recarga. Repetir los recorridos afectados por cambios y verificar el acceso, el cierre de sesión y la conexión desde Vercel. Comprobar CA-10, CA-11 y CA-12.
- [ ] QA-04 · Registrar resultado y evidencia por criterio vigente, limpiar artefactos y actualizar la guía de ejecución. Señalar limitaciones pendientes y registrar la prueba de correo por separado en la etapa 9.
- [x] QA-05 · SCB-03, CA-41 y D-20. Comprobar calendario continuo, Hoy, animaciones y movimiento reducido.
- [x] QA-06 · SCB-03 y SCB-04, CA-42 y CA-43. Colores de Equipo y continuidad al editar.
- [x] QA-07 · SCB-03, CA-44. Selector opcional en vínculos y pruebas locales con Google simulado.
- [ ] QA-08 · CA-44. Probar autorización y selección reales con el cliente institucional tras configurar y publicar la web.

- [x] QA-09 · SCB-03 y SCB-07. CA-45 y CA-46. Migración 006, hora local y consulta por código.
- [x] QA-10 · SCB-07. CA-47 y CA-48. Definir el formato, exportar e importar JSON y Excel, validar casos de error.
- [ ] QA-11 · SCB-07. Verificar migración y recorridos publicados tras el despliegue.

### Evidencia local · QA-05

Desde la raíz, con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 24 pruebas aprobadas en Chrome. CA-21 verifica apertura, cierre y foco del menú móvil. CA-41 comprueba flechas, cruce julio-agosto, centrado de Hoy en consulta y edición, movimiento reducido, importes y retorno al error. Repetir en Vercel tras publicar (QA-03). P-10 quedó resuelta en D-21.

### Evidencia local · QA-06 y QA-07

Con la API compilada, ejecutar `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Compilación correcta y 26 pruebas aprobadas en Chrome. [Servicios](../../apps/web/tests/services.spec.ts) comprobó los cinco colores, los importes, el guardado y la recarga con API local. Con Google simulado se verificaron la autorización denegada, la cancelación, la carpeta, un enlace largo de estatus, la selección de una evidencia entre 30 campos, un error y el pegado externo. [Navegación](../../apps/web/tests/navigation.spec.ts) verificó las cuatro pestañas al editar con filtros y la captura libre sin variables de Drive. QA-08 sigue pendiente.

### Evidencia local · QA-09 y QA-10

Desde la raíz, ejecutar `npm --prefix apps/api test`, `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2 --reporter=list`. Resultados locales de 29 pruebas API y 27 web aprobadas, compilación correcta.

- CA-45. [Pruebas de API](../../apps/api/test/services.test.js) con Prisma y PostgreSQL en memoria hasta la migración 006. Se preservaron el día histórico y el instante al editar enlaces. Chrome mostró el 14/12/2026 a las 16:49 GMT-05:00 en Lima y las 15:49 GMT-06:00 en Ciudad de México. Excel conservó los 123 milisegundos al reimportar.
- CA-46. Búsqueda por ID sin importar mayúsculas, persona o periodo, acceso de solo lectura, baja excluida, sesión requerida.
- CA-47 y CA-48. [Pruebas de navegador](../../apps/web/tests/services.spec.ts) con exportación e importación, cambio de nombre y código en celdas, conservación de Equipo, responsables, hitos y enlaces, rechazo de archivos dañados, versiones, enlaces inválidos, eventos duplicados y fórmulas. Se comprobaron las dos salidas del aviso y un alta sin conflicto. Se validaron con Microsoft Open XML SDK los tres libros de prueba bajo `apps/web/test-results` (servicio, copia y alta mínima), sin errores de estructura. No se ha comprobado visualmente en Excel de escritorio.
- QA-11 pendiente. Aplicar `npm --prefix apps/api run db:migrate` y comprobar `npm --prefix apps/api run db:status` antes de desplegar API y web. Usar `scb_demo` y repetir los recorridos publicados.
