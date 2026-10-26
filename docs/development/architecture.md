# Arquitectura FSD

El producto sigue [Feature-Sliced Design](https://feature-sliced.design/docs/reference). Se usan solo las capas que tienen responsabilidad real; no hay una capa `widgets` vacía.

```text
src/
  app/                         Composición de la aplicación
    ui/FinanceApplication.tsx
  pages/finance/               Workspace de finanzas
    model/                     Composición, navegación y controladores por caso de uso
    ui/                        Pantallas, renderizadores y estilos
  features/
    configure-budget/          Borrador y propuesta de distribución
    manage-transaction/        Construcción y validación de movimientos
    export-transactions/       Descarga de movimientos CSV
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

`app → pages → features → entities → shared`. Una capa puede usar cualquiera de las inferiores. Los slices de una misma capa no se importan entre sí. Cada slice, y cada segmento de Shared, expone su API en un `index.ts`; los imports internos pueden referenciar archivos de su propio slice.

La página compone los casos de uso y mantiene el estado de navegación. Cada pantalla recibe un contrato de datos y acciones limitado a su tarea; no recibe el workspace completo ni mantiene copias del saldo. Las features no importan páginas ni conocen su estado de React. El modelo financiero no importa React.

Los nombres cortos `Cat`, `Tx`, `Month` y `Store` se conservan como tipos del dominio para evitar una migración innecesaria de los datos. No se cambian claves de localStorage ni formas de los registros persistidos.

## Infraestructura protegida

Se conservan `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/mobile/`, los assets móviles y los archivos de runtime listados en `mobile-runtime.lock.json`.

- `src/Prototype.tsx` reexporta la aplicación FSD. Importa `app/index` explícitamente para evitar la colisión entre `app/` y `App.tsx` en macOS.
- `src/prototype.css` importa la hoja de estilos de la página; mantiene compatible la entrada protegida.
- `src/shared/ui/mobile/index.ts` es la única puerta de acceso del producto al runtime externo a las capas FSD.
- `src/vite-env.d.ts` sigue siendo una declaración de Vite.
- Las fixtures de pruebas del runtime pueden importar directamente `src/mobile`.

Estas excepciones son explícitas y no permiten imports ascendentes en los módulos del producto. El verificador de arquitectura comprueba capas, aislamiento de slices, APIs públicas e imports resolubles.

## Estilo

Prettier se aplica al código de producto, las pruebas funcionales y la documentación propia. No reformatea el runtime protegido. Los comentarios se reservan para reglas no evidentes; la propuesta de presupuesto documenta la fórmula 50/30/20 y su ajuste.

## Responsabilidad y contratos de pantalla

`useFinanceWorkspace` compone los controladores y adapta sus resultados a las pantallas. No implementa las reglas de edición, eliminación ni configuración.

- `useFinanceNavigation`: rutas, pestañas, filtros, foco y teclado.
- `useFinanceStore`: estado financiero y persistencia a través de un repositorio inyectable.
- `useFinanceFeedback`: errores, avisos y duración de los mensajes.
- `useTransactionController`: formulario y acciones de movimientos, recuperación, eliminación, deshacer y preparación de pagos fijos.
- `useBudgetController`: configuración, borrador, revisión y transiciones de presupuesto. Recibe puertos de navegación, persistencia y mensajes.
- `selectFinanceMonth`: lectura y derivación de los datos del mes, sin efectos.

Los contratos no dependen del tipo retornado por el controlador. `screenFields` declara los campos que usa cada pantalla y sirve como única fuente para su tipo y la proyección de sus props. Los renderizadores de categorías y movimientos reciben sus propias interfaces mínimas.

Las features contienen las operaciones puras de validación y construcción de categorías, revisión de presupuesto y eliminación de movimientos. Editar y eliminar aportes comparten la comprobación de recuperaciones respaldadas. El JSX presenta los datos y dispara acciones; no escribe el store ni decide las restricciones financieras.

La validación de presupuesto sigue aceptando planes con déficit. Esta separación conserva las claves y el formato persistido, el flujo visual y la fórmula 50/30/20.

La composición cloud inyecta los repositorios en la página mediante `WorkspaceServices`. El simulador conserva sus adaptadores por defecto. La entrada web reemplaza los controles del simulador por controles nativos mediante su configuración de Vite.
