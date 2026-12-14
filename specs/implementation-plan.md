# Plan de implementación del SCB

**Línea base · 14/12/2026 · D-08 y [ajuste D-17](decisions.md)**. El usuario pidió probar las pantallas sobre la base ya instalada. Las etapas 5 a 7 se trabajan juntas, con controles independientes para la interfaz, la API y la integración. El [índice de tareas](tasks.md) contiene el avance. Un cambio de alcance solicitado o una restricción técnica que obligue a modificar este plan se documenta primero en decisiones con motivo e impacto.

| Etapa | Entrega y dependencias | Cómo se comprueba |
| --- | --- | --- |
| 0. Preparación e infraestructura | Fuentes, SDD, monorepo, web, API y PostgreSQL con TLS. | CA-11 y CA-12. La portada publicada consulta los dos endpoints. |
| [1. Sistema de diseño](tasks/01-design-system.md) | Tokens de GAPSI, controles reutilizables y catálogo interactivo local. Conservar la comprobación de salud. | CA-13 a CA-16. Componentes operables con teclado, ejemplos adaptables y catálogo excluido de producción. |
| [2. Layout y navegación](tasks/02-layout-navigation.md) | Construir la estructura de aplicación sobre la etapa 1. Separar las áreas pública y privada, incorporar rutas, menú y cabecera. | CA-03. Recorrer destinos y verificar opciones inactivas. |
| [3. Base de datos](tasks/03-database.md) | Acordar el modelo de acceso y servicios. Crear esquema completo, relaciones, migraciones, datos iniciales y de prueba. | CA-17. Reconstruir una base de prueba y validar restricciones, relaciones y datos. |
| [4. Autenticación](tasks/04-authentication.md) | Integrar Workspace con usuarios, sesión y rutas protegidas sobre las etapas 2 y 3. | CA-01 y CA-02. Ingreso, restauración, denegación y cierre. |
| [5. Interfaces y formularios](tasks/05-interfaces.md) | Mantener Inicio y construir el listado paginado y las cuatro pestañas con datos de la API. | CA-18 y CA-33 a CA-36. Recorrer alta, consulta, edición y baja desde la web. |
| [6. Backend y CRUD](tasks/06-backend-crud.md) | En paralelo con 5, implementar consultas auxiliares y operaciones transaccionales sobre el esquema de 3 y la protección de 4. | CA-04 a CA-07, CA-19. Pruebas directas de API, permisos y cálculos. |
| [7. Integración](tasks/07-integration.md) | Conectar sesión, web y API a `scb_demo` en la misma entrega, respetando la instalación existente. | CA-04 a CA-07 y CA-37 desde el navegador, con lectura tras recargar y manejo de fallos. Distinguir el ensayo local de la prueba publicada. |
| [8. Pruebas y refinamiento](tasks/08-testing.md) | Regresión, accesibilidad, revisión visual y verificación del recorrido publicado. | CA-10 y todos los criterios vigentes. Conservar evidencia y limitaciones. |
| [9. Automatización n8n](tasks/09-n8n.md) | Diferida por D-06. Retomar solo por indicación del usuario tras integrar el alta. | CA-08 y CA-09 cuando se reactive SCB-05. |

## Ejecución

1. Revisar el requisito y los [criterios de aceptación](acceptance-criteria.md) de la tarea. Resolver las preguntas que cambien su comportamiento antes de implementarla. Las demás siguen abiertas.
2. Actualizar primero la especificación afectada. Implementar y probar el cambio en la misma etapa. Los refinamientos visuales simples conservan el contrato aprobado.
3. Anotar resultado, comprobación y pendientes en la ficha de etapa. Las pruebas locales, la validación remota y la aprobación de diseño son evidencias distintas.
4. Publicar incrementalmente cuando corresponda. La infraestructura de la etapa 0 se reutiliza durante el desarrollo. La etapa 8 verifica el producto integrado.

Las rutas, tablas y librerías propuestas en las fichas orientan la revisión de cada etapa. Cualquier decisión abierta mantiene su identificador P en el registro. El calendario, las tarifas y el número de eventos de bitácora se acuerdan antes de fijar el esquema relacionado.
