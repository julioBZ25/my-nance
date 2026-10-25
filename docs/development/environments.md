# Ambientes y despliegue

## Estado actual

El código de producto mantiene su arquitectura FSD. Existen dos entradas independientes: `index.html` para el simulador protegido y `web.html` para navegador real. La compilación web genera `dist/web/index.html`, copia solo las fuentes públicas y usa controles nativos. El simulador mantiene su compilación en `dist/client`.

La aplicación todavía guarda en localStorage. Instalar el SDK y preparar la migración no activa autenticación ni sincronización. No despliegues esta versión como un servicio de respaldo financiero. Los datos del navegador no se suben automáticamente.

## GitHub privado

`main` contiene el código verificado. El flujo Quality verifica arquitectura, runtime, formato, regresiones y ambas distribuciones. Un push no publica la app. El despliegue se inicia manualmente con Deploy dev sobre `main`.

No se versionan archivos .env, credenciales, datos del navegador, dependencias ni distribuciones. No cambies la visibilidad del repositorio al conectar Cloudflare.

## Cloudflare dev

1. Usa tu cuenta existente y crea el entorno `dev` del repositorio en GitHub.
2. Crea un token de Cloudflare limitado a la cuenta y con permiso de edición de Workers Scripts. Guarda `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` como secretos del entorno dev de GitHub.
3. Ejecuta primero Quality y comprueba su resultado. Después inicia Deploy dev manualmente. Se publica el Worker `my-nance-dev`, con assets estáticos y fallback SPA. No existe configuración de producción.
4. Si el dev debe ser privado, configura Cloudflare Access para su dominio. Un repositorio privado no protege la URL del Worker; `noindex` tampoco controla el acceso.

Alternativa desde tu equipo: `pnpm exec wrangler login`, `pnpm exec wrangler whoami`, `pnpm deploy:dev`. Nunca pegues el token en el chat ni lo incluyas en código. No ejecutes simultáneamente despliegues desde el panel de Cloudflare y desde GitHub Actions.

## Supabase dev disponible

Proyecto: `my-nance-dev`, organización `jbzuloaga`, referencia `lupblpcwfqwbkptgxmxq`, región São Paulo (`sa-east-1`). El proyecto original `my-nance` se mantiene separado. El coste cotizado al crear dev fue de US$0 al mes; revisa las cuotas del plan antes de cambiar recursos.

La migración `20261025231502_finance_workspaces.sql` está aplicada. Pasaron las ocho comprobaciones de acceso, revisión y aislamiento con datos temporales dentro de una transacción revertida. El análisis de seguridad de Supabase no devolvió advertencias. La función pública de escritura usa permisos del invocador y delega en una función privada que valida la identidad autenticada y la revisión.

La interfaz todavía no usa este proyecto: Auth y sincronización siguen pendientes. No vuelvas a aplicar manualmente esta migración ni la dupliques con otra versión. Al enlazar la CLI, comprueba que el historial local y remoto coincidan.

## Reproducir Supabase dev

1. Crea una cuenta en Supabase y un proyecto dedicado `my-nance-dev`. Elige una región cercana a tus usuarios y guarda la contraseña de base de datos en un gestor de contraseñas.
2. Con la CLI oficial de Supabase, inicia sesión, enlaza el proyecto por su referencia y revisa la migración con `supabase db push --dry-run`. Aplica luego `supabase db push` al proyecto dev correcto.
3. En una instancia local de Supabase ejecuta `supabase test db` para verificar `supabase/tests/workspace_access.sql`. Estas pruebas requieren pgTAP y no se sustituyen por las pruebas de interfaz. También se verificaron en el proyecto dev mediante una transacción revertida.
4. Conserva URL y clave publishable de dev en `.env.local`, usando `.env.example` como guía. Solo son configuración futura: la UI aún no las consume. No uses `service_role`, claves secretas ni contraseña de base de datos en variables `VITE_*`.
5. Configura Auth con el origen dev y sus URLs de retorno exactas. Para acceso cerrado, deshabilita registros públicos e invita usuarios de prueba.

La migración guarda un agregado JSON por usuario para conservar el modelo financiero existente. RLS permite leer solo el registro propio. La función de escritura usa la identidad autenticada, evita modificar otros usuarios y rechaza revisiones antiguas para no sobrescribir cambios concurrentes. No hay políticas públicas ni lectura anónima.

## Trabajo pendiente para activar Supabase

Implementar sesión y acceso, cargar el registro del usuario antes de montar el espacio financiero e inyectar el repositorio mediante el contrato existente. Serializar escrituras con revisión, mostrar estado de sincronización y permitir recuperación de errores. Separar borradores por usuario y proyecto. Ofrecer importación local explícita con revisión; nunca importar automáticamente datos de demo o de otro usuario.

Verificar con dos cuentas que no puedan leer ni escribir datos ajenos, recarga, cierre de sesión, pérdida de red y conflicto entre pestañas. Solo después cambiar los textos de guardado local por sincronización. Mantener bases y credenciales independientes para producción cuando exista ese ambiente.

## Referencias

- [Cloudflare: assets y SPA](https://developers.cloudflare.com/workers/static-assets/)
- [Cloudflare: configuración de Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Supabase: claves API](https://supabase.com/docs/guides/getting-started/api-keys)
- [Supabase: seguridad de datos](https://supabase.com/docs/guides/database/secure-data)
