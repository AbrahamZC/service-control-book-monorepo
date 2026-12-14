# Aviso al crear un servicio · SCB-05

La API entrega un evento por alta confirmada, incluidas las importaciones guardadas como servicios nuevos. El correo del creador se obtiene del Staff autenticado. El flujo de n8n decide si agrega otras direcciones fijas.

## Configurar el flujo

1. Crear un nodo [Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) con método POST y una ruta exclusiva. Usar **Header Auth** y el nombre `X-SCB-Token`. Generar un secreto aleatorio y guardarlo en la credencial del nodo y en Render. Configurar la respuesta inmediata con estado 200 o 202.
2. Conectar [Remove Duplicates](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.removeduplicates/) con **Remove Items Processed in Previous Executions**, **Value Is New** y `{{ $json.body.eventId }}` en **Value to Dedupe On**.
3. Conectar el proveedor de correo autorizado. Usar un asunto como «SCB · Servicio creado» y un mensaje de texto con el enlace de la tabla. Configurar reintentos del proveedor y revisar los fallos del nodo de correo en n8n.
4. Publicar el flujo y copiar **Production URL** al entorno del backend. Para pruebas aisladas usar **Test URL** solo mientras el nodo escucha. No confirmar en Git la URL, las claves ni datos reales.

| Campo del mensaje | Expresión de n8n |
| --- | --- |
| Para | `{{ $json.body.recipient }}` |
| ID interno | `{{ $json.body.serviceId }}` |
| Abrir servicio | `{{ $json.body.serviceUrl }}` |

## Render

| Variable | Valor |
| --- | --- |
| `N8N_WEBHOOK_URL` | URL HTTPS de producción. Omitirla desactiva los avisos. |
| `N8N_WEBHOOK_TOKEN` | El secreto compartido con el nodo de cabecera. Si se omite, SCB no envía la cabecera. |
| `CORS_ORIGIN` | Origen público de Vercel que ya usa SCB. La API forma el enlace con este valor. |

No se usa una clave de administración de n8n. Las variables se leen al arrancar la API. No se necesitan variables nuevas en la web ni una migración adicional para el webhook.

## Ejemplo ficticio para probar el mapeo

```json
{
  "event": "service.created",
  "eventId": "service.created:561300ad-f440-45b9-a44b-98a32a13ffff",
  "recipient": "creador@example.invalid",
  "serviceId": "561300ad-f440-45b9-a44b-98a32a13ffff",
  "serviceUrl": "https://scb.example.invalid/services?id=561300ad-f440-45b9-a44b-98a32a13ffff"
}
```

La API no espera al proveedor de correo para confirmar el servicio. Un 2xx confirma la recepción del webhook. Ante un error de red, 408, 429 o 5xx hace como máximo dos reintentos, tras 0,5 s y 2 s, con el mismo `eventId` y la cabecera `Idempotency-Key`. Cada intento tiene un límite de cuatro segundos. No se siguen redirecciones. Los reintentos viven en memoria y pueden perderse si el proceso termina abruptamente. Ante un fallo definitivo, revisar el mensaje `[n8n] Aviso de alta sin confirmar` y el ID en Render. Comprobar el historial de n8n antes de reenviar. Si el proveedor falló tras la deduplicación, recuperar la ejecución desde el nodo de correo.

## Comprobación publicada

Crear un servicio de prueba y verificar en n8n y en el buzón del creador que se recibió un solo aviso. Abrir el enlace en una sesión activa y en una ventana privada. Esta última debe pedir Google y mostrar el mismo detalle después del acceso autorizado. Editar el mismo servicio y provocar un alta duplicada. Ninguno de los dos debe generar otro aviso.
