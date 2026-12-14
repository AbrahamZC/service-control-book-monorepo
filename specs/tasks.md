# Tareas del SCB

**Etapa actual** — Despliegue inicial de la portada y revisión documental.

## Despliegue inicial · SCB-06

- [ ] T-API · Validar arranque en Render y conectividad PostgreSQL por separado, sin credenciales en Git. Comprobar CA-11.
  - El proceso responde en Render. Diagnosticar el 503 de PostgreSQL registrando solo códigos conocidos en el servidor, sin URL, mensajes ni contraseñas.

- [ ] T-WEB · Compilar React con Vite desde la raíz del monorepo y servir la portada de SCB sin API ni credenciales. Verificar el resultado local y la URL de Vercel antes de cerrar.
  - Verificado localmente con Node 22.18, instalación limpia con npm ci, comprobación TypeScript y build de producción. Falta validar el despliegue remoto.

## Revisión documental

- [x] T-00 · Preparar la estructura del monorepo, conservar las tres fuentes y enlazar los borradores desde el [README](../README.md).
- [ ] T-01 · Concretar el alcance móvil y las referencias de GAPSI en [requerimientos](requirements.md) al responder P-01.
- [ ] T-02 · Revisar [funcionalidad](functional-spec.md) de Inicio, acceso y CRUD (SCB-01 a SCB-04, P-02 y P-03).
- [ ] T-03 · Acordar [reglas](business-rules.md) de campos, calendario, costos y bitácora con ejemplos (SCB-03 y SCB-04, P-04 a P-07).
- [ ] T-04 · Revisar [arquitectura](architecture.md), límites de cada aplicación y despliegue independiente (SCB-01 a SCB-06).
- [ ] T-05 · Validar [modelo de datos](data-model.md), relaciones y datos iniciales (SCB-03 y SCB-04, P-08).
- [ ] T-06 · Precisar [contratos de API](api-contracts.md), validaciones y errores (SCB-01 a SCB-05).
- [ ] T-07 · Revisar el [sistema de diseño](design-system.md) para SCB-01 a SCB-04. Se extrajeron estilos de Componentes y Home. Quedan variantes, adaptación móvil y aprobación de los valores para SCB.
- [ ] T-08 · Revisar [integraciones](integrations.md), acceso corporativo y publicación (SCB-01 y SCB-06). SCB-05 y P-09 quedan diferidos por D-06.
- [ ] T-09 · Completar y validar [criterios de aceptación](acceptance-criteria.md) para SCB-01 a SCB-06.
- [ ] T-10 · Revisar el [plan de implementación](implementation-plan.md) y desglosar la primera entrega en tareas verificables.

Actualizar [decisiones](decisions.md) durante cada revisión. Para las futuras tareas de implementación, indicar requisito, resultado esperado, criterio de aceptación y evidencia de verificación.
