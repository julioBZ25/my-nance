# Guardado local y cloud

## Flujo

El primer acceso usa Google mediante Supabase Auth y requiere internet. Después se elige Local o Cloud. Cloud permanece habilitado sin cobros. No se agregan eventos de analítica ni se transmiten registros financieros en modo local.

Local conserva la identidad del último espacio autorizado en este navegador para abrirlo sin renovar sesión. Es una comodidad de dispositivo de confianza, no una nueva autenticación: cualquier persona con acceso al perfil del navegador puede abrir ese espacio. Salir elimina ese acceso recordado, conserva los registros y exige sesión para volver. Las bases se separan por proyecto Supabase e identificador de usuario; esa separación no cifra los datos.

La base local mantiene el mismo `Store` que Supabase: `months`, `tx` y `personal`. No transforma identificadores, fechas ni importes. No importa datos de demo. Los borradores locales usan una clave de localStorage separada por proyecto y usuario; los borradores cloud siguen siendo de sesión.

## IndexedDB paso a paso

La implementación está en `src/entities/finance/api/indexed-db-repository.ts` y tiene comentarios breves para estudiar las operaciones.

1. `indexedDB.open(nombre, 1)` abre la base de la cuenta. Si no existe, la crea.
2. `onupgradeneeded` crea el object store `finance`. Las siguientes versiones deberán migrar datos aquí sin destruirlos.
3. Una transacción `readonly` recupera `workspace` y valida el modelo existente.
4. `save()` abre una transacción `readwrite`, compara la revisión y escribe el nuevo estado. La comparación y la escritura ocurren juntas para detectar cambios de otra pestaña.
5. `oncomplete` confirma el guardado. Solo entonces se actualiza la interfaz y se muestra éxito. Si falla, se conserva el formulario.
6. `onversionchange` cierra la conexión para permitir futuras actualizaciones; una apertura bloqueada ofrece cerrar otras pestañas.

`FinanceRepository` permite guardado asíncrono. Los controladores esperan un resultado antes de navegar, limpiar el borrador o mostrar éxito. El simulador conserva su adaptador anterior; cloud conserva su cola de pendientes.

## Cambio desde el perfil

`features/choose-storage` contiene preferencias, copy y transferencias. App compone las dependencias y entrega el panel al perfil, sin imports ascendentes ni dependencias entre features.

- Activar muestra confirmación y un resumen de registros. Requiere sesión válida y conexión. Consulta cloud, bloquea si ya contiene movimientos o presupuestos y usa su revisión para evitar sobrescribir cambios concurrentes. Solo después de guardar cambia el modo. La copia local permanece.
- Desactivar exige no tener sincronizaciones pendientes. Primero escribe el estado cloud actual en IndexedDB y después cambia a Local. No borra datos de Supabase.
- Si la sesión del espacio local recordado necesita verificarse, se abre el acceso. Una vez dentro, el usuario vuelve a confirmar la carga.
- Volver a activar con registros cloud existentes sigue bloqueado: no se implementan mezcla ni reemplazo en esta versión.

## Apertura sin conexión

`register-offline.ts` registra un service worker únicamente en el build web. `prepare-web-build.mjs` genera su lista completa de HTML, fuentes y chunks, incluidos los cargados de forma diferida. La caché solo incluye archivos estáticos del mismo origen; no cachea APIs, sesiones ni datos financieros.

El primer acceso debe completar la descarga de estos archivos para poder abrir sin red. Una actualización espera el ciclo normal del service worker y no fuerza recargas con formularios abiertos. El servidor de desarrollo de Vite no habilita el worker; se verifica con `pnpm build:web` y `pnpm preview:web`.

Se solicita persistencia del navegador al elegir Local, pero puede rechazarse. Borrar el almacenamiento o perder el dispositivo queda fuera de la recuperación del modo local. No se agregan respaldos automáticos ni recordatorios.

## Comprobación manual

Con una identidad ficticia aislada se completó el presupuesto, se recargó la página y se comprobó que IndexedDB conserva el saldo. Se detuvo el servidor y se abrió de nuevo el perfil desde caché; se registró un ingreso adicional sin servidor y el saldo pasó de 4000 a 4100. Se revisó la confirmación del switch sin transmitir datos a ninguna cuenta real. La verificación temporal no forma parte del repositorio.

El acceso OAuth real y las transferencias a una cuenta remota no se ejecutaron en esta comprobación. Se mantienen las políticas RLS y RPC existentes; no se modificó la configuración remota ni se publicó el cambio.
