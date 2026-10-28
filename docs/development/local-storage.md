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

`features/choose-storage` contiene preferencias, copy y transferencias. App compone las dependencias y entrega el panel al perfil, sin imports ascendentes ni dependencias entre features. No se mezclan registros: cada transferencia reemplaza el destino completo y conserva el origen.

- Primera elección de Local: requiere conexión, consulta la última copia cloud y la guarda en IndexedDB antes de activar el modo. Si cloud está vacío, inicia vacío. Si ya hay datos locales, pide confirmación para reemplazarlos; si falla la consulta no abre un espacio vacío como alternativa.
- Reabrir un espacio ya Local: no consulta ni descarga cloud; conserva los cambios locales y permite uso offline.
- Cloud → Local: exige no tener cambios pendientes de sincronización. Tras la confirmación descarga de nuevo Supabase, reemplaza la copia local, elimina el borrador local antiguo y cambia el modo. La nube no se modifica.
- Local → Cloud: muestra que se reemplazará el destino por completo. Conserva la revisión de origen dentro del mismo registro IndexedDB que los datos. Si cloud difiere de esa revisión, o la copia local antigua no tiene referencia, pide una segunda confirmación. Un destino vacío no necesita esa segunda confirmación.
- La segunda confirmación autoriza una revisión concreta. Se consulta otra vez antes de guardar y la RPC existente compara `expected_revision` en el servidor. Si cambia mientras tanto, pide nueva confirmación; nunca reintenta sobrescrituras automáticamente.
- Tras la carga actualiza la referencia local y elimina el borrador cloud antiguo. Cambia a Cloud solo tras completar el guardado. Si falla, no elimina la copia local ni activa el destino.
- La comprobación de revisión local impide escribir encima de cambios de otra pestaña. Las transferencias usan puertos inyectables para revisar el flujo con una nube simulada, sin tocar datos reales.

Las bases existentes admiten el campo opcional `cloudRevision` sin cambiar su estructura ni borrar datos. Los dos almacenes no comparten una transacción: si el servidor confirma una carga pero se pierde la respuesta o falla la actualización de metadatos local, se conserva Local y el siguiente intento volverá a consultar y confirmar la nube.

El modo es por cuenta y navegador; otro dispositivo puede continuar usando su propia copia. No hay reconciliación, mezcla ni eliminación del origen. El control de revisiones protege únicamente el momento de la transferencia; otras sesiones pueden continuar haciendo cambios después.

## Apertura sin conexión

`register-offline.ts` registra un service worker únicamente en el build web. `prepare-web-build.mjs` genera su lista completa de HTML, fuentes y chunks, incluidos los cargados de forma diferida. La caché solo incluye archivos estáticos del mismo origen; no cachea APIs, sesiones ni datos financieros.

El primer acceso debe completar la descarga de estos archivos para poder abrir sin red. Una actualización espera el ciclo normal del service worker y no fuerza recargas con formularios abiertos. El servidor de desarrollo de Vite no habilita el worker; se verifica con `pnpm build:web` y `pnpm preview:web`.

Se solicita persistencia del navegador al elegir Local, pero puede rechazarse. Borrar el almacenamiento o perder el dispositivo queda fuera de la recuperación del modo local. No se agregan respaldos automáticos ni recordatorios.

## Comprobación manual

Se comprobaron once casos desde el navegador con IndexedDB real y un remoto simulado inyectado: descarga inicial con revisión, conservación de la referencia al editar, carga con revisión compartida, bloqueo ante cambios cloud, rechazo de confirmación antigua, reemplazo aprobado, conservación local ante fallo de red, confirmación al encontrar datos locales, reemplazo por cloud vacío, conflicto CAS durante la carga y rechazo de escrituras de una pestaña antigua. No se enviaron datos financieros a cuentas reales y la herramienta temporal se retiró del proyecto.

También se comprobó el perfil móvil, la confirmación del switch y el registro local tras detener el servidor. El acceso OAuth real y las transferencias a una cuenta remota no se ejecutaron en esta comprobación. Se mantienen RLS, límites de uso y la RPC de revisión existentes, sin cambios remotos ni publicación.
