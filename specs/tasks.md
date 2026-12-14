# Tareas del SCB

**Etapa activa · [3. Base de datos](tasks/03-database.md).** DB-01 a DB-04 y las pruebas locales de DB-05 están completas. DB-06 incorpora Prisma para aplicar migraciones y cargar datos en `scb_demo`. La instalación y la verificación en Supabase institucional quedan pendientes por [D-12](decisions.md). El [plan](implementation-plan.md) fija las entregas y sus criterios. Los cambios de estado se registran aquí y en las fichas.

| Etapa | Estado | Requisitos | Decisiones relacionadas |
| --- | --- | --- | --- |
| 0. Preparación e infraestructura | Completada | SCB-06 | D-01 a D-08 |
| [1. Sistema de diseño](tasks/01-design-system.md) | Completada | SCB-01 a SCB-04, SCB-06 | D-02, D-09 |
| [2. Layout y navegación](tasks/02-layout-navigation.md) | Completada | SCB-01, SCB-02 y SCB-06 | D-10, P-01, P-02 |
| [3. Base de datos](tasks/03-database.md) | Verificada localmente · DB-05 pendiente | SCB-01, SCB-03 y SCB-04 | D-11 a D-13, P-02 a P-08 |
| [4. Autenticación](tasks/04-authentication.md) | Pendiente | SCB-01 y SCB-02 | P-02 |
| [5. Interfaces](tasks/05-interfaces.md) | Pendiente | SCB-02 a SCB-04 | P-01 a P-07 |
| [6. Backend y CRUD](tasks/06-backend-crud.md) | Pendiente | SCB-01, SCB-03 y SCB-04 | P-03 a P-08 |
| [7. Integración](tasks/07-integration.md) | Pendiente | SCB-01 a SCB-04 | D-07 |
| [8. Pruebas](tasks/08-testing.md) | Pendiente | SCB-01 a SCB-04, SCB-06 | P-01 |
| [9. n8n](tasks/09-n8n.md) | Diferida | SCB-05 | D-06, P-09 |

## Evidencias de la etapa 0

- [x] T-00 · Estructura, [fuentes](sources/) y especificaciones versionadas.
- [x] T-WEB · Instalación y compilación de producción. La portada en Vercel mostró el botón de comprobación.
- [x] T-API · CA-11. Se observó el error de certificado en Render y, tras configurar la CA, ambas rutas respondieron con estado ok. Las pruebas del servidor cubren el 503 sin base.
- [x] T-HEALTH · CA-12. Desde Vercel se pulsó el botón, se vio el progreso y luego «Conectado» para API y PostgreSQL. El fallo parcial se comprobó con respuestas simuladas en la etapa 1.
- [x] T-10 · Sustituir el orden inicial por el plan D-08 y distribuir el trabajo por etapas.

## Continuidad de la revisión

Las revisiones anteriores se absorben en sus tareas de desarrollo. T-01 y T-02 corresponden a alcance, navegación e interfaces. T-03 y T-05 al modelo y las reglas. T-04 y T-06 a arquitectura y contratos. T-07 al sistema de diseño. T-08 a integraciones y T-09 a los criterios de cada entrega. Conservar los matices de las [preguntas abiertas](decisions.md) al resolverlas.
