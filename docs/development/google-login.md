# Acceso con Google en dev

## Estado

El código del acceso está preparado. El proveedor Google todavía necesita su cliente OAuth en Google Cloud y la configuración privada en Supabase antes de activarlo. La app publicada mantiene su acceso actual mientras esa configuración está pendiente.

La pantalla consulta los métodos habilitados en Supabase. Cuando Google esté habilitado, muestra «Continuar con Google» y deja el acceso con contraseña como alternativa plegada. Si Google está deshabilitado, conserva el formulario actual. La consulta ocurre al abrir el acceso y al reintentar expresamente; no hay polling.

## Permisos e invitados

Solo se solicitan `openid`, `email` y `profile`, con selección explícita de cuenta. No se piden permisos de Gmail, Drive ni Calendar. El cliente usa PKCE y retorna a la misma ruta y origen de la app; no toma destinos arbitrarios de parámetros del enlace.

El registro público de Supabase permanece deshabilitado. Cada persona debe tener previamente su usuario provisionado por el administrador con el mismo correo de Google. No basta con compartir el enlace ni con añadir usuarios de prueba en Google Cloud. Supabase enlaza automáticamente una identidad Google verificada con el usuario existente del mismo correo y mantiene su UUID y datos.

Los usuarios de prueba de Google, si la pantalla de consentimiento está en modo de pruebas, son una configuración adicional del proveedor y no sustituyen la restricción de Supabase. No se envían invitaciones desde herramientas ni desde la app sin una instrucción explícita del propietario.

El retorno muestra un mensaje claro si el correo no tiene acceso, el usuario cancela o falta el verificador PKCE. Los detalles técnicos del proveedor no se muestran y se retiran los parámetros de error del enlace. Si una invitación devuelve tokens en el fragmento, se eliminan del enlace y se pide continuar con Google; no se cambian las garantías de PKCE ni se comparte ese fragmento como URL de acceso.

## Configuración del proveedor

1. Usar un proyecto dedicado de Google Cloud, preferiblemente `my-nance-dev`. No vincular facturación ni activar APIs de datos o servicios de pago. El propietario autorizó la creación y el proyecto `my-nance-dev` ya existe en su cuenta Google `jbzuloaga@gmail.com`, sin organización. El panel de facturación confirmó que no tiene una cuenta vinculada.
2. Configurar Google Auth Platform con marca My-nance dev, correo de soporte del propietario y audiencia externa de pruebas si corresponde. Los datos de marca y contacto están preparados en el asistente. La aceptación de la Política de Datos del Usuario de Google está pendiente del propietario; todavía no se ha creado el cliente OAuth ni copiado credenciales.
3. Crear un cliente OAuth de tipo aplicación web. Origen JavaScript: `https://my-nance-dev.jbzuloaga.workers.dev`. Retorno del proveedor: `https://lupblpcwfqwbkptgxmxq.supabase.co/auth/v1/callback`.
4. Introducir Client ID y Client Secret directamente en Supabase > Authentication > Sign In / Providers > Google y habilitar ese proveedor. No pegar la credencial en el chat, el frontend, variables VITE ni GitHub. El propietario completa la entrada de esa credencial en el panel.
5. Mantener Site URL `https://my-nance-dev.jbzuloaga.workers.dev` y retorno permitido `https://my-nance-dev.jbzuloaga.workers.dev/`, sin comodines. Para probar OAuth local real deben autorizarse expresamente el origen y la ruta local; las pruebas automatizadas usan un proveedor simulado.
6. Provisionar en Supabase los correos autorizados y, cuando Google lo requiera, añadirlos también como usuarios de prueba del cliente OAuth. El administrador gestiona las invitaciones desde el panel.
7. Probar con una cuenta autorizada y otra no autorizada antes de retirar la alternativa de contraseña. No se activan registros públicos para facilitar este flujo.

## Verificación

Las pruebas del navegador cubren el intercambio real del SDK con un proveedor simulado, comparan el desafío SHA-256 con el verificador PKCE, comprueban la carga de datos solo después de autenticar, el error de no invitado, retorno vencido, proveedor deshabilitado y recuperación de errores de consulta. La suite anterior de persistencia y aislamiento sigue aplicando.

Una prueba real de Google requiere terminar la configuración externa y que el propietario elija su cuenta y autorice el consentimiento. No se considera verificado el acceso real por pasar las pruebas simuladas.

## Referencias

- [Google con Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [Vinculación de identidades](https://supabase.com/docs/guides/auth/auth-identity-linking)
- [URLs de retorno](https://supabase.com/docs/guides/auth/redirect-urls)
