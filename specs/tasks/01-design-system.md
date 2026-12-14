# 1 · Sistema de diseño

SCB-01 a SCB-04 y SCB-06. Fuentes [Figma y tokens](../design-system.md), [D-09](../decisions.md) y [CA-12 a CA-16](../acceptance-criteria.md). La navegación de negocio y los datos reales se reservan para las etapas siguientes.

- [x] DS-01 · Integrar paleta, tipografía, espaciado, bordes, alturas, iconos, sombras y adaptación en Tailwind. Distinguir valores medidos y propuestas. CA-13.
- [x] DS-02 · Botones primario, secundario, de texto y de icono. Mostrar carga y deshabilitado. Reutilizar controles en la portada sin cambiar las comprobaciones. CA-12 y CA-13.
- [x] DS-03 · FormField, TextField, TextArea, Select, Autocomplete, DatePicker, CurrencyInput, NumberInput y Checkbox. Asociar etiquetas, ayuda, error y contador. Probar navegación y edición. CA-14.
- [x] DS-04 · Card, Table y Pagination. Probar cambio de página, límites y ancho reducido. CA-15.
- [x] DS-05 · Dialog, Drawer, Alert, Toast, Spinner y EmptyState. Verificar apertura, cierre, retorno del foco y mensajes. CA-15.
- [x] DS-06 · Catálogo interactivo en `/dev/design-system`, accesible únicamente en desarrollo. Comprobar en escritorio y móvil. CA-16.
- [x] DS-07 · Ejecutar pruebas y build. Confirmar que la salida de producción excluye los ejemplos y mantiene la portada operativa. CA-12 a CA-16.

## Evidencia

**14/12/2026 · Verificación técnica local completada.** Comandos desde [apps/web](../../apps/web/).

| Comprobación | Resultado |
| --- | --- |
| `npm ci --include=dev --offline` y `npm run build` | Instalación en una carpeta limpia usando la caché local. TypeScript y Vite terminaron correctamente. Los recursos JS y CSS coincidieron con los de la compilación habitual. |
| `npm test` | 9 de 9 pruebas en Chrome. [Suite de Playwright](../../apps/web/tests/design-system.spec.ts) con los archivos compilados en memoria. |
| CA-12 | Se simularon la espera, el éxito de la API con PostgreSQL en 503 y el reintento exitoso de ambos. |
| CA-13 y CA-14 | Se verificaron medidas y estados, validación, contador, teclado, selección con y sin tildes, importes con centavos y foco sin desplazamiento. |
| CA-15 | Paginación, detalle de fila, diálogo, panel y avisos. Se corrigió la pérdida de foco al cerrar con Escape y se volvió a probar. |
| CA-16 | Se recorrieron las cinco vistas a 360 y 1280 px. La tabla tiene desplazamiento propio en móvil. Se comprobó que el código y los datos de ejemplo quedan fuera de la compilación de producción. |

Para revisar el catálogo, arrancar `npm run dev` y abrir `/dev/design-system` en el origen indicado por Vite. Los datos son ficticios y se pueden restablecer.

La revisión visual de los ajustes D-09 con GAPSI sigue abierta. Las pruebas locales aíslan las solicitudes externas y usan la tipografía de respaldo si Roboto no está instalada. La comprobación publicada de la etapa 0 corresponde a la versión anterior. Esta entrega aún no se ha desplegado.
