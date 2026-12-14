# Requerimientos y alcance

**Estado** — Borrador para la primera revisión. Los identificadores SCB desglosan los dos requerimientos originales para enlazar tareas y criterios de aceptación.

## Fuentes

| Archivo aportado | Uso |
| --- | --- |
| [01 · Requerimientos](sources/01-requerimientos.txt) | Alcance, navegación, restricciones de entrega, Figma y n8n |
| [02 · Tablas](sources/02-tablas.txt) | Catálogos, colaboradores, perfiles, tarifas y festivos de ejemplo |
| [03 · Secciones del formulario](sources/03-secciones-del-form.txt) | Campos, secciones y matriz de ocupación |

## Alcance solicitado

| ID | Origen | Resultado esperado |
| --- | --- | --- |
| SCB-01 | Req 01 | Acceso con Google Workspace para el dominio de la empresa, con autologin cuando sea posible. |
| SCB-02 | Req 01 | Cabecera con logo de GAPSI a la izquierda y usuario a la derecha. Menú lateral contraíble de dos niveles, con Inicio y Gestión de Servicios operativos. |
| SCB-03 | Req 01 y formulario | Crear, consultar, editar y eliminar servicios. El formulario tiene Información básica, Planificado, Equipo y Bitácora. |
| SCB-04 | Req 01 y tablas | Consultar datos de apoyo para registrar servicios, incluidas las ocupaciones permitidas y las tarifas por perfil. |
| SCB-05 | Req 02 | Por D-26, avisar mediante n8n solo al creador del servicio. Otros destinatarios se gestionan en el flujo. |
| SCB-07 | Ampliación solicitada, D-23 y D-24 | Buscar por código, consultar la hora local de los eventos e intercambiar un servicio por archivo .scbgapsi o Excel. |
| SCB-06 | Req 01 | Publicar provisionalmente la aplicación, sin restricción de plazo. |

## Límites de la entrega

- Staff, Perfiles, Catálogos y Días festivos figuran en el menú sin funciones de mantenimiento. Administración permite desplegar las dos últimas opciones.
- React en Vercel cubre la entrega web. Se propone una interfaz adaptable a móvil. Falta aclarar si el alcance original exige otra entrega móvil.
- Se mantiene Inicio con bienvenida, acceso a Servicios y comprobación de conexión. El listado combina paginación y filtros por persona y periodo. Los permisos sobre la base institucional siguen pendientes.
- El desarrollo y los refinamientos se delegan a IA. Se usará SDD para los cambios funcionales y Vibe Coding para iteraciones simples. Queda por identificar qué instrumentos del Framework de GAPSI e IR aplican.

Las decisiones pendientes se revisan en [decisiones](decisions.md). Los resultados verificables se detallan en [criterios de aceptación](acceptance-criteria.md).
