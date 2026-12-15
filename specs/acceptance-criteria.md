# Criterios de aceptación

Los resultados de ejecución se registran en [tareas](tasks.md) y sus fichas. Un escenario describe el comportamiento esperado.

| ID | Requisito | Condición y acción | Resultado observable |
| --- | --- | --- | --- |
| CA-01 | SCB-01 | Una persona activa de Staff entra con una cuenta de Google Workspace de `grupoasesores.com.mx` y vuelve con sesión vigente. | Accede al área autenticada, ve su nombre en la cabecera y al volver conserva la sesión. |
| CA-02 | SCB-01 | Google no acredita la pertenencia al dominio, aunque el correo termine en `@grupoasesores.com.mx`, o la persona no figura en Staff activo. | La API rechaza el inicio de sesión y protege los datos de servicios. |
| CA-03 | SCB-02 | El usuario contrae y expande el menú y abre Administración. | Ve el logo de GAPSI, puede navegar a Inicio y Gestión de Servicios y reconoce el destino activo. Las cuatro opciones inactivas se muestran sin abrir módulos. |
| CA-04 | SCB-03 | Se crea un servicio con datos válidos y se vuelve a consultar. | Se encuentra el servicio en el listado y el detalle conserva los datos registrados. |
| CA-05 | SCB-03 | Se modifica un servicio y se abre de nuevo. | El mismo registro refleja los cambios y mantiene la información no modificada. |
| CA-06 | SCB-03 | Se da de baja un servicio. | Deja de aparecer en los servicios vigentes y conserva sus relaciones e ID. |
| CA-07 | SCB-04 | Se registra una ocupación de 1, 24 o VAC y después se intenta registrar 25. | Se aceptan los valores permitidos y se rechaza 25. |
| CA-08 | SCB-05 | Crear servicios con y sin código y editar uno de ellos. | Solo el creador recibe un aviso por alta según D-26. El asunto muestra el nombre del servicio y el correo presenta código opcional, tipo del catálogo, nombre de Staff, fecha de alta y enlace al detalle. Ninguna expresión de la plantilla queda visible. La edición no genera otro aviso. |
| CA-09 | SCB-05 | La creación falla antes de persistir el servicio. | No se envía un aviso de alta. |
| CA-10 | SCB-06 | Se accede al dominio provisional. | Se puede acceder con una cuenta autorizada y consultar servicios desde la web publicada. |
| CA-11 | SCB-06 | Se consulta la API con y sin conexión a PostgreSQL. | /health responde 200 incluso sin base. /health/db devuelve 200 solo tras una consulta exitosa y 503 si falta conexión o falla. Ninguna respuesta expone credenciales. |
| CA-12 | SCB-06 | Se pulsa Comprobar conexión desde el origen autorizado. | Se muestra el progreso y luego cada resultado por separado. Un 503 de la base conserva el éxito de la API. Se permite reintentar. |
| CA-13 | SCB-02 y SCB-03 | Se comparan tokens y controles del catálogo con el [sistema de diseño](design-system.md). | El campo mide 40 px y su borde cambia sin mover el contenido. Las acciones principales miden 48 px. Un botón ocupado o deshabilitado impide el doble envío. |
| CA-14 | SCB-03 y SCB-04 | Se editan campos y se busca una opción con teclado. | Hay etiqueta accesible, foco visible, contador y error asociado cuando corresponde. Las flechas y Enter seleccionan, Escape cierra. El importe se presenta en MXN y puede editarse sin perder centavos. |
| CA-15 | SCB-02 y SCB-03 | Se recorre una tabla y se abren avisos, paneles y diálogos. | La paginación respeta sus límites. Escape cierra la superficie modal, el foco regresa al origen y los avisos se pueden descartar. |
| CA-16 | SCB-02 y SCB-06 | Se compara el catálogo en móvil y escritorio y se compila para producción. | La página se ajusta al ancho, las tablas tienen desplazamiento propio y los ejemplos se excluyen del paquete productivo. |
| CA-17 | SCB-01, SCB-03 y SCB-04 | Se reconstruye el esquema en una base de prueba y se repite la carga inicial. | Las referencias son válidas, no se duplican registros y los datos ficticios permanecen aislados de producción. |
| CA-18 | SCB-03 | Se recorren alta, consulta y edición con servicios de la API. | Se visualizan las cuatro pestañas, se conserva la edición al cambiar de sección y la consulta impide cambios. |
| CA-19 | SCB-03 y SCB-04 | Se guarda un servicio con una sección inválida y después con todas las secciones válidas. | El error evita escrituras parciales. En el segundo intento los totales recalculados por la API corresponden a los ejemplos aprobados. |
| CA-20 | SCB-01, SCB-02 y SCB-06 | Se recorren las [rutas](functional-spec.md) con enlaces, URL directa, recarga e historial. | Cambian el título y el contenido. El acceso público carece de menú. Una ruta desconocida permite volver a Inicio. En la etapa 2 no se inicia sesión ni se solicitan datos de servicios. |
| CA-21 | SCB-02 | Se usa el menú con teclado a 360 y 1280 px. Se cambia el ancho con el panel abierto. | El panel móvil admite Escape, devuelve el foco al cerrar y se retira en escritorio. Al navegar se enfoca el contenido sin desbordamiento horizontal. |
| CA-22 | SCB-01 y SCB-04 | Se intenta leer información privada con un rol de cliente. Se registra una identidad duplicada o una sesión con vencimiento anterior a su creación. | El cliente carece de acceso y ambas escrituras se rechazan. La base solo guarda la huella de la sesión. |
| CA-23 | SCB-03 y SCB-04 | Se insertan códigos de otro grupo, referencias inexistentes, ocupaciones inválidas e intervalos invertidos. | PostgreSQL rechaza cada fila. Plan y Real pueden coexistir para el mismo integrante y periodo. Se distinguen AUT y PRO por grupo. |
| CA-24 | SCB-03 y SCB-04 | Se instala en una base vacía, se repite la instalación y se interrumpe a mitad de una transacción de prueba. | La instalación es repetible, un fallo revierte la transacción y se puede reintentar. Solo el ensayo de demostración crea diez servicios con datos ficticios. |
| CA-25 | SCB-03 y SCB-04 | Se guarda con nombre y tipo, se completa el equipo y se cambia la tarifa de un perfil. | Se admite el alta parcial, se rechaza un ID repetido y se conserva el ejemplo de 136 y 102 MXN de [RN-12](business-rules.md). |
| CA-26 | SCB-01 y SCB-04 | Se comprueban las altas sin Staff y los catálogos. | Una identidad sin Staff falla. Hay 15 eventos con DEV antes de SOL, 29 valores de ocupación y dos festivos distintos del 04/07/2026 en las muestras. |
| CA-27 | SCB-01, SCB-03 y SCB-04 | Se genera Prisma Client sin credenciales y se aplican dos veces las migraciones de Prisma en una base de ensayo vacía. Se carga la demostración dos veces y se consulta mediante el cliente generado. | La migración crea la estructura y 55 opciones. Tras la carga se mantienen 10 servicios, sus relaciones y el ejemplo RN-12. Las credenciales de la API por sí solas no habilitan migración, carga ni reinicio remotos. |
| CA-28 | SCB-03, SCB-04 y SCB-06 | Se solicita un reinicio remoto o sin confirmación, se abre Studio y se ejecutan los ensayos de salud. | Los reinicios inseguros se rechazan antes de conectar. Studio solo se inicia a petición. La API conserva CA-11 y las claves quedan fuera de Git. |
| CA-29 | SCB-01 y SCB-04 | Sobre la demo con cuatro colaboradores se agregan dos correos corporativos autorizados y se repite la carga. | Quedan seis personas distintas disponibles en Staff. Se conservan los servicios, las asignaciones y los cambios previos. Un correo inactivo se informa sin reactivarlo. No se crean cuentas de Google ni sesiones. |
| CA-30 | SCB-01 y SCB-02 | Se solicita una ruta privada con cero servicios y se ingresa desde Google con Staff activo. | El usuario vuelve a esa ruta, ve su nombre y conserva la sesión al recargar. El menú privado no se muestra mientras se valida la sesión. |
| CA-31 | SCB-01 | Se prueba firma, emisor, audiencia, correo, dominio, desafío o vínculo inválidos y acceso directo sin sesión. | Se rechaza la petición sin exponer datos ni crear Staff, usuarios o sesiones indebidas. |
| CA-32 | SCB-01 | Se cierra sesión, vence el plazo fijo de siete días o se desactiva a la persona. | La API rechaza la cookie anterior. Al cerrar se vuelve a la pantalla de acceso sin reingreso automático. El error de red permite reintento. |

## Interfaces e integración de las etapas 5 a 7 · D-17

| ID | Requisito | Condición y acción | Resultado observable |
| --- | --- | --- | --- |
| CA-33 | SCB-02 y SCB-03 | Abrir el listado con carga pendiente, error, registros y sin registros. Paginar y solicitar una baja. | Hay progreso, reintento y estado vacío. Cancelar conserva el servicio. Confirmar lo oculta y mantiene su ID reservado. |
| CA-34 | SCB-03 | Crear con nombre y tipo, cambiar de sección, editar y salir con cambios. | Se valida el formulario completo, se identifica el campo incorrecto y el borrador se puede conservar o descartar. El detalle solo permite consultar. |
| CA-35 | SCB-03 y SCB-04 | Probar responsables, perfiles, hitos y bitácora en un alta parcial. | Se admiten distintos roles y perfiles por persona, se impiden duplicados e intervalos invertidos y se conservan los dos enlaces de cada uno de los 15 eventos. |
| CA-36 | SCB-03 y SCB-04 | Recorrer la matriz diaria con teclado y a 360 px. Reproducir RN-12. | Se distinguen Plan y Real, las celdas vacías y los códigos. El ejemplo devuelve $136.00 y $102.00 MXN sin cambiar el presupuesto. Solo la matriz se desplaza horizontalmente. |
| CA-37 | SCB-01 y SCB-03 | Ingresar con Staff, consultar los registros existentes, crear uno nuevo, recargar, editarlo y darlo de baja. | Se conserva lo escrito tras la recarga. Un fallo de guardado mantiene el borrador. La web no incorpora datos simulados. Verificar por separado en el ensayo local y en el entorno publicado. |
| CA-38 | SCB-03 | Abrir el listado, seleccionar varias personas, cambiar las fechas, quitar los filtros y consultar por enlace directo. | Se inicia con el usuario actual y hoy ±3 meses. Se combinan los filtros y al limpiarlos aparecen los vigentes. El enlace permite consultar con sesión. |
| CA-39 | SCB-01 y SCB-03 | Intentar editar y dar de baja como creador, responsable, miembro del equipo y Staff ajeno al servicio. | Los tres primeros tienen permiso. El cuarto puede leer y recibe 403 si intenta escribir, aunque incluya su ID en el formulario. |
| CA-40 | SCB-03 | Aplicar la migración 005 con registros previos y crear uno sin fechas. | No se inventan creadores anteriores. El alta figura para su creador por fecha de creación y se filtra por primer inicio o último fin cuando hay hitos fechados. |
| CA-41 | SCB-03 | En Equipo desplazar entre meses, usar flechas y volver a Hoy en escritorio y móvil. | La etiqueta refleja los meses visibles separados por guion. Las flechas avanzan o retroceden un mes. Hoy centra y enfoca la fecha sin perder valores ni cambiar costos. Con movimiento reducido el cambio es inmediato. |
| CA-42 | SCB-03 y SCB-04 | Capturar, guardar y consultar COM, VAC, INC, AUS y FES en Equipo. | Se distinguen en verde, violeta, gris, rojo y amarillo respectivamente. Siguen visibles los códigos y los costos solo incluyen horas. |
| CA-43 | SCB-03 | Entrar en edición desde cualquier pestaña del detalle. | Se mantiene la sección activa y se conservan los filtros de navegación. |
| CA-44 | SCB-03 | En alta y edición seleccionar carpeta, estatus y evidencias por Drive. Probar cancelación, fallo y captura manual. | Hay 2 accesos en Información básica y 30 en Bitácora, ninguno en consulta. Solo cambia el campo elegido. Se guardan URL HTTPS editables. Sin selección se conserva el valor. Verificar aparte OAuth y Picker reales. |
| CA-45 | SCB-07 | Registrar un evento, cambiar de zona, editar y recargar. | Mismo instante con GMT local en Lima y Ciudad de México. Vacíos sin hora y días históricos intactos. |
| CA-46 | SCB-07 | Buscar por código ajeno a la persona y al intervalo actual. | Ver solo el vigente solicitado con permisos intactos. Rechazar sesión ausente y excluir bajas. |
| CA-47 | SCB-07 | Exportar, importar, revisar y guardar en ambos formatos. | Se conservan los datos de las cuatro secciones y los instantes. Excel recorta Equipo y Bitácora y deja celdas opcionales vacías. |
| CA-48 | SCB-07 | Probar archivo incorrecto, referencias y datos inválidos, duplicados y fórmulas. | Cero escrituras automáticas. Ante ID vigente ofrecer alta sin ID o última versión de la base. Rechazar archivos inválidos con mensaje. |
| CA-49 | SCB-05 | Simular fallos HTTP y abrir el enlace con sesión, sin sesión y tras recargar el login. | El alta persiste, los reintentos conservan el ID de evento y el enlace lleva al detalle tras autenticar. La entrada inválida no redirige fuera de SCB. |

La edición en CA-05 se verifica por la persistencia de los cambios.

Completar con ejemplos numéricos de costos, validaciones de cada sección, bitácora, errores de integración y comprobaciones visuales al resolver las [preguntas abiertas](decisions.md).
