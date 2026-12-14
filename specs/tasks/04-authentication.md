# 4 · Autenticación y autorización

SCB-01 y SCB-02 · [CA-01, CA-02 y CA-30 a CA-32](../acceptance-criteria.md) · [Integraciones](../integrations.md) · [D-14 y D-15](../decisions.md).

- [x] AUTH-01 · Google Workspace con cliente web, dominio autorizado y Staff activo previo. La sesión de siete días se revoca al salir. Las cuentas de DB-07 pueden entrar sin servicios. Los permisos de operaciones de negocio corresponden a API-01.
- [x] AUTH-02 · Implementar los [contratos](../api-contracts.md) de ingreso, consulta y cierre. Verificar identidad y dominio en la API, vincular solo a Staff activo y proteger cada ruta privada.
- [x] AUTH-03 · Integrar Google, restauración, cabecera, guardas de navegación, vencimiento y cierre. Verificar el flujo local.
- [x] AUTH-04 · Integración publicada aceptada por el usuario el 14/12/2026.
  - [x] Cubrir con pruebas identidad válida sin servicios, ausencia o baja de Staff, dominio ausente o distinto, sesión vencida, acceso directo y cierre efectivo.
  - [x] Verificar la sesión corporativa activa en Vercel, el acceso directo a Servicios y la restauración al recargar.
  - Cierre explícito, denegación y vencimiento cubiertos localmente. El usuario confirmó la etapa completa. No se registró por separado la ejecución remota de estos tres escenarios. Repetirlos en la regresión de la etapa 8.

## Evidencia en Vercel · 14/12/2026

Tras publicar el código de `c44343b`, se observó Inicio con la sesión del usuario de prueba, el nombre de Staff y la opción de cierre en la cabecera. En otra pestaña se abrió [Gestión de Servicios](https://service-control-book-monorepo-izyx-ebon.vercel.app/services) y se recargó. En ambos casos se recuperaron la ruta y el nombre sin pedir credenciales. Se conservó la sesión del usuario. No se inspeccionaron los valores de Render ni se observó qué modalidad de ingreso de Google se usó.

## Evidencia local · 14/12/2026

- `npm --prefix apps/api test`. 22 pruebas aprobadas. Las [pruebas de acceso](../../apps/api/test/auth.test.js) usan firmas RSA de prueba, las migraciones de Prisma y PGlite. Se verificaron emisor, audiencia, firma, dominio, correo, desafío, vinculaciones únicas, siete días de vigencia, bajas y revocación independiente por sesión.
- `npm --prefix apps/web run build` y `npm --prefix apps/web test -- --workers=2`. Compilación y 19 pruebas en Chrome. Las [pruebas de la web](../../apps/web/tests/auth.spec.ts) simulan Google y las respuestas de la API. Incluyen retorno a una URL privada, recarga, One Tap, fallos, reintento, vencimiento y cierre sin reingreso. Se revisaron las vistas de 360 y 1280 px.
- Prueba conjunta de la compilación web en Chrome con el listener HTTP en memoria, Prisma y PGlite. Se sustituyó Google por una identidad firmada de ensayo. Al solicitar `/services/new` se observó `me 401`, `google 200`, `me 200` tras recargar, `logout 204` y `me 401`. La cookie fue HttpOnly y Secure. Se comprobó la revocación en la base.
- Se verificó la instalación de ambos lockfiles en copias temporales con `npm ci --include=dev --offline --ignore-scripts`. El entorno de ejecución no permite abrir puertos locales. Las pruebas anteriores no dependen de esos puertos.

## Comprobación publicada

1. Aplicar la [configuración de prueba](../integrations.md) y desplegar ambas aplicaciones desde Git. No se requiere una migración adicional.
2. En el dominio autorizado de Vercel, abrir `/services/new` sin sesión. Verificar el acceso de Google, ingresar con una cuenta de DB-07 y confirmar nombre, destino y persistencia al recargar.
3. Cerrar sesión, recargar y retroceder. Confirmar que se requiere un nuevo ingreso. Probar una cuenta no autorizada y verificar que no muestre el contenido privado. Verificar una nueva validación al vencer la sesión.
4. Registrar los resultados sin adjuntar tokens, cookies ni credenciales. El CRUD y los permisos sobre cada servicio se revisarán en las etapas 5 a 7.
