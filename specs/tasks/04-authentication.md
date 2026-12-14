# 4 · Autenticación y autorización

SCB-01 y SCB-02 · [CA-01, CA-02 y CA-30 a CA-32](../acceptance-criteria.md) · [Integraciones](../integrations.md) · [D-14 y D-15](../decisions.md).

- [x] AUTH-01 · Google Workspace con cliente web, dominio autorizado y Staff activo previo. La sesión de siete días se revoca al salir. Las cuentas de DB-07 pueden entrar sin servicios. Los permisos de operaciones de negocio corresponden a API-01.
- [ ] AUTH-02 · Especificar los contratos propuestos POST `/api/auth/google`, GET `/api/auth/me` y POST `/api/auth/logout`. Validar identidad y dominio en la API, vincular solo a Staff activo y proteger cada ruta privada.
- [ ] AUTH-03 · Integrar login, restauración automática de sesión, cabecera, guardas de navegación y cierre de sesión. Comprobar recarga y expiración desde el dominio de Vercel.
- [ ] AUTH-04 · Probar una cuenta corporativa real con Staff activo, identidad sin Staff o con Staff inactivo, dominio ausente o distinto en el token, sesión vencida, acceso directo a la API sin sesión y cierre efectivo. No registrar tokens ni contraseñas.
