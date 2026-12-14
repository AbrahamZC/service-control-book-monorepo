# Especificación funcional

**Estado** — Etapas 5 a 7 según [D-17](decisions.md). Servicios usa la API autenticada y la base de prueba `scb_demo`.

## Acceso y navegación · SCB-01 y SCB-02

Solo las personas de Staff activo pueden acceder con Google Workspace y una identidad del dominio autorizado. Al ingresar, cada persona ve su nombre, el logo de GAPSI y el menú de dos niveles. Desde el menú puede abrir Inicio o Gestión de Servicios. Administración se expande para mostrar Catálogos y Días festivos. Las cuatro opciones inactivas se muestran sin abrir pantallas de gestión.

### Navegación y sesión · D-10, D-14 y D-15

El área privada espera la validación de la sesión. Si hace falta ingresar, la web conserva la ruta interna solicitada y abre el acceso público. Intenta el ingreso automático cuando Google lo permite y ofrece el botón oficial para elegir cuenta. El nombre de la cabecera procede de Staff. Un error de red permite reintentar. Si se deniega el acceso, la persona puede elegir otra cuenta sin conocer datos de otros colaboradores.

La sesión se restaura al recargar y se vuelve a comprobar al recuperar la pestaña. Al vencer el plazo se requiere una nueva validación. «Cerrar sesión» revoca la sesión de SCB y devuelve al acceso sin reiniciar el ingreso automático ni cerrar la cuenta de Google. Si el servidor no confirma la salida, la web informa del fallo y permite reintentar.

| URL | Destino y comportamiento |
| --- | --- |
| `/` | Inicio con bienvenida, enlace a Gestión de Servicios y comprobación manual de API y PostgreSQL. |
| `/login` | Acceso público sin menú lateral. Con sesión válida, vuelve al destino solicitado o a Inicio. |
| `/services` | Listado paginado de servicios vigentes. Permite consultar, crear, editar y solicitar una baja. |
| `/services?id=<UUID>` | Enlace de aviso. Tras validar la sesión abre el detalle del UUID solicitado. Un ID inválido muestra página no encontrada. |
| `/services/new` | Nuevo servicio con retorno al listado. |
| `/services/:id` | Consulta en modo de solo lectura, enlace a edición y retorno al listado. El identificador interno es independiente del ID de negocio. |
| `/services/:id/edit` | Edición con retorno al detalle. Una referencia inexistente o de baja en la demostración ofrece volver al listado. |
| Otras | Página no encontrada y enlace a Inicio. El catálogo de diseño solo está disponible en desarrollo. |

Se conserva el orden de [Req 01](sources/01-requerimientos.txt). Inicio y Gestión de Servicios se pueden abrir. Gestión de Staff y Gestión de Perfiles están deshabilitadas. Administración muestra u oculta Gestión de Catálogos y Gestión de Días festivos, ambas deshabilitadas. La opción activa sigue la URL, incluso al avanzar, retroceder o recargar.

En escritorio se puede contraer la barra a iconos y recuperar las etiquetas. Abrir Administración desde la barra contraída expande el menú. Por debajo de 1024 px se abre un panel izquierdo que se cierra al navegar, al pulsar Escape o al usar el botón de cierre. El foco vuelve al activador al cancelar y pasa al contenido al navegar.

Se conserva Inicio. P-01 y P-02 siguen abiertas para el alcance móvil adicional y los permisos del esquema institucional.

## Gestión de Servicios · SCB-03 y SCB-04

El listado muestra los servicios vigentes. Se puede crear con nombre y tipo, completar el resto después, consultar, editar y dar de baja de forma lógica. El ID de negocio es opcional y único, distingue mayúsculas y sigue reservado después de la baja.

| Sección | Información que presenta o permite capturar |
| --- | --- |
| Información básica | Nombre, tipo, anexo, ID de negocio, carpeta del servicio, liga de estatus y responsables con fecha y tipo de participación |
| Planificado | Costo en MXN, esfuerzo en horas y fechas de inicio y fin para cada hito |
| Equipo | Colaborador y perfil, tarifa de la asignación, ocupaciones diarias Plan y Real, costos por fila y totales |
| Bitácora | 15 eventos del catálogo en orden, con fecha y dos enlaces de evidencia por evento |

La fuente de campos es [Secciones del formulario](sources/03-secciones-del-form.txt). Las validaciones están en [reglas de negocio](business-rules.md).

Los permisos de [D-18](decisions.md) se aplican tanto al listado como al detalle de `scb_demo`. El usuario puede consultar todo servicio vigente. Editar y dar de baja solo aparecen para el creador, los responsables o quienes integran el equipo. Quitar un filtro nunca habilita acciones adicionales. Las altas usan el Staff de la sesión como creador. Se aplican [RN-17 y RN-18](business-rules.md).

### Comportamiento verificable · UI-02 a UI-05

- Mostrar progreso al cargar, una acción de reintento en caso de fallo y una invitación a crear el primer servicio si la lista está vacía. La baja requiere confirmar el nombre y conserva el registro oculto. Paginar en grupos de cinco. Ajustar la página si desaparece el último elemento.
- En Servicios, buscar por código de negocio completo con sesión activa. Mostrar los vigentes encontrados aunque queden fuera del periodo o de las personas seleccionadas. Al salir de la búsqueda, restituir el listado con sus filtros. No ampliar permisos (RN-17 y RN-19).
- Exportar desde el detalle e importar en Servicios en los dos [formatos de intercambio](intercambio.md). Validar antes de abrir el borrador y guardar solo por acción expresa. Si hay coincidencia de ID, elegir entre un alta sin ID o consultar la versión de la base descartando el archivo (D-25).
- Filtrar por personas y periodo. Al ingresar, seleccionar al usuario de Staff y el intervalo inclusivo desde tres meses antes hasta tres meses después de hoy. Admitir varias personas, combinar ambos filtros y permitir quitarlos por separado o juntos. Ofrecer limpiar filtros si no hay coincidencias. El detalle por enlace directo sigue exigiendo sesión y es independiente de estos filtros.
- Presentar las cuatro secciones como pestañas en todos los tipos de servicio. Aceptar enlaces HTTPS de cualquier sitio. Abrir las evidencias y enlaces del servicio en una pestaña aparte.
- Compartir el formulario entre alta, edición y consulta. Al pasar del detalle a edición conservar la pestaña elegida. Conservar el borrador al cambiar de sección. Al guardar, validar todas las secciones y enfocar el primer error. Tras un guardado válido, abrir el detalle. La consulta conserva los enlaces y la navegación entre fechas, sin controles de escritura.
- Al cancelar, navegar o volver atrás con cambios pendientes, permitir seguir editando o descartarlos. Ante una recarga con cambios usar el aviso del navegador.
- En alta y edición, ofrecer un icono de Google Drive dentro de Folder del servicio, Liga del estatus y los dos enlaces de cada evento. Elegir una carpeta para Folder o un archivo para los demás campos. Rellenar solo el campo de origen con la URL HTTPS, respetando su longitud. Cancelar, denegar permisos o fallar la integración conserva el valor anterior y la captura manual. Guardar sigue siendo explícito.
- Un responsable necesita persona, rol y fecha de asignación. Evitar repetir persona y rol o persona y perfil. Permitir hitos parciales y exigir fin igual o posterior al inicio si existen ambas fechas. Los eventos admiten fecha y enlaces independientes.
- Registrar un evento estampa el instante actual y permite modificar fecha, hora y evidencias. Si se guarda una primera evidencia sin marcar la hora, la API registra ese momento. Conservar la hora al editar enlaces posteriores. Al consultar, mostrar el desfase GMT local del instante. Las fechas previas sin hora conservan su día.
- En Equipo separar las filas diarias de Plan y Real. Permitir corregir y vaciar celdas. Mostrar los códigos especiales con el color definido en D-21 y en el sistema de diseño, tanto en consulta como en captura. Permitir desplazamiento horizontal continuo con festivos destacados. Las flechas desplazan suavemente un mes. Indicar el mes visible o ambos separados por un guion. Hoy centra y enfoca el día de Ciudad de México en el espacio libre junto a la columna fija. Partir de la primera ocupación, del primer inicio planificado o del mes actual. Mostrar tarifa fijada al asignar, costos por integrante y totales de todo el servicio aunque cambie la vista del calendario. La edición previsualiza RN-12 y la consulta muestra los importes calculados por la API.
- Tras guardar, volver a consultar el servicio desde la API. Si falla, mantener el borrador y permitir reintentar. Los ensayos automatizados se aíslan de Supabase. Conservar el login al navegar y volver al ingreso ante una sesión vencida.

Comprobar [CA-18 y CA-33 a CA-37](acceptance-criteria.md), los límites de [RN-01 a RN-12](business-rules.md) y la integridad de las relaciones del [modelo](data-model.md).

## Aviso de alta · SCB-05 · D-26

Un alta confirmada, incluida una copia importada, origina un aviso al creador. El enlace lleva al detalle, conserva el destino al pasar por el login y respeta los permisos de Staff. La indisponibilidad de n8n no modifica el resultado del alta. Consultar, editar o eliminar un servicio quedan fuera de ese evento. Véase [integraciones](integrations.md).
