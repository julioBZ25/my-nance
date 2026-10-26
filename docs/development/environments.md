# Ambientes y despliegue

## Entradas y datos

`pnpm dev` abre el simulador protegido: demo, datos locales y compilación en `dist/client`. `pnpm dev:web` abre `/web.html` sin marco ni teclado simulado. La entrada web usa Supabase Auth, requiere URL y clave publishable y se distribuye en `dist/web/index.html`.

La versión web no entra en modo local si falta configuración o falla la carga. No importa datos de la demo. Un usuario nuevo empieza sin meses ni movimientos.

## Supabase dev

- Proyecto `my-nance-dev`, organización `jbzuloaga`.
- Referencia `lupblpcwfqwbkptgxmxq`, región São Paulo (`sa-east-1`).
- El proyecto original `my-nance` permanece separado.
- Plan Free confirmado al configurar la integración. No se contrataron ampliaciones.
- Registro público y acceso anónimo desactivados. Email/contraseña habilitado.

La URL y la clave publishable están en `.env.local`, ignorado por Git. Usa `.env.example` como guía para otro equipo. Nunca incluyas claves secretas, service_role, contraseñas ni tokens administrativos en variables `VITE_*`.

Para ingresar, el administrador crea un usuario de prueba con correo y contraseña desde Auth > Users del proyecto dev. El usuario introduce sus credenciales en la app. Este flujo no requiere enviar correos desde la aplicación. No se creó una contraseña inicial ni una cuenta compartida. El alta y la gestión de contraseñas siguen en el panel administrativo durante dev; no hay recuperación de contraseña en la interfaz.

Las migraciones locales coinciden con el historial remoto. Para reproducirlas en otra instancia, enlaza la CLI al proyecto correcto, revisa `supabase db push --dry-run` y aplica `supabase db push`. Descubre los comandos con `--help`. No vuelvas a aplicar manualmente migraciones ya registradas.

## Sincronización

La carga remota termina antes de montar las finanzas. Otro dispositivo ve los cambios al abrir o recargar la app; no hay actualización en tiempo real. Un repositorio inyectado conserva la arquitectura FSD y el modelo financiero. Los guardados se agrupan durante 1,5 segundos y se envían de uno en uno. Cada escritura exige la revisión anterior; un conflicto detiene las escrituras y ofrece exportación o recarga explícita, sin sobrescribir la otra versión.

Los pendientes y borradores están en sessionStorage, separados por proyecto y usuario. Sobreviven a una recarga de la misma pestaña, no al cierre completo de su sesión. La app advierte antes de cerrar y bloquea su botón de cierre de sesión mientras hay pendientes. Ante error se conservan, se permite exportar JSON y se reintenta solo a petición del usuario. Un respaldo JSON descargado no se importa automáticamente.

## GitHub y Cloudflare

El repositorio es privado. Quality comprueba las capas, integridad del simulador, formato, regresiones, acceso web con servicios simulados y ambas compilaciones. Un push no despliega la aplicación.

Deploy dev es manual, solo desde `main`, y exige `build:dev`, que rechaza otro proyecto Supabase o una clave distinta del formato publishable. Configura las variables del repositorio `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Son configuración pública del cliente, no credenciales administrativas.

Configura en el entorno dev de GitHub los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`, con permisos mínimos para el Worker. El destino es `my-nance-dev`, con assets estáticos y fallback SPA. No hay configuración de producción ni despliegue automático por push.

En local, `pnpm exec wrangler login` renueva la sesión y `pnpm deploy:dev` compila y despliega. El despliegue dev está publicado y verificado en `https://my-nance-dev.jbzuloaga.workers.dev/`. La revisión de aplicación desplegada es `8f502459c7a4b8cb2432892c8d4220a2f2c8b356` y la versión de Cloudflare es `fabd9adc-e1fa-4f26-8d58-75ce8581ace7`.

La sesión local de Wrangler está activa mediante OAuth, con permisos de lectura de cuenta/usuario y escritura de scripts/rutas de Workers. No se copiaron credenciales OAuth al repositorio ni a GitHub. El despliegue manual desde el equipo está validado; el workflow de GitHub sigue necesitando los secretos de Cloudflare indicados arriba.

Supabase Auth tiene Site URL `https://my-nance-dev.jbzuloaga.workers.dev` y un retorno permitido exacto `https://my-nance-dev.jbzuloaga.workers.dev/`, sin comodines. El registro público sigue cerrado. El alta y la gestión de contraseñas continúan en el panel administrativo durante dev.

Los datos financieros están protegidos por Auth y RLS. Un repositorio privado no hace privada la página de acceso. Si también necesitas restringir el sitio completo, configura Cloudflare Access.

## Verificación

`pnpm check:cloud` consulta la configuración real de Auth y comprueba que los endpoints de lectura, escritura y consumo rechacen solicitudes anónimas. No usa credenciales de usuario ni imprime claves.

Las suites SQL `supabase/tests/workspace_access.sql` y `supabase/tests/usage_limits.sql` verifican 21 condiciones en la base real dentro de transacciones revertidas. Incluyen aislamiento, revisiones, tamaño, topes diarios/mensuales y acceso al contador. No dejan usuarios ni movimientos. En local se ejecutan mediante `supabase test db` con pgTAP.

`pnpm test:cloud` verifica la interfaz con respuestas de Supabase simuladas, incluidos error de credenciales, aislamiento entre cuentas, recarga, guardado, desconexión, conflicto y límite alcanzado. La prueba de un ingreso real con credenciales válidas requiere que el propietario cree su usuario de prueba; no se ha simulado una cuenta real en el proveedor.

Consulta [seguridad y consumo](security-and-costs.md).

La verificación del despliegue confirmó HTTPS 200, carga del acceso en navegador, fuente publicada, fallback SPA y cabeceras CSP, nosniff, no-referrer y protección frente a iframes. No se creó un usuario ni se probó un ingreso con credenciales reales durante el despliegue.
