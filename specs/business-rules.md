# Reglas de negocio

**Estado** — Borrador de SCB-03 y SCB-04. Se distingue lo indicado en las [fuentes](requirements.md) de las hipótesis de cálculo.

## Reglas documentadas

| ID | Regla |
| --- | --- |
| RN-01 | Los tipos de servicio son PRY, STA, BOL y CAP. |
| RN-02 | Cada grupo de responsables admite cero, una o varias personas de Staff. Cada entrada presenta una fecha. |
| RN-03 | Anexo e ID son alfanuméricos con longitud indicada de 100. La carpeta y la liga de estatus indican longitudes de 200 y 100 respectivamente. |
| RN-04 | Planificado expresa costo en MXN con símbolo y dos decimales, y esfuerzo numérico de cuatro dígitos en horas. |
| RN-05 | Definiciones, Desarrollos, SIT, UAT y GoLive son los cinco hitos fijos. Cada uno tiene inicio y fin. |
| RN-06 | Las ocupaciones admiten horas enteras de 1 a 24 o un código INC, COM, VAC, AUS o FES. |
| RN-07 | La matriz distingue Plan y Real y muestra costos por integrante y totales para ambos. |
| RN-08 | Cada evento estático de bitácora contempla fecha y dos enlaces de evidencia. La lista definitiva sigue abierta. |

## Para validar en la revisión

- ¿Las longitudes son máximas o exactas? ¿Qué campos son obligatorios, únicos o editables? ¿Los enlaces deben pertenecer a Drive?
- ¿Qué expresa la fecha de participación? ¿Puede una persona ocupar más de un rol o perfil?
- ¿Cómo se delimitan los periodos del equipo? ¿Se admiten celdas vacías, solapamientos o fechas fuera de los hitos?
- Como hipótesis, el costo por fila sería la suma de horas computables por la tarifa del perfil. Falta decidir cómo tratar los códigos especiales y los cambios de tarifa, y si el presupuesto es independiente del costo planificado del equipo.

Registrar las respuestas que afecten al modelo o al formulario en [decisiones](decisions.md).
