# Arquitectura del SCB

**Estado** — Arquitectura base del [plan de implementación](implementation-plan.md). Los contratos funcionales pendientes se concretan antes de la tarea que los utiliza.

## Un repositorio, dos aplicaciones

La web React consume una API HTTP con JSON. Un solo proceso Node.js sirve la API y concentra la lógica del negocio. PostgreSQL en Supabase es la base de datos. n8n se ocupa del envío de correos.

| Unidad | Carpeta de aplicación | Plataforma | Responsabilidad |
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
| `design-system/tokens/` | Variables semánticas y tema de Tailwind |
| `design-system/components/` | Controles visuales reutilizables, independientes del negocio |
| `design-system/catalog/` | Ejemplos interactivos locales, importados solo en desarrollo |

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
| `prisma/` | Modelo de Prisma y carga transaccional de demostración |
| `db/migrations/` | Migraciones SQL versionadas de Prisma Migrate con restricciones, permisos y catálogos |
| `db/seeds/` | Datos ficticios compartidos entre el ensayo local y el esquema de prueba |

El código se agrupa por funcionalidad. Cada módulo mantiene cerca sus rutas, reglas y consultas. Se separan en archivos cuando la complejidad lo justifique. Las pruebas se ubicarán junto al comportamiento que verifican.

La etapa 3 incorpora Prisma Client con el adaptador `@prisma/adapter-pg`. El esquema operativo es `scb` y el ensayo remoto usa `scb_demo`. Los controles de integridad, los índices funcionales, las columnas generadas y las políticas se definen en SQL dentro de las migraciones. Las migraciones se ejecutan de forma explícita y transaccional, independientemente del arranque de Render. Las pruebas de la API usan PostgreSQL en memoria mediante PGlite, como dependencia de desarrollo. Véanse el [modelo](data-model.md) y la [ficha de pruebas](tasks/03-database.md).

## Recorrido de un alta

1. La web solicita los datos de apoyo a la API y presenta el formulario.
2. La API comprueba la sesión, los permisos y los datos, calcula los valores derivados según las reglas acordadas y guarda los registros relacionados en una transacción.
3. Una vez confirmada la transacción, la API devuelve el ID del alta y notifica al webhook en segundo plano según [integraciones](integrations.md).
4. La web muestra el resultado de la operación. Las credenciales de PostgreSQL y de las integraciones privadas permanecen en el servidor.

## Límites de esta etapa

La web se compila con Vite y TypeScript. La API de salud usa HTTP de Node.js y Prisma Client. Se usa Lucide para los iconos y [Playwright](../apps/web/tests/) para verificar los recorridos.

Desde D-16 el enrutador de datos de React Router permite interceptar la salida de un borrador. La web comparte el transporte de [peticiones privadas](../apps/web/src/api/http.ts) entre sesión y Servicios. Las rutas de [Servicios](../apps/api/src/modules/services/) se ejecutan tras validar la sesión. La API comprueba los permisos sobre los registros actuales y guarda las cuatro secciones en una transacción. Los datos de apoyo se agrupan en [una consulta HTTP](../apps/api/src/modules/lookups/lookups.ts). Las pruebas de integración unen la compilación web y el listener de Node con una base aislada.

React Router separa la zona pública de las vistas de Inicio y Servicios en [app](../apps/web/src/app/). El proveedor de sesión comprueba la identidad antes de montar las páginas privadas. La web usa Google Identity Services y envía la credencial al [módulo de autenticación](../apps/api/src/modules/auth/). La API verifica la firma con `jose` y consulta Staff y la sesión con Prisma. Vite y Vercel reenvían `/api` a la API para mantener la cookie bajo el origen de la web. Consultar [integraciones](integrations.md) para el despliegue.
