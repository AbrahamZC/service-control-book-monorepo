# Service Control Book · GAPSI

Aplicación web para registrar servicios de GAPSI, asignar responsables y equipos, comparar planificación y ejecución, y conservar evidencias. La notificación por correo mediante n8n queda diferida.

El [plan de implementación](specs/implementation-plan.md) define el orden de las entregas. Consulta [tareas](specs/tasks.md) para ver la etapa activa, las comprobaciones y las decisiones pendientes. Inicio permite abrir Gestión de Servicios y comprobar la API y PostgreSQL.

## Ejecución de la web

Desde `apps/web`, con Node.js 22.18 o compatible, ejecutar `npm ci --include=dev` y `npm run dev`. Para comprobar la compilación de producción, ejecutar `npm run build` y después `npm run preview`.

En Inicio se puede contraer el menú, desplegar Administración y navegar a Servicios. En móvil se abre el panel con el botón de la cabecera. Las [rutas de acceso y Servicios](specs/functional-spec.md) presentan la estructura provisional. Los datos y el acceso real se integrarán en las etapas correspondientes.

En desarrollo, abrir **Sistema de diseño** al final del menú o ir a `/dev/design-system`. El [catálogo](specs/design-system.md) funciona sin credenciales ni backend. El botón «Ir a Inicio» permite volver a la aplicación. Para comprobar la conexión, la web debe tener `VITE_API_URL` y la API debe admitir su origen. Consultar [integraciones](specs/integrations.md).

Para ejecutar las pruebas de [navegación](apps/web/tests/navigation.spec.ts) y [componentes](apps/web/tests/design-system.spec.ts), usar `npm test` desde `apps/web`. Playwright usa Chrome en Windows. En otros sistemas se puede instalar el navegador con `npx playwright install chromium`. Se compilan las variantes con y sin catálogo en memoria y se simulan las respuestas de la API.

En Vercel seleccionar Vite y la raíz del repositorio (`./`). El archivo [vercel.json](vercel.json) configura la instalación, la compilación y la salida en `apps/web/dist`.

## API y base de datos local

Desde [apps/api](apps/api/) con Node.js 22, instalar con `npm ci --include=dev`. Las pruebas y la demostración local usan PostgreSQL con PGlite. Funcionan sin credenciales de Supabase.

| Comando | Resultado |
| --- | --- |
| `npm test` | Compila TypeScript y ejecuta las pruebas de salud y de base de datos. |
| `npm run db:test` | Prueba las migraciones, los permisos y los datos en memoria. |
| `npm run db:demo` | Crea o abre una base local excluida de Git, carga diez servicios ficticios y muestra el resumen. Se puede repetir. |
| `npm run db:sql` | Genera `dist/scb-install.sql` con esquema, permisos y catálogos. Excluye las muestras. |
| `npm run build` y `npm start` | Inicia la API de salud con la [configuración de servidor](specs/integrations.md). El arranque no migra la base. |

La [ficha de la etapa 3](specs/tasks/03-database.md) distingue la verificación local de la instalación institucional pendiente. El acceso y el CRUD se integrarán en sus etapas.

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
