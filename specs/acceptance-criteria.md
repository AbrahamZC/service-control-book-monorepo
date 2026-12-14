# Criterios de aceptación

**Estado** — Escenarios iniciales para validar en la revisión. Aún no se han ejecutado.

| ID | Requisito | Condición y acción | Resultado observable |
| --- | --- | --- | --- |
| CA-01 | SCB-01 | Una persona con identidad corporativa válida entra al SCB. | Accede al área autenticada y ve su nombre en la cabecera. |
| CA-02 | SCB-01 | Se intenta acceder con una cuenta de un dominio ajeno. | Se deniega el acceso a los datos de servicios. |
| CA-03 | SCB-02 | El usuario contrae y expande el menú y abre Administración. | Puede navegar a Inicio y Servicios. Las cuatro opciones de gestión inactivas se muestran sin abrir módulos. |
| CA-04 | SCB-03 | Se crea un servicio con datos válidos y se vuelve a consultar. | Se encuentra el servicio en el listado y el detalle conserva los datos registrados. |
| CA-05 | SCB-03 | Se modifica un servicio y se abre de nuevo. | El mismo registro refleja los cambios y mantiene la información no modificada. |
| CA-06 | SCB-03 | Se elimina un servicio según la política acordada. | Deja de aparecer en el listado de servicios vigentes. |
| CA-07 | SCB-04 | Se registra una ocupación de 1, 24 o VAC y después se intenta registrar 25. | Se aceptan los valores permitidos y se rechaza 25. |
| CA-08 | SCB-05 | Se confirma un alta y luego se edita el servicio. | Genaro y el colaborador reciben el aviso correspondiente al alta. La edición no genera otro aviso. |
| CA-09 | SCB-05 | La creación falla antes de persistir el servicio. | No se envía un aviso de alta. |
| CA-10 | SCB-06 | Se accede al dominio provisional. | Se puede acceder con una cuenta autorizada y consultar servicios desde la web publicada. |
| CA-11 | SCB-06 | Se consulta la API con y sin conexión a PostgreSQL. | /health responde 200 incluso sin base. /health/db devuelve 200 solo tras una consulta exitosa y 503 si falta conexión o falla. Ninguna respuesta expone credenciales. |
| CA-12 | SCB-06 | Se pulsa Comprobar conexión desde el origen autorizado. | Se muestra el progreso y luego cada resultado por separado. Un 503 de la base conserva el éxito de la API. Se permite reintentar. |

CA-08 y CA-09 quedan diferidos con SCB-05 según D-06. La edición en CA-05 se verifica por la persistencia de los cambios.

Completar con ejemplos numéricos de costos, validaciones de cada sección, bitácora, errores de integración y comprobaciones visuales al resolver las [preguntas abiertas](decisions.md).
