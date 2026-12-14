# Registro de decisiones

**Estado** — Registro inicial. Las decisiones confirmadas provienen de las instrucciones del proyecto. Las propuestas de arquitectura podrán refinarse al revisar los documentos.

## Confirmado

| ID | Decisión | Efecto |
| --- | --- | --- |
| D-01 | Monorepo, SDD como método principal y Vibe Coding para iteraciones simples | Las especificaciones y tareas se versionan junto a las aplicaciones. |
| D-02 | React, TypeScript y Tailwind CSS con sistema de diseño | Los parámetros visuales se incorporarán desde Figma cuando los comparta el usuario. |
| D-03 | Node.js y PostgreSQL | El backend consulta la base alojada en Supabase. |
| D-04 | Vercel para la web, Render para la API y Supabase para PostgreSQL | Se gestionarán por MCP, con intervención manual solo cuando sea imprescindible. |
| D-05 | Google Workspace corporativo | Queda por concretar el dominio. |
| D-06 | El usuario difiere SCB-05 y excluye el límite de 20 días del Req 01. | La publicación es independiente de n8n y no tiene un plazo impuesto. El mecanismo de notificación queda abierto. |

## Preguntas abiertas

| ID | Pregunta | Documento afectado |
| --- | --- | --- |
| P-01 | ¿Basta una web adaptable? ¿Qué IR e instrumentos de GAPSI aplican? | [Alcance](requirements.md) |
| P-02 | ¿Qué muestra Inicio? ¿Qué dominio, cuentas y permisos se admiten? | [Funcional](functional-spec.md) |
| P-03 | ¿Qué se exige para guardar? ¿Cambian las secciones según tipo de servicio? ¿Cómo se elimina? | [Funcional](functional-spec.md) |
| P-04 | ¿Qué representa la fecha de cada responsable? ¿Qué identificadores son únicos? | [Reglas](business-rules.md) |
| P-05 | ¿Cada celda representa un día? ¿Qué fechas se muestran y cómo influyen los festivos? | [Reglas](business-rules.md) |
| P-06 | ¿Cómo se calculan Plan y Real, los códigos especiales y las tarifas históricas? ¿El presupuesto es independiente? | [Reglas](business-rules.md) |
| P-07 | El catálogo y el encabezado indican 15 eventos, pero el formulario enumera 16. ¿Se incluye Checklist Infra y en qué orden van DEV y SOL? | [Modelo](data-model.md) |
| P-08 | ¿Cómo completar Staff y Partners, relacionar tipos de empleado y tratar los dos festivos del mismo día? | [Modelo](data-model.md) |
| P-09 | Diferida por D-06. ¿Quién es el colaborador destinatario? ¿Cómo se configurará y activará n8n? ¿Qué ocurre si falla el envío? | [Integraciones](integrations.md) |

Al resolver una pregunta, conservar su ID, registrar la respuesta y el motivo, y actualizar la especificación y los criterios afectados.
