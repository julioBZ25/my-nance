# Seguridad y consumo de dev

## Controles aplicados

La base usa RLS para que cada usuario lea solo su espacio. No concede escrituras directas a clientes. Las funciones públicas usan permisos del invocador y delegan en funciones privadas con identidad autenticada, revisión y límites. El contador no tiene lectura ni escritura directa para usuarios de la app; su política deniega acceso. El endpoint de consumo expone solo contadores agregados y tamaño de datos, sin identidades ni contenido financiero ajeno.

El cliente solo usa una clave publishable. Los datos recibidos se validan antes de abrir el espacio financiero. El cambio de usuario desmonta el espacio anterior. No se vuelcan movimientos ni contraseñas en registros, ni se importan datos locales automáticamente.

La distribución web incluye CSP, protección frente a iframes, nosniff, política de referencia y permisos del navegador restringidos. CSP permite scripts propios y conexiones al origen de Supabase configurado. Las reglas `_headers` se aplican al servir assets desde Cloudflare; Vite preview no las aplica por sí mismo.

El análisis de seguridad de Supabase no devolvió avisos después de las migraciones. La auditoría de dependencias de producción no encontró vulnerabilidades conocidas. Esto no es una certificación: repite las comprobaciones al cambiar permisos, dependencias o ambiente. El índice nuevo del contador puede aparecer inicialmente como no utilizado; cubre la relación de usuario y evita búsquedas completas al borrar una cuenta.

## Límites internos

| Recurso                         | Tope de dev   | Acción                                                |
| ------------------------------- | ------------- | ----------------------------------------------------- |
| Espacios financieros            | 10            | Rechazar nuevas creaciones al alcanzar el tope        |
| Datos por usuario               | 262.144 bytes | Rechazar el guardado que exceda el tamaño             |
| Guardados diarios por cuenta    | 500           | Rechazar nuevas escrituras hasta el siguiente día UTC |
| Guardados mensuales por cuenta  | 5.000         | Rechazar nuevas escrituras hasta el siguiente mes UTC |
| Guardados mensuales de todo dev | 10.000        | Rechazar nuevas escrituras hasta el siguiente mes UTC |

Los topes se comprueban en el servidor bajo un bloqueo transaccional, por lo que pestañas o clientes simultáneos no pueden saltárselos. Se cuentan solo escrituras confirmadas; los rechazos y conflictos no consumen guardados. Las métricas históricas son contadores, sin copias de movimientos financieros.

La interfaz avisa al 70%, 85% y 95% y muestra el límite alcanzado al 100%. Consulta consumo al abrir la cuenta, después de confirmar un lote de cambios y al actualizar manualmente. No hay polling, Realtime, subidas a Storage, Edge Functions ni tareas programadas de la app. Los cambios próximos se agrupan y los fallos no disparan reintentos automáticos continuos.

Al alcanzar un tope, los datos existentes siguen legibles. La app mantiene los cambios pendientes en la pestaña y permite exportarlos. No aumenta cuotas ni contrata recursos automáticamente.

## Qué cubren los avisos

Los contadores representan esta aplicación, no toda la factura del proveedor. El tamaño obtenido con `pg_database_size` es una referencia y no una medición oficial de facturación. La referencia Free de base de datos es 500 MB; el plan también tiene cuotas de transferencia y usuarios activos que no se deducen de estos contadores.

El plan de la organización se confirmó como Free mediante la API de Supabase. Su documentación indica que no cobra mientras se usa Free, aunque puede restringir el servicio al exceder cuotas. Mantén la organización en Free para esta etapa. No cambies a Pro, actives ampliaciones ni deshabilites un Spend Cap sin revisar antes el presupuesto. Un Spend Cap de un plan de pago no equivale a un techo universal de factura.

Los avisos son visibles en la app. No se configuraron correos, alertas externas ni seguimiento automático de la facturación. Revisa también el panel Usage de la organización: sus cuotas pueden compartirse con otros proyectos. La interfaz no consulta ni modifica la suscripción.

Cloudflare está preparado para servir assets estáticos directamente, sin lógica dinámica de la app ni servicios adicionales. La versión dev está desplegada en `https://my-nance-dev.jbzuloaga.workers.dev/`, con cabeceras de seguridad verificadas en la respuesta HTTPS. No se modificó el plan de Cloudflare ni se añadieron servicios de pago; no se ha auditado la facturación general de esa cuenta.

Los jobs de GitHub Actions tienen un máximo de 10 minutos y Quality cancela ejecuciones anteriores de la misma rama. No se añaden ejecuciones programadas ni archivos de pruebas como artifacts remotos. Estos controles reducen consumo, pero no sustituyen las cuotas y presupuestos de facturación de GitHub.

## Referencias

- [Supabase: control de costes](https://supabase.com/docs/guides/platform/cost-control)
- [Supabase: cuotas del plan](https://supabase.com/pricing)
- [Supabase: permisos y RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Cloudflare: facturación de assets estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- [Cloudflare: cabeceras de assets](https://developers.cloudflare.com/workers/static-assets/headers/)
