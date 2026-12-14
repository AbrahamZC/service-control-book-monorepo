# 4 · Autenticación y autorización

SCB-01 y SCB-02 · [CA-01 y CA-02](../acceptance-criteria.md) · [Integraciones](../integrations.md).

- [ ] AUTH-01 · Dominio y Staff activo confirmados en [D-05 y P-02](../decisions.md). Revisar la [propuesta de audiencia External](../integrations.md), la cuenta de prueba, los permisos, los orígenes autorizados, la vigencia y el cierre de sesión.
- [ ] AUTH-02 · Especificar los contratos propuestos POST `/api/auth/google`, GET `/api/auth/me` y POST `/api/auth/logout`. Validar identidad y dominio en la API, vincular solo a Staff activo y proteger cada ruta privada.
- [ ] AUTH-03 · Integrar login, restauración automática de sesión, cabecera, guardas de navegación y cierre de sesión. Comprobar recarga y expiración desde el dominio de Vercel.
- [ ] AUTH-04 · Probar una cuenta corporativa real con Staff activo, identidad sin Staff o con Staff inactivo, dominio ausente o distinto en el token, sesión vencida, acceso directo a la API sin sesión y cierre efectivo. No registrar tokens ni contraseñas.
