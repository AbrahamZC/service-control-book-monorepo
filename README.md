# Service Control Book · GAPSI

Para verificar los controles y el botón de conexión, ejecutar `npm test` desde `apps/web`. La [suite de Playwright](apps/web/tests/design-system.spec.ts) usa Chrome en Windows. En otros sistemas se puede instalar el navegador con `npx playwright install chromium`. Vite compila las dos variantes en memoria. Las respuestas de la API se simulan y el catálogo se comprueba a 360 y 1280 px.

Aplicación web para registrar servicios de GAPSI, asignar responsables y equipos, comparar planificación y ejecución, y conservar evidencias. La notificación por correo mediante n8n queda diferida.

El [plan de implementación](specs/implementation-plan.md) define el orden de las entregas. Consulta [tareas](specs/tasks.md) para ver la etapa activa, las comprobaciones y las decisiones pendientes. La portada permite comprobar la API y PostgreSQL.

## Ejecución de la web

Desde `apps/web`, con Node.js 22.18 o compatible, ejecutar `npm ci --include=dev` y `npm run dev`. Para comprobar la compilación de producción, ejecutar `npm run build` y después `npm run preview`.

Para revisar el [sistema de diseño](specs/design-system.md), abrir la ruta `/dev/design-system` en la dirección local que imprime Vite. Los ejemplos funcionan sin credenciales ni backend. La comprobación de salud de la portada usa `VITE_API_URL` y requiere que la API permita el origen de la web.

En Vercel seleccionar Vite y la raíz del repositorio (`./`). El archivo [vercel.json](vercel.json) configura la instalación, la compilación y la salida en `apps/web/dist`.

## Mapa del monorepo

| Carpeta | Contenido | Destino previsto |
| --- | --- | --- |
| [apps/web](apps/web/) | React, TypeScript, Tailwind CSS y sistema de diseño | Vercel |
| [apps/api](apps/api/) | API Node.js con TypeScript, migraciones y datos iniciales | Render y PostgreSQL en Supabase |
| [n8n](n8n/) | Espacio para el flujo de correo, si se versiona su exportación | n8n |
| [specs](specs/) | Fuentes, especificaciones, decisiones y tareas | Repositorio |

## Revisión de especificaciones

Empezar por [requerimientos](specs/requirements.md). Los documentos distinguen lo solicitado de las propuestas y las preguntas abiertas. El [registro de decisiones](specs/decisions.md) recoge las respuestas que afectan a varios documentos.

| Orden | Documento | Pregunta que resuelve |
| --- | --- | --- |
| 1 | [Requerimientos](specs/requirements.md) | ¿Qué incluye la entrega y de dónde sale cada requisito? |
| 2 | [Especificación funcional](specs/functional-spec.md) | ¿Qué podrá hacer el usuario en cada pantalla? |
| 3 | [Reglas de negocio](specs/business-rules.md) | ¿Qué se valida y cómo se calculan los costos? |
| 4 | [Arquitectura](specs/architecture.md) | ¿Dónde se implementa cada responsabilidad? |
| 5 | [Modelo de datos](specs/data-model.md) | ¿Qué información se conserva y cómo se relaciona? |
| 6 | [Contratos de API](specs/api-contracts.md) | ¿Qué intercambian la web y la API? |
| 7 | [Sistema de diseño](specs/design-system.md) | ¿Cómo se traducen las definiciones de Figma a componentes? |
| 8 | [Integraciones](specs/integrations.md) | ¿Cómo se conectan Workspace, n8n y las plataformas de despliegue? |
| 9 | [Criterios de aceptación](specs/acceptance-criteria.md) | ¿Cómo se comprueba cada resultado? |
| 10 | [Plan de implementación](specs/implementation-plan.md) | ¿En qué orden se entrega el trabajo? |

Consultar [tareas](specs/tasks.md) para conocer el avance y [AGENTS.md](AGENTS.md) para las pautas de trabajo con IA.
