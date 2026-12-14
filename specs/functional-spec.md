# Especificación funcional

**Estado** — Borrador. Se revisará después del [alcance](requirements.md).

## Acceso y navegación · SCB-01 y SCB-02

El usuario accede con Google Workspace. Al ingresar ve su nombre, el logo de GAPSI y el menú de dos niveles. Desde el menú puede abrir Inicio o Gestión de Servicios. Administración se expande para mostrar Catálogos y Días festivos. Las cuatro opciones inactivas se muestran sin abrir pantallas de gestión.

Pendiente definir la experiencia sin sesión, con varias cuentas o con un dominio no permitido, y el contenido de Inicio.

## Gestión de Servicios · SCB-03 y SCB-04

Se propone una vista de listado desde la que se pueda crear, consultar, editar y eliminar un servicio. Alta y edición reutilizarían las mismas secciones.

| Sección | Información que presenta o permite capturar |
| --- | --- |
| Información básica | Nombre, tipo, anexo, ID de negocio, carpeta del servicio, liga de estatus y responsables con fecha y tipo de participación |
| Planificado | Costo en MXN, esfuerzo en horas y fechas de inicio y fin para cada hito |
| Equipo | Colaborador y perfil, ocupaciones Plan y Real por periodo, costos por fila y totales |
| Bitácora | Eventos predefinidos con fecha y dos enlaces de evidencia por evento |

La fuente de campos es [Secciones del formulario](sources/03-secciones-del-form.txt). Las validaciones están en [reglas de negocio](business-rules.md).

Pendiente definir la obligatoriedad por sección, el guardado parcial, el comportamiento al eliminar y los estados de carga, error y ausencia de resultados.

## Aviso de alta · SCB-05 (diferido por D-06)

La creación de un servicio origina el aviso por correo. Consultar, editar o eliminar un servicio quedan fuera de ese evento. Véase [integraciones](integrations.md).
