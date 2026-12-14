# 6 · Backend y CRUD

SCB-01, SCB-03 y SCB-04 · [CA-04 a CA-07 y CA-19](../acceptance-criteria.md) · [Contratos](../api-contracts.md).

- [ ] API-01 · Definir entradas, respuestas, errores y permisos. Revisar las rutas propuestas GET `/api/catalogs`, `/api/staff`, `/api/profiles` y `/api/holidays`. Exponer solo campos necesarios.
- [ ] API-02 · Listar y consultar servicios vigentes, crear, actualizar y aplicar la baja lógica. Evaluar GET y POST en `/api/services` y GET, PUT y DELETE en `/api/services/:id`.
- [ ] API-03 · Validar datos, relaciones, fechas y ocupaciones. Copiar la tarifa del perfil al asignarlo, calcular los totales en el servidor y verificar [RN-11 y RN-12](../business-rules.md) con sus ejemplos.
- [ ] API-04 · Probar las cuatro secciones como unidad transaccional, incluidos errores de una sección, permisos y política de eliminación. Verificar persistencia con consultas directas a la API.
