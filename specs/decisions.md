# Registro de decisiones

Las decisiones siguientes guían el [plan estable](implementation-plan.md). Conservar el historial y referenciar la decisión anterior cuando una nueva la sustituya.

## Confirmado

| ID | Decisión | Efecto |
| --- | --- | --- |
| D-01 | Monorepo, SDD como método principal y Vibe Coding para iteraciones simples | Las especificaciones y tareas se versionan junto a las aplicaciones. |
| D-02 | React, TypeScript y Tailwind CSS con sistema de diseño | Los valores de Figma ya inspeccionados y los ajustes propios se distinguen en [sistema de diseño](design-system.md). |
| D-03 | Node.js y PostgreSQL | El backend consulta la base alojada en Supabase. |
| D-04 | Vercel para la web, Render para la API y Supabase para PostgreSQL | La estrategia inicial de MCP se ajustó en D-07. |
| D-05 | Google Workspace corporativo. El 14/12/2026 el usuario confirmó el dominio `grupoasesores.com.mx` para P-02. | La API debe verificar la pertenencia al dominio y el vínculo con Staff activo. Ver D-14. |
| D-06 | El usuario difiere SCB-05 y excluye el límite de 20 días del Req 01. | La publicación es independiente de n8n y no tiene un plazo impuesto. El mecanismo de notificación queda abierto. |
| D-07 | El entorno institucional de SCB queda separado del MCP personal de Supabase. | Se comprobó el acceso desde la web mediante la API en Render y PostgreSQL con TLS. Se mantienen los despliegues por Git y las migraciones versionadas. |
| D-08 | El 14/12/2026 se separó la preparación técnica del desarrollo funcional a solicitud del usuario. | El plan anterior agrupaba acceso y navegación e incluía la publicación al final. La infraestructura ya funciona. El desarrollo comienza con componentes, continúa con navegación y mantiene los datos simulados separados del CRUD real. Cambiar la secuencia únicamente por necesidad justificada. |
| D-09 | Decisión técnica de etapa 1. Usar controles web nativos cuando cubran la interacción, Lucide para iconos y un catálogo propio disponible solo en desarrollo. | Se evita una segunda biblioteca de estilos. El formulario centraliza etiqueta, ayuda y error. Los valores complementarios se documentan aparte de Figma. |
| D-10 | Etapa 2. Usar React Router en modo declarativo con historial del navegador, layouts anidados y reescritura de Vercel hacia `/index.html`. Incorporar el [logo entregado](../apps/web/src/assets/logo-gapsi.png). | Las rutas admiten navegación y recarga directa. Los destinos muestran la estructura provisional. Siguen abiertas P-01 y P-02 sobre alcance móvil, contenido definitivo de Inicio y acceso. |
| D-11 | Etapa 3. Mantener las tablas del SCB en el esquema privado `scb` de PostgreSQL y las migraciones SQL en la API. Ensayar el mismo SQL con PGlite en memoria y conservar la demostración en una base local separada. | La instalación base solo contiene estructura y catálogos estables. El despliegue de la API y las consultas de salud siguen sin ejecutar migraciones. |
| D-12 | El 14/12/2026 el usuario decidió dejar pendiente la instalación institucional de la etapa 3. | DB-05 permanece abierta. La comprobación local es independiente. La migración remota requerirá una ejecución explícita con credenciales de migración separadas de las de la API y verificación en el proyecto correcto. |
| D-13 | El 14/12/2026 el usuario solicita Prisma en la etapa 3 para crear tablas y cargar datos también en PostgreSQL real. | Se integra Prisma Client en la API, Prisma Migrate para el despliegue y Prisma Studio para inspección. Se preservan las restricciones SQL y se separan explícitamente migración, carga ficticia y reconstrucción. El arranque y la compilación de Render no ejecutan estas operaciones. Se elige `scb_demo` para las pruebas en Supabase. Solo se permite reconstruir la copia local. D-12 sigue vigente para `scb`. |
| D-14 | Etapa 4 · P-02. El usuario confirma Staff activo previamente registrado y sesión de siete días. Informa que creó el cliente siguiendo la opción Internal y configuró los entornos. | No crear Staff al entrar ni exigir servicios. Comprobar el dominio en la API independientemente de la audiencia de Google. Las pruebas reales de Google y la publicación son verificaciones independientes. Omitir el conector personal de Render para este proyecto. |
| D-15 | Decisión técnica. Sesión opaca con vencimiento fijo y huella en PostgreSQL. Usar `/api` bajo el origen de la web mediante Vite y la reescritura de Vercel a Render. | La cookie queda fuera del alcance de JavaScript y funciona sin cookies de terceros. Verificar el origen de los POST y el desafío del navegador ligado al token de Google. Revocar al salir y evitar el reingreso automático tras el cierre. |
| D-16 | Etapa 5 · Ajuste técnico de D-10 para UI-05. Usar el enrutador de datos de React Router con las rutas e historial actuales. | El bloqueo de navegación de formularios con cambios cubre también los botones Atrás y Adelante. Las recargas usan el aviso nativo. Se conserva la validación de sesión antes de montar Servicios. |

## Decisiones de negocio de la etapa 3 · 14/12/2026

| ID | Acuerdo con el usuario | Consecuencia |
| --- | --- | --- |
| P-02 y P-08 | Solo se admite acceso de personas de Staff. | La cuenta de Google requiere una referencia única a Staff. El dominio por sí solo es insuficiente. |
| P-03 | Solo nombre y tipo obligatorios para crear. Se permite completar después y se aplica baja lógica. | Se conservan las relaciones, el ID y las evidencias. |
| P-04 | ID de negocio único cuando existe. Una persona puede tener varios roles y perfiles. La fecha del responsable corresponde a su asignación. | Se distingue el ID del formulario de la clave interna. |
| P-05 y P-06 | Una celda por día y modalidad Plan o Real. Tarifa fija por asignación. Códigos especiales sin costo y presupuesto independiente. | Las tarifas nuevas no modifican asignaciones anteriores. |
| P-07 | Prevalecen los 15 eventos del catálogo. Se excluye Checklist Infra. DEV ocupa la posición 8 y SOL la 9. | Así se resuelve la discrepancia con las 16 filas del formulario. Las fuentes se conservan. |
| P-08 | Conservar ambos festivos del 04/07/2026 en los ejemplos. | Se distinguen por fecha y descripción. Los vínculos de prueba entre Staff, partner y tipo de empleado son ficticios. |

## Acuerdos de la etapa 5 · 14/12/2026

| ID | Acuerdo y motivo | Efecto |
| --- | --- | --- |
| D-17 | El usuario solicita aprovechar los registros de `scb_demo` y probar creación y eliminación sobre la base ya instalada. Autoriza ajustar el plan. Sustituye la simulación de D-08 en la aplicación. | Se adelantan el CRUD y la conexión de las etapas 6 y 7 para entregar un recorrido completo con la 5. Las tres fichas mantienen sus identificadores, verificaciones y pendientes. Solo los ensayos automatizados usan bases aisladas y respuestas de prueba. No se reinicia ni se vuelve a sembrar Supabase. D-12 sigue vigente para `scb`. |
| P-02 | El usuario mantiene Inicio con bienvenida, acceso a Gestión de Servicios y prueba de conexión. Al revisar el acceso amplió la decisión inicial de solo paginar. | Dos filtros para el listado paginado. Personas con selección múltiple y usuario actual por defecto, y fechas desde tres meses antes hasta tres meses después de hoy. Se pueden quitar para consultar los demás servicios. El detalle admite un enlace directo con sesión. |
| P-03 | Todos los tipos comparten las cuatro pestañas. Se admiten enlaces HTTPS de cualquier sitio. | Carpeta, estatus, correo y video admiten direcciones HTTPS. El usuario puede abrirlas desde la consulta. |
| P-05 | El usuario elige tres meses consecutivos con desplazamiento horizontal y festivos destacados. | Cada día sigue siendo editable de manera independiente. Mostrar las dos celebraciones coincidentes. |
| D-18 · P-02 | En `scb_demo` el usuario autoriza consultar y crear a todo Staff activo. Solo creador, responsables e integrantes del equipo pueden editar y dar de baja. | Las comprobaciones se hacen sobre las relaciones guardadas en la API. Se añade la migración 005 con el creador opcional para registros históricos. No se atribuyen los ejemplos a un usuario real. |
| P-02 · Filtros | El filtro por persona incluye al creador, los responsables y el equipo. Para fechas el usuario elige primer inicio o último fin de hitos y, sin fechas, el día de creación. | Una coincidencia de persona y una de fecha bastan. El intervalo incluye ambos extremos. Los filtros se pueden borrar y no otorgan permisos. |

## Seguimiento de la entrega · 14/12/2026

**D-19 · Actualización solicitada por el usuario.** El título de `cc43a27` menciona la etapa 5, aunque también se entregaron el backend de la 6 y la integración local de la 7. El plan agrupa la entrega por resultado y conserva los números de etapa para enlazar las pruebas existentes. INT-05 concentra la verificación publicada. QA-03 reutilizará esa evidencia y repetirá los recorridos afectados por correcciones. Se mantiene el alcance de D-17 y D-18.

**D-20 · Refinamiento de Equipo.** A pedido del usuario, sustituir la ventana fija de P-05 por desplazamiento continuo con flechas mensuales y acceso a Hoy. Conservar los festivos, los importes y los filtros del listado. P-10 se resuelve en D-21.

**D-21 · P-10 resuelta por el usuario.** Conservar una cantidad de horas o un código especial por celda, según RN-06, RN-11 y RN-12. Las iniciales C, V, I, A y F indican colores para los códigos existentes COM, VAC, INC, AUS y FES. No cambia el cálculo ni el catálogo.

**D-22 · Continuidad de edición y vínculos.** Al pulsar Editar servicio se conserva la pestaña. El usuario solicita Google Picker opcional en los enlaces de alta y edición. Para Folder se selecciona una carpeta y para estatus y evidencias un archivo de Drive. Se conserva la captura libre HTTPS de P-03. La web solicita acceso por archivo al elegir y solo envía a SCB la URL. El login y el esquema no cambian.

**D-23 · Ampliación solicitada en etapa 8.** Incorporar búsqueda por código, instantes de Bitácora e intercambio de servicios en JSON y Excel. Requiere migración aditiva 006 y ajustes de API y web. Conservar el día histórico sin inventar una hora. Se interpreta «local» como la zona del navegador que consulta, según el ejemplo Perú y México. Buscar por ID de negocio exacto sin filtros ni ampliación de permisos.

**D-24 · Formato de intercambio.** Versión 1 en [intercambio](intercambio.md). El libro adapta la captura con un calendario horizontal, secciones de tamaño variable y celdas importables. Procesar el archivo en el navegador y validar de nuevo en la API al guardar. Evitar depender de servicios externos para leer archivos del usuario.

**D-25 · Importación y registro confirmados por el usuario.** La carga siempre prepara un alta. Si existe el ID, ofrecer crear sin ID o descartar el archivo y consultar la versión de la base. Si está de baja, solo se puede crear sin ID. Registrar un evento toma la fecha y hora actual. Se puede corregir después.

**D-26 · Reactivación de SCB-05 y resolución de P-09.** El usuario solicita habilitar el aviso de alta mediante un webhook de n8n. Corrección expresa de Req 02 y D-06 para esta entrega. SCB envía exclusivamente el correo del creador según su sesión de Staff. Si hacen falta destinatarios fijos, el usuario los configurará en n8n. Mantener intactas las fuentes y la decisión sobre el plazo de 20 días.

**D-27 · Entrega y retorno.** Para conservar la arquitectura actual, el proceso de la API hace un POST HTTPS después de confirmar la transacción. Los fallos transitorios tienen dos reintentos acotados en memoria con el mismo identificador. No se agrega otra base ni un proceso de colas. La entrega puede quedar pendiente si el proceso se interrumpe. n8n debe deduplicar y gestionar los fallos de correo. Usar el origen configurado de la web con `/services?id=<UUID>` y reutilizar la sesión y el retorno al detalle.

**D-28 · Contenido del correo y cierre de la etapa 9.** El primer aviso de D-26 y D-27 identificaba el servicio por su UUID y enlace. Para reconocerlo desde el correo, la API añade el nombre y código guardados, la etiqueta del tipo, el nombre del creador de Staff y el instante de alta de PostgreSQL. Gmail en n8n usa el nombre en el asunto y los datos del alta en la [plantilla HTML](../n8n/servicio-creado.html). Se conservan el evento original y la regla de destinatarios. La ampliación no requiere otra migración. El usuario confirmó el funcionamiento en producción, incluido el envío automático. Se registra el cierre funcional en las etapas 7 a 9, con la [evidencia de correo](tasks/09-n8n.md) separada de las pruebas locales.

## Preguntas abiertas

| ID | Pregunta | Documento afectado |
| --- | --- | --- |
| P-01 | ¿Basta una web adaptable? ¿Qué IR e instrumentos de GAPSI aplican? | [Alcance](requirements.md) |
| P-02 | ¿Qué relaciones permitirán consultar, editar y dar de baja cada servicio en la base institucional `scb`? | [Funcional](functional-spec.md) |
| P-08 | El usuario autorizó dos personas de Staff para la demostración, desarrollador y revisor. ¿Qué otros datos reales de Staff, partners y perfiles se autorizará cargar? | [Modelo](data-model.md) |

Al resolver una pregunta, conservar su ID, registrar la respuesta y el motivo, y actualizar la especificación y los criterios afectados.
