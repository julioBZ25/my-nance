# Instalación como app web

La entrada web incluye un manifiesto, iconos PNG de 192 y 512 píxeles, icono Apple de 180 píxeles y presentación standalone. Dev se instala como «My-nance Dev» para distinguirlo de una futura versión estable. El simulador móvil conserva su entrada y recursos.

## iPhone

Abre la URL HTTPS en Safari, comparte y elige «Añadir a pantalla de inicio». Activa «Abrir como app web» si aparece. Abre el nuevo icono e inicia sesión con Google con internet. La instalación no requiere App Store.

La app instalada puede tener almacenamiento y sesión separados de Safari. No se debe asumir que los datos locales existentes se transfieren al instalar. Si hay datos que conservar, activa Cloud desde el espacio original y termina la carga antes de abrir el nuevo espacio; al elegir Local por primera vez allí se descarga la copia de la nube. Instalar la app no crea por sí solo un respaldo.

## Apertura sin conexión y actualizaciones

El service worker se registra solo en la compilación web. Precarga HTML, archivos compilados, fuentes, manifiesto e iconos. No guarda respuestas de Auth ni datos de las API. Las finanzas siguen en IndexedDB o Supabase según el modo seleccionado.

Las navegaciones controladas abren el HTML de la misma versión que sus recursos en caché. Así una actualización no mezcla HTML nuevo con archivos antiguos. Cuando el nuevo worker queda instalado, la app muestra «Hay una nueva versión de My-nance» con el botón «Actualizar». Solo al pulsarlo se envía SKIP_WAITING y se recarga; la advertencia de cambios pendientes sigue aplicando. Al cerrar todas las ventanas de la app y volver a abrirla puede activarse la versión nueva. El registro comprueba actualizaciones al abrir; no hay sondeo periódico.

El primer acceso y la preparación de la caché requieren internet. El modo Local recordado permite aperturas posteriores sin conexión; Cloud y el inicio de sesión siguen necesitando conexión. El sistema o la persona pueden eliminar los datos del sitio.

El aviso de actualización consulta `/version.json` y muestra el commit nuevo. Tras pulsar «Actualizar», el perfil debe mostrar ese mismo commit. `/version.json` no entra en la caché del service worker.

## Verificación

Ejecuta pnpm build:web y sirve dist/web por HTTPS o localhost con retorno de rutas a index.html. pnpm dev:web no registra el worker. Comprueba manifiesto e iconos, instalación y reapertura, login de Google desde el icono, rutas internas, reapertura local sin conexión y actualización con una ventana antigua abierta.

La validación final de instalación, retorno OAuth y almacenamiento independiente requiere un iPhone físico.

Referencias: [instalación en iPhone](https://support.apple.com/en-eg/guide/iphone/iphea86e5236/ios), [apps web en WebKit](https://webkit.org/blog/13878/), [manifiesto](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest).

## Navegación en Safari y Cloudflare

Cloudflare redirige /index.html hacia /. La precarga obtiene el HTML desde / con redirect: error y lo guarda con la clave interna /index.html. Antes de devolver una respuesta de navegación redirigida se reconstruye como Response, conservando cuerpo, estado y cabeceras. Esto evita que Safari rechace el retorno de Google con «Response served by service worker has redirections».

La versión de caché incluye los recursos y el código del worker: una corrección del worker genera una caché independiente. Para recibirla se cierran todas las ventanas de la app y del sitio, se abre con internet, se vuelve a cerrar y se reabre si había un worker esperando. No es necesario borrar IndexedDB ni datos del sitio.
