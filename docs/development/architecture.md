# Arquitectura FSD

El producto sigue [Feature-Sliced Design](https://feature-sliced.design/docs/reference). Se usan solo las capas que tienen responsabilidad real.

```text
src/
  app/                         Composición de la aplicación
    ui/FinanceApplication.tsx
  pages/
    login/                     /login
    home/                    /
    movements/               /movimientos
    budget/               /presupuesto
    settings/             /configuracion
  widgets/finance-workspace/   Contenedor financiero compartido
    model/                     Estado, navegación y controladores
    ui/                        Layout y componentes agrupados por flujo
  features/
    configure-budget/          Borrador y propuesta de distribución
    manage-transaction/        Construcción y validación de movimientos
    export-transactions/       Descarga de movimientos CSV
    backup-finance/            Respaldo JSON completo: exportar y restaurar
    authenticate/              Sesión y formulario de acceso
    sync-finance/              Cola, revisión y recuperación de pendientes
    monitor-usage/             Métricas y avisos de consumo
  entities/finance/
    api/                       Repositorios local y Supabase
    model/                     Tipos, cálculos y datos de demostración
  shared/
    api/supabase/              Cliente público de Supabase
    lib/                       Fecha, moneda y redondeo
    ui/                        Iconos y acceso al runtime móvil
```

## Dependencias

`app → pages → widgets → features → entities → shared`. Una capa puede usar cualquiera de las inferiores. Los slices de una misma capa no se importan entre sí. Cada slice, y cada segmento de Shared, expone su API en un `index.ts`; los imports internos pueden referenciar archivos de su propio slice.

El workspace compartido compone los casos de uso y mantiene el estado de navegación. App inyecta las páginas de cada ruta; el widget no importa páginas y las páginas no se importan entre sí. Cada pantalla recibe un contrato de datos y acciones limitado a su tarea; no recibe el workspace completo ni mantiene copias del saldo. Las features no importan páginas ni conocen su estado de React. El modelo financiero no importa React.

Los nombres cortos `Cat`, `Tx`, `Month` y `Store` se conservan como tipos del dominio para evitar una migración innecesaria de los datos. No se cambian claves de localStorage ni formas de los registros persistidos.

## Infraestructura protegida

Se conservan `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/mobile/`, los assets móviles y los archivos de runtime listados en `mobile-runtime.lock.json`.

- `src/Prototype.tsx` reexporta la aplicación FSD. Importa `app/index` explícitamente para evitar la colisión entre `app/` y `App.tsx` en macOS.
- `src/prototype.css` importa la hoja de estilos del workspace; mantiene compatible la entrada protegida.
- `src/shared/ui/mobile/index.ts` es la única puerta de acceso del producto al runtime externo a las capas FSD.
- `src/vite-env.d.ts` sigue siendo una declaración de Vite.

Estas excepciones son explícitas y no permiten imports ascendentes en los módulos del producto. El verificador de arquitectura comprueba capas, aislamiento de slices, APIs públicas e imports resolubles.

## Estilo

Prettier se aplica al código de producto y la documentación propia. No reformatea el runtime protegido. Los comentarios se reservan para reglas no evidentes; la propuesta de presupuesto documenta la fórmula 50/30/20 y su ajuste.

## Responsabilidad y contratos de pantalla

`useFinanceWorkspace` compone los controladores y adapta sus resultados a las pantallas. No implementa las reglas de edición, eliminación ni configuración.

- `useFinanceNavigation`: rutas, pestañas, filtros, foco y teclado.
- `useFinanceStore`: estado financiero y persistencia a través de un repositorio inyectable.
- `useFinanceFeedback`: errores, avisos y duración de los mensajes.
- `features/manage-transaction/model/use-transaction-controller.ts`: formulario y acciones de movimientos, recuperación, eliminación, deshacer y preparación de pagos fijos.
- `features/configure-budget/model/use-budget-controller.ts`: configuración, borrador, revisión y transiciones de presupuesto. Recibe puertos de navegación, persistencia y mensajes.
- `selectFinanceMonth`: lectura y derivación de los datos del mes, sin efectos.

Los contratos no dependen del tipo retornado por el controlador. Cada página declara su contrato en `model/props.ts`. Los formularios declaran sus contratos en la feature correspondiente y los componentes internos pequeños los declaran junto a su UI. Los renderizadores de categorías y movimientos reciben sus propias interfaces mínimas.

Las features contienen las operaciones puras de validación y construcción de categorías, revisión de presupuesto y eliminación de movimientos. Editar y eliminar aportes comparten la comprobación de recuperaciones respaldadas. El JSX presenta los datos y dispara acciones; no escribe el store ni decide las restricciones financieras.

La validación de presupuesto sigue aceptando planes con déficit. Esta separación conserva las claves y el formato persistido, el flujo visual y la fórmula 50/30/20.

La composición cloud inyecta los repositorios en el workspace mediante `WorkspaceServices`. El simulador conserva sus adaptadores por defecto. La entrada web reemplaza los controles del simulador por controles nativos mediante su configuración de Vite.

## Rutas web

`pages/login` expone la página de acceso mediante su API pública y compone la feature `authenticate`. `app/model/router.ts` registra explícitamente el acceso público `/login` y compone las rutas `/login`, `/`, `/movimientos`, `/presupuesto` y `/configuracion` mediante History API. Las rutas privadas requieren sesión; el destino se conserva en esta pestaña durante el acceso y se valida contra la lista de rutas internas. Google retorna a `/`, ya autorizado en Supabase, y después se restaura el destino. No se amplían URLs permitidas ni se agregan comodines.

El workspace recibe un puerto de navegación opcional en `WorkspaceServices`: no importa el router de App. El simulador conserva su navegación local. La web actualiza la URL en las pestañas y cuenta, escucha Atrás/Adelante y restaura la vista al recargar. Los formularios y el onboarding conservan su estado interno y el sistema de borradores. Las rutas desconocidas ofrecen volver al inicio. Cloudflare conserva el fallback SPA y Vite web resuelve las mismas rutas durante el desarrollo.

Las páginas principales tienen su propia carpeta `ui` e `index.ts`. Los componentes transitorios que conserva el workspace se agrupan en `budget` (pagos fijos), `onboarding`, `account`, `period` y `balance`; no representan rutas independientes. Sus contratos siguen siendo proyecciones mínimas de datos y acciones. El workspace expone por su API pública los renderizadores financieros usados por las páginas. Los contratos de las páginas pertenecen a cada página.

## Composición del workspace

`FinanceWorkspace` conecta el modelo con tres componentes: `FinanceLayout` presenta scroll, navegación y avisos; `FinanceMainContent` compone las páginas principales y el mes vacío; `FinanceFlowContent` selecciona los flujos secundarios. Ninguno carga ni guarda datos.

`useFinanceWorkspace` conecta los controladores existentes mediante un contexto agrupado y adaptadores explícitos de páginas, flujos y layout. `initial-navigation` resuelve el arranque y los borradores; `workspace-actions` contiene las acciones de demo y exportación con dependencias explícitas. El estado financiero sigue teniendo una única fuente en `useFinanceStore` y las reglas permanecen en entities y features.

## Formularios por caso de uso

`features/manage-transaction` contiene el formulario de registro y edición, la confirmación de eliminación, su controlador y las operaciones de validación y construcción. `features/configure-budget` contiene selección de situación, configuración, revisión y recuperación o salida del borrador, junto con su controlador y persistencia de borradores. Sus componentes y controladores se consumen por las APIs públicas.

Los contratos de formulario pertenecen a cada feature y usan tipos del dominio; no importan el workspace ni otras features. Los controladores reciben los datos y puertos de guardado, navegación y feedback que necesitan. El workspace conecta esos puertos con el store y la navegación existentes. El campo reutilizable se encuentra en `shared/ui/form-field`, conectado a los controles del runtime.

## Contratos locales y conexiones explícitas

Las páginas `home`, `movements`, `budget` y `settings` definen sus datos y acciones en `model/props.ts`, sin heredar un contrato global del workspace. Las APIs públicas de cada página exportan sus contratos.

`WorkspaceContext` agrupa las fuentes por responsabilidad (selección del mes, navegación, feedback, presupuesto, movimientos y acciones). `page-props`, `flow-props` y `shell-props` conectan cada campo explícitamente con su fuente. No usan listas de nombres, `Object.fromEntries`, casts ni un objeto aplanado que pueda sobrescribir propiedades silenciosamente. `FinanceViews` deriva solo los contratos de las vistas inyectadas; el widget no depende de las páginas.

## Acceso y ciclo de vida de la cuenta

`CloudApplication` resuelve la configuración y compone `AuthGate` con `UserWorkspace`. `useAuthRoute` conecta la única suscripción de sesión existente con las rutas; `AuthGate` presenta el acceso, la espera o la ruta desconocida.

`useUserWorkspace` carga los datos por usuario y crea los adaptadores de sincronización y borradores. Expone estados excluyentes de carga, error o workspace listo; ignora respuestas tras desmontar y libera la sincronización al cambiar de usuario o recargar. `UserWorkspace` presenta esos estados y permite reintentar.

`ConnectedWorkspace` conecta las finanzas, los avisos de consumo y las acciones de sesión. La feature `sync-finance` posee `useSyncRecovery`, el respaldo descargable y `SyncStatusPanel`: reintento, conflictos, confirmación al descartar y aviso antes de cerrar. La feature `authenticate` posee `useSignOut`, con bloqueo mediante un puerto, prevención de envíos simultáneos y cierre exclusivo de la sesión local. La composición le proporciona la comprobación de pendientes y la limpieza del borrador, sin dependencias entre features.

Esta separación no modifica Auth, RLS, cuotas, claves de almacenamiento ni endpoints remotos. La carga no abre la demo si falla y no se añaden listeners de sesión ni polling. El único reintento automático ocurre una vez por evento `online` tras un fallo de red.

## Nombres, navegación tipada y carga diferida

Las carpetas y archivos de lógica usan inglés y kebab-case. Los componentes React usan PascalCase; las páginas terminan en `Page` y las pantallas transitorias en `Screen`. Los nombres de funciones y hooks siguen camelCase. Las URL públicas y el texto visible siguen en español.

`shared/config/navigation` centraliza `appPaths`, `financeTabs`, `financeViews` y sus uniones de tipos. El router solo acepta URL conocidas; los destinos recuperados de almacenamiento se validan antes de navegar. Los contratos de páginas, formularios y puertos usan `FinanceView` y `FinanceTab`. Los identificadores serializados de borradores conservan sus valores anteriores y se validan al leer.

`app/cloud.ts` es la entrada pública de la web y `app/index.ts` conserva la entrada del simulador. La web carga el workspace después de autenticar. Las páginas se cargan con `React.lazy` y las UI de formularios tienen entradas públicas `features/<slice>/ui/index.ts` separadas de sus controladores, para no descargar JSX antes de abrir el flujo.

`shared/ui/async-view` presenta la espera con `Suspense` y ofrece recargar si falla la vista. Cada vista tiene su límite para conservar el layout, el estado financiero y los borradores durante la carga. Las opciones de recuperación de sincronización permanecen disponibles fuera de ese límite. La recarga respeta la advertencia existente si hay cambios pendientes.

## Modos de almacenamiento

La web agrega una elección Local/Cloud después del acceso. `features/choose-storage` posee el selector, el panel del perfil y las transferencias; `entities/finance` implementa el repositorio IndexedDB con el mismo contrato financiero. App compone el modo y los repositorios sin introducir lógica de infraestructura en las páginas. Los detalles están en [guardado local y cloud](local-storage.md).
