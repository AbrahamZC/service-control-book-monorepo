# Modelo de datos

**Estado** — Borrador conceptual. La persistencia será PostgreSQL en Supabase. Los nombres de tablas nuevas, sus claves y las restricciones se revisarán antes de preparar migraciones.

## Entidades suministradas · SCB-04

Ver [Tablas](sources/02-tablas.txt) para los campos y ejemplos.

| Entidad | Uso |
| --- | --- |
| CATALOGS | Tipos de servicio, participación, bitácora, ocupación y empleado |
| PARTNERS | Empresas vinculadas a los colaboradores |
| STAFF | Personas seleccionables como responsables e integrantes |
| PROFILES | Perfiles y tarifas por hora en MXN |
| FESTIVOS | Fechas y descripciones de días festivos |

## Relaciones propuestas · SCB-03

| Concepto | Relación |
| --- | --- |
| Servicio | Agrupa información básica y planificación. Distinguir la clave interna del ID visible del formulario. |
| Participación | Vincula servicio, persona, tipo de participación y fecha. |
| Hito | Pertenece a un servicio y conserva un intervalo por tipo de hito. |
| Asignación | Une un servicio, un colaborador y un perfil para el equipo. |
| Ocupación | Corresponde a una asignación, un periodo y una modalidad Plan o Real. Su valor representa horas o un código especial. |
| Entrada de bitácora | Vincula servicio y evento con su fecha y evidencias. |

## Puntos de revisión

- Los códigos AUT y PRO se repiten entre tipos. Se propone distinguir las entradas por tipo y llave.
- STAFF carece de referencia al tipo de empleado. Tampoco se define la relación entre Staff y la identidad de Google Workspace.
- Los ejemplos de Staff y Partners están incompletos. Dos festividades comparten el 04/07/2026. No inferir una restricción de fecha única.
- El periodo de ocupación, las tarifas históricas y la política de eliminación dependen de [decisiones de negocio](decisions.md).
