# Ambientes y despliegue

## Entradas y datos

`pnpm dev` abre el simulador protegido: demo, datos locales y compilación en `dist/client`. `pnpm dev:web` abre `/web.html` sin marco ni teclado simulado. La entrada web usa Supabase Auth, requiere URL y clave publishable y se distribuye en `dist/web/index.html`.

El primer acceso web requiere Google e internet. Después permite elegir Local o Cloud; no abre una demo si falla una carga. Al elegir Local por primera vez consulta Supabase y copia sus datos a IndexedDB. Las reaperturas locales no descargan la nube. Consulta [guardado local y cloud](local-storage.md).

## Supabase dev

- Proyecto `my-nance-dev`, organización `jbzuloaga`.
- Referencia `lupblpcwfqwbkptgxmxq`, región São Paulo (`sa-east-1`).
- El proyecto original `my-nance` permanece separado.
- Plan Free confirmado al configurar la integración. No se contrataron ampliaciones.
- Registro público y acceso anónimo desactivados. La interfaz usa Google; la configuración administrativa puede conservar otros métodos de Auth.

La URL y la clave publishable están en `.env.local`, ignorado por Git. Usa `.env.example` como guía para otro equipo. Nunca incluyas claves secretas, service_role, contraseñas ni tokens administrativos en variables `VITE_*`.

Para ingresar a dev, el administrador invita o habilita la cuenta y la persona continúa con Google desde la interfaz. La configuración del proveedor y de los retornos se documenta en [acceso con Google](google-login.md). No se comparten contraseñas ni credenciales administrativas.

Las migraciones locales coinciden con el historial remoto. Para reproducirlas en otra instancia, enlaza la CLI al proyecto correcto, revisa `supabase db push --dry-run` y aplica `supabase db push`. Descubre los comandos con `--help`. No vuelvas a aplicar manualmente migraciones ya registradas.

## Sincronización

La carga remota termina antes de montar las finanzas. Otro dispositivo ve los cambios al abrir o recargar la app; no hay actualización en tiempo real. Un repositorio inyectado conserva la arquitectura FSD y el modelo financiero. Los guardados se agrupan durante 1,5 segundos y se envían de uno en uno. Cada escritura exige la revisión anterior; un conflicto detiene las escrituras y ofrece exportación o recarga explícita, sin sobrescribir la otra versión.

Los pendientes de sincronización están en localStorage con una clave por pestaña (`…:outbox:<tabId>`), separados por proyecto y usuario; sobreviven al cierre del navegador. Una pestaña nueva adopta los pendientes de pestañas cerradas, detectadas con Web Locks. Los borradores siguen en sessionStorage. La app advierte antes de cerrar y bloquea su botón de cierre de sesión mientras hay pendientes. Tras un fallo de red se reintenta una vez por cada evento `online`; conflictos y límites solo se reintentan a petición del usuario. Un respaldo JSON se restaura solo desde el perfil, con confirmación.

## GitHub y Cloudflare

El repositorio es privado. Quality comprueba las capas, integridad del simulador, formato y ambas compilaciones. Los pushes a `develop-pe` activan Cloudflare Workers Builds; el workflow de GitHub Deploy dev permanece manual como respaldo.

Deploy dev es manual, solo desde `develop-pe`, y exige `build:dev`, que rechaza otro proyecto Supabase o una clave distinta del formato publishable. Configura las variables del repositorio `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Son configuración pública del cliente, no credenciales administrativas.

Para el workflow manual de respaldo, configura en el repositorio privado de GitHub los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`, con permisos mínimos para el Worker. El destino es `my-nance-dev`, con assets estáticos y fallback SPA. No hay configuración de producción. El despliegue automático de dev se realiza desde Workers Builds, descrito en Ramas.

En local, `pnpm exec wrangler login` renueva la sesión y `pnpm deploy:dev` compila y despliega. El despliegue dev está publicado y verificado en `https://my-nance-dev.jbzuloaga.workers.dev/`. La revisión vigente se consulta en `/version.json` (versión, commit, rama y fecha de build, sin caché) o al final del perfil. El commit proviene de `WORKERS_CI_COMMIT_SHA` en Workers Builds, de `GITHUB_SHA` en Actions o de git en local.

La sesión local de Wrangler está activa mediante OAuth, con permisos de lectura de cuenta/usuario y escritura de scripts/rutas de Workers. No se copiaron credenciales OAuth al repositorio ni a GitHub. El despliegue manual desde el equipo está validado; el workflow de GitHub sigue necesitando los secretos de Cloudflare indicados arriba.

Supabase Auth tiene Site URL `https://my-nance-dev.jbzuloaga.workers.dev` y un retorno permitido exacto `https://my-nance-dev.jbzuloaga.workers.dev/`, sin comodines. El registro público sigue cerrado. La gestión de usuarios y proveedores continúa en el panel administrativo durante dev.

Los datos financieros están protegidos por Auth y RLS. Un repositorio privado no hace privada la página de acceso. Si también necesitas restringir el sitio completo, configura Cloudflare Access.

## Verificación

Consulta [seguridad y consumo](security-and-costs.md).

La verificación del despliegue confirmó HTTPS 200, carga del acceso en navegador, fuente publicada, fallback SPA y cabeceras CSP, nosniff, no-referrer y protección frente a iframes. No se creó un usuario ni se probó un ingreso con credenciales reales durante el despliegue.

## Ramas

`main` conserva la versión estable. `develop-pe` es la rama del ambiente dev y apunta al Worker existente `my-nance-dev`. Las correcciones de autenticación y fecha de movimientos se incorporan a ambas ramas.

La vinculación automática está guardada en Cloudflare Workers Builds con repositorio `julioBZ25/my-nance`, rama de despliegue `develop-pe`, instalación con pnpm, compilación `pnpm check:architecture && pnpm check:runtime && pnpm format:check && pnpm build:dev` y despliegue `pnpm exec wrangler deploy --env dev`. Se desactivan builds de otras ramas para evitar previews y consumo innecesario. Las variables de compilación `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` son las públicas de Supabase dev; no se añade el secreto de Google al build.

El workflow de GitHub permanece manual como respaldo y rechaza `main`; no se usa un environment de GitHub para evitar depender de funciones no disponibles en el plan actual del repositorio privado. El despliegue nativo de Cloudflare no necesita copiar su token a GitHub. La asociación se verificó en el panel: `develop-pe` como rama principal del Worker dev, builds habilitados y previews desactivadas. La etiqueta «Production branch» de Cloudflare corresponde aquí al despliegue principal de `my-nance-dev`; no crea un ambiente de producción de My-nance.

Workers Builds usa el token administrado `my-nance-dev Workers Builds`, reducido a `Workers Scripts: Edit` en la cuenta de dev. No se copia su valor a GitHub ni al repositorio. El token temporal creado fuera de Builds fue eliminado con autorización del propietario. La versión mayor de Node está fijada en `.node-version`; pnpm usa la versión exacta declarada en `packageManager`.
