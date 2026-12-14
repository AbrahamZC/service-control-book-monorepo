# 3 · Base de datos

SCB-01, SCB-03 y SCB-04 · [CA-17](../acceptance-criteria.md) · [Modelo](../data-model.md) · [Reglas](../business-rules.md).

- [ ] DB-01 · Resolver lo que afecte al esquema de P-02 a P-08. Confirmar cómo representan las sesiones, usuarios, roles de responsables, perfiles, horas, tarifas y evidencias. Definir claves, nulabilidad, unicidad, índices y eliminación.
- [ ] DB-02 · Preparar migraciones versionadas en `apps/api/db/migrations`. Cubrir identidad, datos auxiliares, servicio, responsables, hitos, equipo, ocupaciones y bitácora. Acordar permisos mínimos y proteger datos personales.
- [ ] DB-03 · Separar los catálogos imprescindibles de las muestras en `apps/api/db/seeds`. Verificar los 4 tipos de servicio, 4 participaciones, 3 tipos de empleado, horas 1–24 y 5 códigos. Resolver primero los 15/16 eventos.
- [ ] DB-04 · Preparar 4 partners, 7 perfiles, Staff y festivos de ejemplo revisados. Usar información ficticia para datos faltantes. Probar con 10 servicios de demostración, hitos, responsables, bitácoras parciales y distintas ocupaciones Plan/Real en una base de prueba.
- [ ] DB-05 · Probar desde cero y volver a ejecutar sin duplicados. Validar integridad, datos inválidos y recuperación ante fallos. Aplicar las migraciones aprobadas al proyecto institucional identificado y verificar los resultados sin copiar datos de prueba a producción.
