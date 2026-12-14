# Reglas de negocio

**Estado** — Reglas de las [fuentes](requirements.md) y [decisiones de la etapa 3](decisions.md).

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
| RN-08 | Bitácora de 15 eventos del catálogo. DEV precede a SOL y Checklist Infra queda excluido. Una entrada por evento y servicio, con fecha y dos enlaces de evidencia. |
| RN-09 | Para crear un servicio bastan nombre y tipo. El ID de negocio es opcional y único. La baja lógica conserva la información y el ID. |
| RN-10 | Cada responsable tiene fecha de asignación. Una persona puede asumir varios roles y perfiles en el mismo servicio. |
| RN-11 | Una celda corresponde a un día, una asignación y una modalidad. La ausencia de fila representa una celda sin llenar. Un día festivo en el calendario no genera una ocupación automáticamente. |
| RN-12 | El costo por modalidad es la suma de horas por la tarifa fijada al asignar a cada integrante. INC, COM, VAC, AUS y FES aportan cero. El presupuesto de Planificado es independiente del costo calculado. |
| RN-13 | El acceso requiere una cuenta verificada de Google Workspace de `grupoasesores.com.mx` y un registro activo previo de Staff con ese correo. La API vincula una única identidad estable de Google por persona. No se requiere tener servicios ni se crean colaboradores al ingresar ([D-05 y D-14](decisions.md)). |
| RN-14 | La sesión dura siete días desde el ingreso. Consultarla no extiende el plazo. Se exige sesión vigente, sin revocación y con Staff activo en cada petición privada. Salir revoca la sesión actual de SCB. |
| RN-15 | Las cuatro pestañas son comunes a todos los tipos. Los enlaces de carpeta, estatus y evidencias son opcionales y deben usar HTTPS con un host válido. No se restringe el sitio a Drive. |
| RN-16 | Navegar de mes en mes o por desplazamiento continuo y destacar todos los festivos de cada fecha, sin generar ocupaciones. Los totales corresponden al servicio completo. |
| RN-17 | En `scb_demo`, Staff activo con sesión puede consultar y crear. Solo el creador, los responsables o el equipo actuales pueden editar o dar de baja. El creador se obtiene de la sesión y no cambia al editar. Los filtros de pantalla no conceden privilegios. |
| RN-18 | Personas coincide con cualquiera de las seleccionadas como creador, responsable o integrante. El intervalo inclusivo debe contener el primer inicio o el último fin de los hitos. Si faltan ambos, usar el día de creación. Ambos filtros se aplican juntos y se pueden quitar. |
| RN-19 | La búsqueda de ID de negocio exacto ignora filtros y respeta RN-17. Excluir bajas. |
| RN-20 | El instante de Bitácora se representa en milisegundos Unix. Al consultar, convertir según zona y desfase GMT del navegador para ese instante. Las fechas históricas sin hora y las fechas de planificación conservan el día original. |
| RN-21 | Importar únicamente el contenido del servicio. Identidad de sesión, permisos, tarifas y totales quedan bajo control de la API. Revisar y guardar explícitamente. |
| RN-22 | Tras confirmar un alta, avisar solo al correo corporativo del creador obtenido de la sesión. El formulario no determina destinatarios ni URL. No anunciar borradores, importaciones sin guardar, conflictos, errores, ediciones ni bajas. |

## Ejemplo verificable

Para Android a 17 MXN/h, 8 horas de Plan, 6 de Real y VAC en otra celda producen 136 MXN en Plan y 102 MXN en Real. Si el perfil pasa a 20 MXN/h, esa asignación conserva los importes. Un presupuesto de 1 000 MXN permanece en 1 000 MXN.

Las longitudes de RN-03 y los dígitos de RN-04 se interpretan como máximos. Para las cuestiones pendientes consultar [decisiones](decisions.md).
