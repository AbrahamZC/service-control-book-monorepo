# Sistema de diseño

**Estado** — Extracción inicial del 14/12/2026 para T-07. Pendiente de revisión. Se inspeccionaron propiedades de capas en [Componentes · Ciclo de vida de validación de input](https://www.figma.com/design/EWCxu86LTXjMMiRhplnc3s/Gapsi-UX-UI---Reference-Implementation?node-id=1-37933) y en [Flujos · Home](https://www.figma.com/design/EWCxu86LTXjMMiRhplnc3s/Gapsi-UX-UI---Reference-Implementation). Los valores corresponden a las variantes observadas. Los nombres semánticos del SCB son propuestas para Tailwind.

## Ubicación y uso

| Ubicación | Responsabilidad |
| --- | --- |
| [tokens](../apps/web/src/design-system/tokens/) | Valores de referencia y nombres semánticos para el tema de Tailwind CSS |
| [components](../apps/web/src/design-system/components/) | Controles React que aplican de forma consistente los tokens y estados |
| [features](../apps/web/src/features/) | Pantallas, composición y componentes específicos del SCB |

Los controles compartidos concentran los estilos de campo, etiqueta, ayuda y error. Las pantallas usan Tailwind para distribuir los controles y adaptar el contenido al espacio disponible. Por ejemplo, la matriz del equipo reutiliza controles del sistema de diseño, pero sus cálculos y ocupaciones pertenecen a Servicios.

## Colores

| Token SCB propuesto | Figma | Valor | Aplicación observada |
| --- | --- | --- | --- |
| `primary` | Color directo | #085CBC | Cabecera, acción principal, foco, iconos, divisor y menú activo |
| `primary-disabled` | Color directo | #085CBC al 33 % | Relleno del botón principal inactivo |
| `surface` | Surface/white | #FFFFFF | Paneles, controles, tarjetas y texto sobre azul |
| `canvas` | Surface/25 | #F5F5F5 | Fondo de página |
| `nav-active` | Surface/50 | #EBEBEB | Fondo de opción activa |
| `divider` | Surface/75 | #D8D8D8 | Líneas horizontales de tabla |
| `field-border` | Surface/100 | #C0C0C0 | Borde de campo en reposo |
| `text-muted` | Surface/300 | #767676 | Marcador, ayuda de obligatoriedad y submenú inactivo |
| `text` | Surface/500 - Key | #333333 | Cuerpo, valores ingresados, encabezados y celdas |
| `error-surface` | Semantic/Error/50 | #FFE6E6 | Fondo del aviso de error del servidor |
| `error` | Semantic/Error/500 - Key | #FF0000 | Borde, valor, etiqueta, ayuda y contador con error local |
| `error-text` | Semantic/Error/700 | #B50000 | Mensaje de error del servidor |

## Tipografía

Familia Roboto, espaciado entre letras de 0 % e interlineado de 130 % en los textos medidos. Los nombres de estilos en Figma llevan el prefijo Liverpool. Tamaño e interlineado en px.

| Estilo Figma | Tamaño | Interlineado | Peso | Uso observado |
| --- | ---: | ---: | ---: | --- |
| 4xl/Semibold | 32 | 41.6 | 600 | Saludo de Inicio |
| xl/Semibold | 20 | 26 | 600 | Título de cabecera |
| lg/Semibold | 18 | 23.4 | 600 | Título del panel lateral |
| base/Regular | 16 | 20.8 | 400 | Descripción, valor del campo y acción primaria |
| base/Light | 16 | 20.8 | 300 | Marcador del campo vacío |
| sm/Semibold | 14 | 18.2 | 600 | Título de sección, menú activo y cabecera de tabla |
| sm/Regular | 14 | 18.2 | 400 | Submenú inactivo |
| xs/Semibold | 12 | 15.6 | 600 | Error del servidor y correo subrayado en cabecera |
| xs/Regular | 12 | 15.6 | 400 | Celdas de tabla |
| xs/Light | 12 | 15.6 | 300 | Etiqueta flotante, ayuda, error local y contador |

Conservar las medidas explícitas al configurar Tailwind. Por ejemplo, el estilo 4xl de la referencia mide 32 px.

## Formulario lateral · Componentes

Medidas en px. El panel de ejemplo mide 432 de ancho con 24 de margen interno por lado y 384 útiles. Su cuerpo admite desplazamiento vertical. La cabecera usa 24 de relleno y 12 entre título y descripción. El divisor azul mide 2 de alto.

| Control o estado | Propiedades observadas |
| --- | --- |
| Input y selector | Alto 40, radio 4, fondo blanco, borde interior 1 de color #C0C0C0 y relleno 10. |
| Vacío | Marcador base/Light en #767676. Los obligatorios muestran asterisco. |
| En edición | Etiqueta flotante azul, borde interior azul 2, texto #333333 y cursor azul de 1 × 20. La ayuda de mínimo de caracteres usa #333333. |
| Ayuda | Separación de 3 bajo el control, línea de 16 y alto total observado de 59. Ayuda a la izquierda y contador a la derecha. La leyenda «Campo obligatorio» usa #767676. |
| Error tras perder foco | Borde interior rojo 1. Etiqueta, valor, mensaje y contador usan #FF0000. |
| Error del servidor | Franja de 432 × 48 bajo la cabecera, fondo #FFE6E6 y texto xs/Semibold en #B50000. |
| Botón primario | Alto 48, radio 4, relleno lateral 32, fondo azul y texto blanco. Inactivo con fondo azul al 33 %. |
| Botón secundario | Alto 48, radio 4, relleno 12 vertical y 32 horizontal, fondo blanco y borde interior azul 1. Cada botón ocupa 182 de ancho en la pareja observada. |
| Acción adicional con icono | Ancho 384, alto 40, radio 4, borde azul 1, relleno 10 vertical y 32 horizontal, separación 4. |
| Interruptor activo | Círculo azul de 20 × 20 desplazado 14 a la derecha, con sombra pequeña. |

### Comportamiento descrito en las notas de Figma

Al salir del campo sin alcanzar el mínimo de caracteres se muestra el error con la ayuda correspondiente. En el ejemplo se habilita la acción principal al completar las entradas y selecciones. Al enviar se validan los datos en el servidor. Si hay varios errores del servidor se presenta el primero y se avanza al siguiente tras corregirlo.

El mínimo de 3 caracteres y el contador de 25 pertenecen a la creación de usuarios de referencia. Los límites y el guardado parcial de Servicios se resolverán en [reglas de negocio](business-rules.md). El tratamiento secuencial de errores queda sujeto a revisión para el SCB.

## Escritorio · Flujos / Home

| Elemento | Propiedades observadas en px |
| --- | --- |
| Lienzo y cabecera | Vista de 1440 × 880. Cabecera de 64 de alto con título blanco y datos de cuenta alineados a la derecha. Para SCB se mostrará el nombre solicitado en SCB-02. |
| Menú expandido | Ancho 216, empieza bajo la cabecera, fondo blanco, borde exterior 1 en #F5F5F5 y sombra md-center. |
| Opción activa | Alto 40, indicador izquierdo azul 4, fondo #EBEBEB, relleno vertical 8, izquierdo 16 y derecho 12. Separación 8. |
| Segundo nivel | Sangría 40, relleno derecho 16, vertical 8 y separación 8. Alto de una línea 35, adaptable al texto. |
| Tarjetas | Saludo con radio 8, relleno 24 y sombra md-center. Contenedor de accesos con radio 4. Ambos blancos y de 965 de ancho en el ejemplo. |
| Tabla | Celda de cuerpo de alto 56, relleno lateral 16, separación 8 y borde inferior 1 en #D8D8D8. |

| Sombra Figma | X | Y | Difuminado | Extensión | Color |
| --- | ---: | ---: | ---: | ---: | --- |
| Shadow/md-center | 0 | 0 | 15 | 0 | #151515 al 12 % |
| Shadow / sm | 0 | 2 | 2 | 0 | #181A36 al 16 % |

## Pendiente de revisión

- El botón primario declara 87 px arriba y abajo con alto fijo de 48 px. Se propone centrar el contenido verticalmente y conservar el alto de 48 px.
- Verificar legibilidad y contraste de mensajes rojos, ayudas y botones deshabilitados antes de aprobar los tokens.
- Faltan por verificar variantes de puntero, solo lectura, foco de teclado, menú contraído, estados de éxito y advertencia, calendario, diálogos y pie de página. No se ha confirmado una escala de adaptación móvil. Los anchos de escritorio son referencias de composición.

## Primeros componentes candidatos

Campo de texto, selector, campo de fecha, botón y contenedor de campo con etiqueta, ayuda y error. Se incorporarán conforme los necesiten las pantallas. Al revisarlos se comprobarán el foco visible, la navegación por teclado y la asociación de mensajes con su campo.
