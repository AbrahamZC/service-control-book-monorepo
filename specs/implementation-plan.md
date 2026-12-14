# Plan de implementación

**Estado** — Orden propuesto. La única etapa iniciada es la preparación. El seguimiento de acciones concretas queda en [tareas](tasks.md).

| Etapa | Alcance | Comprobación prevista |
| --- | --- | --- |
| 0. Preparación | Revisar fuentes, alcance, reglas, arquitectura, diseño, datos, contratos e integraciones | Cada requisito tiene un criterio y se distinguen las decisiones pendientes. |
| 1. Base y acceso | Preparar las dos aplicaciones, conectar PostgreSQL, incorporar los primeros tokens y resolver acceso y navegación | CA-01 a CA-03 |
| 2. Servicios | Incorporar datos iniciales, listado, alta, consulta, edición y eliminación con información básica | CA-04 a CA-06 para los campos iniciales |
| 3. Formulario completo | Integrar planificación, equipo, costos y bitácora en el mismo flujo | Repetir CA-04 a CA-06 para todas las secciones y completar CA-07 con las reglas acordadas. |
| 4. Publicación | Configurar entornos por MCP y comprobar el recorrido completo en el dominio provisional | CA-10 y repetición de los escenarios críticos |

Los códigos CA se definen en [criterios de aceptación](acceptance-criteria.md). SCB-05 y sus pruebas CA-08 y CA-09 quedan para una etapa posterior según [D-06](decisions.md).
