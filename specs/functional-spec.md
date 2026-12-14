# Especificación funcional

**Estado** — Borrador. Se revisará después del [alcance](requirements.md).

## Acceso y navegación · SCB-01 y SCB-02

Solo las personas de Staff activo pueden acceder con Google Workspace y una identidad del dominio autorizado. Al ingresar, cada persona ve su nombre, el logo de GAPSI y el menú de dos niveles. Desde el menú puede abrir Inicio o Gestión de Servicios. Administración se expande para mostrar Catálogos y Días festivos. Las cuatro opciones inactivas se muestran sin abrir pantallas de gestión.

### Navegación y sesión · D-10, D-14 y D-15

El área privada espera la validación de la sesión. Si hace falta ingresar, la web conserva la ruta interna solicitada y abre el acceso público. Intenta el ingreso automático cuando Google lo permite y ofrece el botón oficial para elegir cuenta. El nombre de la cabecera procede de Staff. Un error de red permite reintentar. Si se deniega el acceso, la persona puede elegir otra cuenta sin conocer datos de otros colaboradores.

La sesión se restaura al recargar y se vuelve a comprobar al recuperar la pestaña. Al vencer el plazo se requiere una nueva validación. «Cerrar sesión» revoca la sesión de SCB y devuelve al acceso sin reiniciar el ingreso automático ni cerrar la cuenta de Google. Si el servidor no confirma la salida, la web informa del fallo y permite reintentar.

| URL | Destino y comportamiento provisional |
| --- | --- |
| `/` | Inicio con bienvenida, enlace a Gestión de Servicios y comprobación manual de API y PostgreSQL. |
| `/login` | Acceso público sin menú lateral. Con sesión válida, vuelve al destino solicitado o a Inicio. |
| `/services` | Gestión de Servicios con acceso a la ruta de alta. El listado se implementa en la etapa 5. |
| `/services/new` | Nuevo servicio con retorno al listado. |
| `/services/:id` | Detalle con el identificador de la URL, enlace a edición y retorno al listado. |
| `/services/:id/edit` | Edición con retorno al detalle. Estas rutas no certifican la existencia de un registro. |
| Otras | Página no encontrada y enlace a Inicio. El catálogo de diseño solo está disponible en desarrollo. |

Se conserva el orden de [Req 01](sources/01-requerimientos.txt). Inicio y Gestión de Servicios se pueden abrir. Gestión de Staff y Gestión de Perfiles están deshabilitadas. Administración muestra u oculta Gestión de Catálogos y Gestión de Días festivos, ambas deshabilitadas. La opción activa sigue la URL, incluso al avanzar, retroceder o recargar.

En escritorio se puede contraer la barra a iconos y recuperar las etiquetas. Abrir Administración desde la barra contraída expande el menú. Por debajo de 1024 px se abre un panel izquierdo que se cierra al navegar, al pulsar Escape o al usar el botón de cierre. El foco vuelve al activador al cancelar y pasa al contenido al navegar.

P-01 y P-02 siguen abiertas. El contenido definitivo de Inicio, el alcance móvil y las políticas de acceso se resolverán en sus etapas.

## Gestión de Servicios · SCB-03 y SCB-04

El listado mostrará los servicios vigentes. Se podrá crear con nombre y tipo, completar el resto después, consultar, editar y dar de baja de forma lógica. El ID de negocio es opcional y único.

| Sección | Información que presenta o permite capturar |
| --- | --- |
| Información básica | Nombre, tipo, anexo, ID de negocio, carpeta del servicio, liga de estatus y responsables con fecha y tipo de participación |
| Planificado | Costo en MXN, esfuerzo en horas y fechas de inicio y fin para cada hito |
| Equipo | Colaborador y perfil, tarifa de la asignación, ocupaciones diarias Plan y Real, costos por fila y totales |
| Bitácora | 15 eventos del catálogo en orden, con fecha y dos enlaces de evidencia por evento |

La fuente de campos es [Secciones del formulario](sources/03-secciones-del-form.txt). Las validaciones están en [reglas de negocio](business-rules.md).

Se admite el guardado parcial. Se validan los datos proporcionados en cada guardado. Sigue pendiente definir los estados de carga, error y ausencia de resultados.

## Aviso de alta · SCB-05 (diferido por D-06)

La creación de un servicio origina el aviso por correo. Consultar, editar o eliminar un servicio quedan fuera de ese evento. Véase [integraciones](integrations.md).
