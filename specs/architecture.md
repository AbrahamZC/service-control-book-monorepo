# Arquitectura del SCB

**Estado** — Estructura inicial definida. Los detalles de implementación se revisarán al cerrar los requisitos.

## Un repositorio, dos aplicaciones

La web React consume una API HTTP con JSON. Un solo proceso Node.js sirve la API y concentra la lógica del negocio. PostgreSQL en Supabase es la base de datos. n8n se ocupa del envío de correos.

| Unidad | Carpeta raíz de despliegue | Plataforma | Responsabilidad |
| --- | --- | --- | --- |
| Web | `apps/web` | Vercel | Navegación, formularios, validación de interfaz y presentación |
| API | `apps/api` | Render | Sesión, permisos, validaciones definitivas, cálculos, persistencia e integraciones |

Cada aplicación tendrá su propio manifiesto, dependencias, comandos y configuración de entorno. El repositorio se puede desplegar por subdirectorio sin agregar un orquestador de monorepo. Las dos aplicaciones usarán TypeScript. Si aparece una necesidad concreta de compartir código, se revisará esa decisión.

## Web

Rutas relativas a `apps/web/src/`.

| Carpeta | Contenido |
| --- | --- |
| `app/` | Inicio de la aplicación, rutas, sesión global, cabecera y menú |
| `features/auth/` | Acceso con Google Workspace y estados de sesión visibles |
| `features/home/` | Pantalla de Inicio |
| `features/services/` | Listado, formulario, secciones, estado y llamadas específicas de servicios |
| `api/` | Cliente HTTP común, configuración de conexión y manejo de errores de transporte |
| `design-system/tokens/` | Variables semánticas y su futura integración con Tailwind |
| `design-system/components/` | Controles visuales reutilizables, independientes del negocio |

Un campo de fecha reutilizable pertenece al sistema de diseño. El conjunto de fechas de los cinco hitos y la matriz Plan/Real pertenecen a Servicios. Las secciones comparten el mismo formulario para alta y edición cuando corresponda.

## API

Rutas relativas a `apps/api/`.

| Carpeta | Contenido |
| --- | --- |
| `src/modules/auth/` | Verificación de identidad, política de acceso corporativo y sesión |
| `src/modules/services/` | CRUD y reglas del servicio, incluidos responsables, hitos, equipo y bitácora |
| `src/modules/lookups/` | Consultas de datos de apoyo para el formulario |
| `src/db/` | Conexión y utilidades comunes de PostgreSQL en ejecución |
| `src/integrations/` | Comunicación con proveedores externos, por ejemplo el aviso de alta a n8n |
| `db/migrations/` | Cambios versionados de esquema |
| `db/seeds/` | Datos iniciales y datos de demostración identificados como tales |

El código se agrupa por funcionalidad. Cada módulo mantiene cerca sus rutas, reglas y consultas. Se separan en archivos cuando la complejidad lo justifique. Las pruebas se ubicarán junto al comportamiento que verifican.

## Recorrido de un alta

1. La web solicita los datos de apoyo a la API y presenta el formulario.
2. La API comprueba la sesión, los permisos y los datos, calcula los valores derivados según las reglas acordadas y guarda los registros relacionados en una transacción.
3. La API devuelve el resultado del alta. El envío a n8n queda diferido por D-06, como se indica en [integraciones](integrations.md).
4. La web muestra el resultado de la operación. Las credenciales de PostgreSQL y de las integraciones privadas permanecen en el servidor.

## Límites de esta etapa

No se han seleccionado herramientas de compilación, enrutamiento, formularios, acceso a datos ni gestión de sesiones. Se resolverán al implementar cada parte. La política de despliegue mediante MCP está en [integraciones](integrations.md).
