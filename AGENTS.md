# SCB · Instrucciones para agentes

Este repositorio pertenece al proyecto SCB de GAPSI. Trabaja en español para la documentación y conserva los nombres de negocio de las fuentes.

## Flujo de trabajo

1. Lee [README.md](README.md), la tarea en [specs/tasks.md](specs/tasks.md), las decisiones relevantes y la especificación afectada.
2. Para cambios funcionales, define antes el comportamiento esperado, las reglas y un criterio que pueda verificarse. Vincula la tarea al requisito correspondiente.
3. Si dos fuentes difieren, registra la pregunta en [specs/decisions.md](specs/decisions.md). Distingue lo propuesto de lo confirmado. Conserva el texto de [las fuentes](specs/sources/).
4. En iteraciones simples de Vibe Coding, como ajustar el espaciado de una pantalla, aplica y comprueba el cambio directamente. Si cambia el comportamiento, un contrato o una regla, actualiza primero la especificación correspondiente.
5. Al cerrar una tarea, registra qué se verificó y qué sigue pendiente. Mantén los documentos relacionados coherentes sin duplicar reglas.

La fase actual abarca documentación y estructura. La implementación empezará cuando el usuario la solicite.

## Convenciones

- Sigue [la arquitectura](specs/architecture.md). Mantén las reglas de negocio en la API, los componentes reutilizables en el sistema de diseño de la web y las pantallas en su funcionalidad.
- Usa los parámetros de Figma que aporte el usuario. Identifica valores faltantes sin presentarlos como oficiales.
- Gestiona Vercel, Render y Supabase mediante MCP cuando corresponda desplegar. Recurre a pasos manuales solo si son imprescindibles. El método para gestionar n8n sigue pendiente.
- Mantén claves, tokens, credenciales y exportaciones con datos privados fuera del repositorio.
