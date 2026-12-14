# Tareas del SCB

**Etapas activas · [9. Automatización](tasks/09-n8n.md), [8. Refinamiento](tasks/08-testing.md) y [7. Validación publicada](tasks/07-integration.md).** CRUD verificado en Vercel con una cuenta. Queda comprobar el cambio de permisos con una segunda cuenta y registrar las versiones publicadas en INT-05. Antes de desplegar las funciones de SCB-07 aplicar la migración 006.

| Etapa | Estado | Requisitos | Decisiones relacionadas |
| --- | --- | --- | --- |
| 0. Preparación e infraestructura | Completada | SCB-06 | D-01 a D-08 |
| [1. Sistema de diseño](tasks/01-design-system.md) | Completada | SCB-01 a SCB-04, SCB-06 | D-02, D-09 |
| [2. Layout y navegación](tasks/02-layout-navigation.md) | Completada | SCB-01, SCB-02 y SCB-06 | D-10, P-01, P-02 |
| [3. Base de datos](tasks/03-database.md) | Demostración confirmada en Supabase · DB-05 pendiente | SCB-01, SCB-03 y SCB-04 | D-11 a D-13, P-02 a P-08 |
| [4. Autenticación](tasks/04-authentication.md) | Completada y aceptada por el usuario | SCB-01 y SCB-02 | D-05, D-14, D-15 y P-02 |
| [5. Interfaces](tasks/05-interfaces.md) | Completada localmente | SCB-02 a SCB-04 | D-16 a D-18, P-01 a P-07 |
| [6. Backend y CRUD](tasks/06-backend-crud.md) | Completada localmente | SCB-01, SCB-03 y SCB-04 | D-17, D-18, P-02 a P-08 |
| [7. Integración](tasks/07-integration.md) | CRUD publicado verificado · INT-05 parcial | SCB-01 a SCB-04 | D-07, D-17, D-18 |
| [8. Pruebas](tasks/08-testing.md) | Refinamiento en curso junto a INT-05 | SCB-01 a SCB-04, SCB-06 y SCB-07 | P-01, D-20 a D-25 |
| [9. n8n](tasks/09-n8n.md) | Verificada localmente · N8N-04 pendiente | SCB-05 | D-26, D-27 |

## Evidencias de la etapa 0

- [x] T-00 · Estructura, [fuentes](sources/) y especificaciones versionadas.
- [x] T-WEB · Instalación y compilación de producción. La portada en Vercel mostró el botón de comprobación.
- [x] T-API · CA-11. Se observó el error de certificado en Render y, tras configurar la CA, ambas rutas respondieron con estado ok. Las pruebas del servidor cubren el 503 sin base.
- [x] T-HEALTH · CA-12. Desde Vercel se pulsó el botón, se vio el progreso y luego «Conectado» para API y PostgreSQL. El fallo parcial se comprobó con respuestas simuladas en la etapa 1.
- [x] T-10 · Sustituir el orden inicial por el plan D-08 y distribuir el trabajo por etapas.

## Continuidad de la revisión

Las revisiones anteriores se absorben en sus tareas de desarrollo. T-01 y T-02 corresponden a alcance, navegación e interfaces. T-03 y T-05 al modelo y las reglas. T-04 y T-06 a arquitectura y contratos. T-07 al sistema de diseño. T-08 a integraciones y T-09 a los criterios de cada entrega. Conservar los matices de las [preguntas abiertas](decisions.md) al resolverlas.
