# Modelo de datos

**Etapa 3 · 14/12/2026.** Se aplican los [acuerdos P-02 a P-08](decisions.md), las [reglas RN-01 a RN-13](business-rules.md) y las [fuentes originales](sources/). Las decisiones de implementación se detallan aquí para revisión. Los objetos de aplicación pertenecen al esquema privado `scb`.

## Identidad y datos de apoyo

| Tabla | Clave y reglas |
| --- | --- |
| `catalogs` | ID interno y combinaciones únicas de grupo con código y con posición. Las relaciones tipadas impiden usar el AUT de participación como evento o el PRO de empleado como evento. |
| `partners` | Identificador interno, nombre único y contacto opcional. |
| `profiles` | Código del perfil, nombre y tarifa vigente por hora en MXN. |
| `staff` | Nombres y apellidos. Partner, tipo de empleado, género, teléfono, nacimiento y correo opcionales. El correo, cuando existe, es único sin distinguir mayúsculas. Indicador de actividad. |
| `holidays` | Fecha y descripción únicas en conjunto. El 4 de julio de 2026 conserva las dos celebraciones de ejemplo. |
| `users` | Una identidad Google por persona de Staff. Tanto el identificador estable `sub` como la referencia obligatoria a Staff son únicos. El nombre se obtiene de Staff. |
| `sessions` | Varias sesiones por usuario. Clave de 32 bytes para la huella SHA-256, creación, caducidad y revocación opcional. Se indexan usuario y caducidad. |

La API verifica la identidad de Google, el dominio corporativo y la coincidencia con Staff activo antes de vincular la cuenta. Staff sin correo queda pendiente de vinculación. La API comprueba actividad, caducidad y revocación antes de autorizar. El esquema no almacena contraseñas ni tokens de Google.

## Servicios y sus cuatro secciones

| Tabla | Relación e integridad |
| --- | --- |
| `services` | UUID interno. Nombre no vacío y tipo obligatorios. Se admiten nulos en anexo, ID de negocio, carpeta, liga de estatus, presupuesto y esfuerzo. El ID es único incluso después de la baja. Se indexan servicios vigentes por fecha. La migración 005 añade `created_by` con referencia a Staff. En registros previos queda vacío. La API siempre lo asigna en altas nuevas. |
| `service_participants` | Una fila por servicio, persona y rol, con fecha de asignación. Se admiten varios roles por colaborador y varias personas por rol. |
| `service_milestones` | Una fila por servicio e hito. Definiciones, Desarrollos, SIT, UAT y GoLive. Se pueden completar las fechas en momentos distintos. Si existen ambas, fin no puede preceder al inicio. |
| `team_assignments` | Un identificador por combinación de servicio, colaborador y perfil. La tarifa se copia del perfil al asignar. Es inmutable para el rol de la API. |
| `occupations` | Clave por asignación, fecha y modalidad PLAN o REAL. Un solo valor del catálogo de ocupación por celda. Los valores numéricos se representan con los códigos de texto 1 a 24. |
| `service_log` | Una entrada por servicio y evento. Se pueden completar parcialmente la fecha y los dos enlaces. La interfaz obtiene el orden de los 15 eventos desde el catálogo. |

Los identificadores de negocio y anexos se interpretan como alfanuméricos con un máximo de 100 caracteres. Se conserva la diferencia entre mayúsculas y minúsculas en el ID. Las longitudes de carpeta y estatus son 200 y 100. Los importes usan `numeric(15,2)` y el esfuerzo planificado admite de 0 a 9999 horas enteras. La API verifica enlaces HTTPS según P-03.

Las filas de detalle pueden faltar en un servicio incompleto. Las relaciones usan claves foráneas y se indexan para búsquedas por servicio, persona y perfil. Una baja asigna `deleted_at` y conserva el detalle. Los totales se calculan en la API según RN-12 en la etapa 6.

## Instalación y permisos

En Supabase, Prisma Migrate registra las [migraciones](../apps/api/db/migrations/) en `_prisma_migrations` dentro de cada esquema. El [modelo de Prisma](../apps/api/prisma/schema.prisma) mapea las 13 tablas. La copia local PGlite conserva su historial transaccional `scb.schema_migrations` para las pruebas sin servidor. El rol de grupo `scb_api` carece de login y recibe solo los permisos de aplicación. El esquema queda fuera de la Data API, sin permisos para clientes públicos. Las políticas de fila permiten el acceso del backend según sus privilegios. La autenticación individual se validará en la API. La cuenta propietaria de migración se mantiene separada del rol de ejecución.

La instalación base contiene 55 opciones de referencia. El conjunto de prueba carga 4 partners, 7 perfiles, 4 personas ficticias, 2 festivos y 10 servicios en una base aislada. En Supabase la carga ficticia actúa solo en `scb_demo`, sin dar de alta usuarios de Google ni crear roles de acceso. En `scb` solo se admite la migración de estructura y catálogos.

Para probar SCB-01 y SCB-04, la demostración admite además las dos personas autorizadas en P-08. Sus nombres y correos se leen de un archivo local fuera de Git. Cada correo nuevo se registra en Staff activo. Se conservan los registros existentes, incluidas las bajas. La carga no concede permisos especiales al revisor ni asigna servicios.

## Bitácora · migración 006

Añadir `service_log.occurred_at` como `timestamptz(3)`. Prisma lo representa mediante Date y la API intercambia el número de milisegundos. `occurred_on` conserva las fechas históricas, sin simular una hora de registro. Cada fila admite a lo sumo una de las dos representaciones.
