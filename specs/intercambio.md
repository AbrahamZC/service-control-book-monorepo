# Intercambio de servicios · SCB-07

## Archivo .scbgapsi

Un servicio por archivo. JSON UTF-8 con versión numérica y nombres de campo del formulario. Ejemplo de estructura con datos ilustrativos. Los UUID de Staff deben existir en el destino.

```json
{
  "format": "scbgapsi",
  "version": 1,
  "service": {
    "name": "Control de entregas",
    "type": "PRY",
    "businessId": "PROY01",
    "annex": "",
    "folder": "",
    "status": "",
    "budget": "1000.00",
    "effort": "120",
    "participants": [
      { "staff": "00000000-0000-4000-8000-000000000001", "role": "AUT", "date": "2026-07-01" }
    ],
    "milestones": [
      { "name": "Definiciones", "start": "2026-07-01", "end": "2026-07-03" }
    ],
    "team": [
      {
        "staff": "00000000-0000-4000-8000-000000000001",
        "profile": "DAN",
        "rate": 17,
        "days": { "Plan": { "2026-07-01": "8" }, "Real": { "2026-07-01": "6", "2026-07-02": "VAC" } }
      }
    ],
    "log": [
      { "code": "AUT", "date": "", "at": 1797284940000, "email": "https://example.org/acta", "video": "" }
    ]
  }
}
```

Los ocho campos escalares son cadenas. Vacío significa dato opcional ausente. Los cuatro arreglos son obligatorios y pueden quedar vacíos. Se completan los hitos y eventos del catálogo al abrir. Fechas civiles en AAAA-MM-DD. En Bitácora, `at` es el instante Unix en milisegundos o null y `date` solo se usa para el día histórico. La tarifa exportada es informativa. No incluir usuarios de sesión, permisos, tokens, identificador interno de servicio ni totales calculados. Validar el catálogo, personas activas, unicidad, intervalos, valores, presupuesto y enlaces antes de cargar.

## Duplicados y guardado

Consultar la coincidencia exacta de ID al importar. Si está vigente, elegir entre abrir la versión actual de la base ignorando el archivo o crear una copia sin ID. Si está reservado tras una baja, ofrecer solo la copia sin ID. Sin coincidencia, revisar y guardar el alta con el ID proporcionado. Mantener el control de duplicados en la transacción ante altas simultáneas.

El navegador admite archivos de hasta 8 MB. El formulario debe caber en los 2 MB de la API. Para limitar el consumo de memoria la plantilla admite hasta 16 MB de XML, 16 352 días y 225 000 celdas de calendario contando los encabezados. Para periodos mayores elegir .scbgapsi.

## Libro .xlsx, hoja SCB

Usar el libro generado por SCB. No cambiar los nombres de personas ni las columnas de códigos de la plantilla salvo al editar el ID de negocio o un campo de catálogo. Las referencias a Staff usan UUID. La importación lee las celdas del libro. La columna A oculta identifica la versión, los bloques y las referencias internas. Conservar la estructura y los identificadores. El usuario puede modificar valores antes de importar. Los resúmenes calculados y los rótulos son informativos. No se admiten fórmulas ni macros.

| Zona | Celdas y reglas |
| --- | --- |
| Portada | B1:AF4, marca S.C.B. sobre negro, año en verde y llaves en naranja. Inmovilizar las cuatro primeras filas y las columnas hasta AF. |
| Información básica | B5:AF5 título. B7 nombre, R7 tipo, W7 código, AC7 anexo. Desde la fila 9, una línea por responsable con rol, persona y fecha. |
| Plan | Tras responsables, fila P de encabezados. B:I costos, J:Q esfuerzo y R:AF plan resumido. F y N en P+1 contienen presupuesto y esfuerzo. En P+2, costos y horas reales. J en P+4 y P+5 contiene carpeta y estatus. R y W indican inicio y fin, AB el color y AC el nombre de cada uno de los cinco hitos. |
| Calendario | Desde AG. Mes en filas 1 y 2, inicial en fila 3 y día en fila 4. Cubrir meses de hitos y ocupaciones. Si faltan, usar el mes de exportación. |
| Equipo | Tras los hitos, dos filas por asignación, Plan y Real. B nombre, J perfil, R modalidad, V tarifa, Z horas y AC costo. Desde AG, código u horas del día. |
| Bitácora | Tras Equipo, una fila por evento con datos. B instante con desfase GMT o día histórico, L código, O evento, W correo, AB video. No reservar filas de ejemplo en Equipo ni en Bitácora. |

Usar azul #699DE2 en secciones, azul claro #E7F0FB en datos, verde #6AA84F en meses y #50E113 en ejecución. Hitos en amarillo, azul, violeta, verde y negro, en orden. Marcar fines de semana, festivos y ocupaciones especiales según D-21. Las celdas sin información quedan vacías. Las fechas horarias del libro incluyen milisegundos y GMT explícito para volver a leer el mismo instante desde otra zona.
