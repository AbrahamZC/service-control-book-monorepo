# SCB · Instrucciones para agentes

Este repositorio pertenece al proyecto SCB de GAPSI. Trabaja en español para la documentación y conserva los nombres de negocio de las fuentes.

## Flujo de trabajo

1. Lee [README.md](README.md), el [plan estable](specs/implementation-plan.md), la etapa activa en [specs/tasks.md](specs/tasks.md), su lista de tareas y las decisiones y especificaciones afectadas.
2. Para cambios funcionales, define antes el comportamiento esperado, las reglas y un criterio que pueda verificarse. Vincula la tarea al requisito correspondiente.
3. Si dos fuentes difieren, registra la pregunta en [specs/decisions.md](specs/decisions.md). Distingue lo propuesto de lo confirmado. Conserva el texto de [las fuentes](specs/sources/).
4. En iteraciones simples de Vibe Coding, como ajustar el espaciado de una pantalla, aplica y comprueba el cambio directamente. Si cambia el comportamiento, un contrato o una regla, actualiza primero la especificación correspondiente.
5. Al cerrar una tarea, actualiza su casilla y registra evidencias reproducibles y pendientes en la ficha de etapa. Actualiza el índice al cambiar de etapa. No marques una verificación remota como completada a partir de una prueba local.

Mantén estable el plan. Modifícalo solo por un cambio de alcance solicitado o una necesidad técnica demostrable. Antes de hacerlo registra el motivo, el impacto y la alternativa elegida en [decisiones](specs/decisions.md). Los avances diarios y ajustes de presentación van en las tareas. Implementa la etapa solicitada y conserva las preguntas sin resolver para la etapa en que afecten al trabajo.

## Convenciones

- Sigue [la arquitectura](specs/architecture.md). Mantén las reglas de negocio en la API, los componentes reutilizables en el sistema de diseño de la web y las pantallas en su funcionalidad.
- Usa los parámetros de Figma que aporte el usuario. Identifica valores faltantes sin presentarlos como oficiales.
- Respeta los entornos de [integraciones](specs/integrations.md). Vercel y Render despliegan desde Git. El MCP personal de Supabase no corresponde al proyecto institucional. n8n está diferido.
- Mantén claves, tokens, credenciales y exportaciones con datos privados fuera del repositorio.
