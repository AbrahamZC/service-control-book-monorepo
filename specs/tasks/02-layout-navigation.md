# 2 · Layout y navegación

SCB-01, SCB-02 y SCB-06 · [CA-03, CA-12, CA-16, CA-20 y CA-21](../acceptance-criteria.md) · [Especificación funcional](../functional-spec.md) · [D-10](../decisions.md).

- [x] NAV-01 · Revisar P-01 y P-02. Definir enrutamiento y recarga directa en Vercel. Evaluar React Router para la SPA.
- [x] NAV-02 · Definir layout público y de aplicación, cabecera con el logo aprobado y espacio para el nombre de usuario. Comprobar teclado, foco, tamaños estrechos y menú contraído.
- [x] NAV-03 · Montar Inicio y Servicios como destinos. Administración despliega Catálogos y Días festivos. Verificar que ambas opciones, Staff y Perfiles permanezcan inactivas.
- [x] NAV-04 · Probar las rutas propuestas `/`, `/login`, `/services`, `/services/new`, `/services/:id`, `/services/:id/edit`, ruta desconocida y navegación atrás. Evitar accesos simulados a datos reales. Conservar el catálogo solo en desarrollo.

## Evidencia

**14/12/2026 · Verificación técnica local completada.** Comandos desde [apps/web](../../apps/web/).

| Comprobación | Resultado |
| --- | --- |
| `npm ci --include=dev --offline` y `npm run build` | Instalación limpia con caché local. TypeScript y Vite compilaron correctamente. Los cuatro archivos de salida coincidieron con la compilación habitual, incluido el logo. |
| `npm test` | 14 de 14 pruebas en Chrome. Cuatro de [navegación](../../apps/web/tests/navigation.spec.ts) y diez de [componentes e integración de la portada](../../apps/web/tests/design-system.spec.ts). |
| CA-03 y CA-21 | Cabecera y logo, menú de dos niveles, opciones inactivas, estado contraído, teclado y panel móvil. Se comprobó el foco al cerrar, al navegar y al retroceder con el menú abierto. |
| CA-20 | Se verificaron los seis destinos y rutas desconocidas, los títulos, la recarga y el historial. La compilación se sirvió en memoria con el retorno a `index.html`. El recorrido de Servicios no hizo consultas de negocio. |
| CA-12 y CA-16 | El catálogo enlaza a Inicio y se excluye de producción. La prueba de conexión usa respuestas simuladas de éxito, fallo parcial y reintento. |
| Vite en desarrollo | Se recorrieron Inicio, Gestión de Servicios y el catálogo. Se recargó directamente `/services` y se revisó Inicio a 360 y 1280 px. Se corrigió el solapamiento de la ilustración al cargar los estilos. |

En el servidor local revisado falta `VITE_API_URL`, por lo que el botón de conexión está deshabilitado. El despliegue y la recarga directa en Vercel quedan por verificar tras publicar esta versión. El contenido de Inicio es provisional. La autenticación se implementa en la etapa 4 y los formularios en la etapa 5.
