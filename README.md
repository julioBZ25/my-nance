# My-nance

**Tu dinero, a tu manera.**

Aplicación web de finanzas personales, diseñada principalmente para móvil. Permite organizar un sueldo mensual o partir del dinero disponible, registrar movimientos y elegir entre almacenamiento local y cloud.

El proyecto conecta diseño de producto, reglas financieras y una arquitectura frontend organizada por funcionalidades. Está en desarrollo; todavía no es un servicio de producción.

![Inicio, movimientos y perfil de My-nance en pantallas móviles](docs/assets/product-overview.png)

_Capturas de la aplicación local con datos ficticios. El ambiente publicado puede corresponder a otra revisión._

[Ambiente de desarrollo](https://my-nance-dev.jbzuloaga.workers.dev/) · [Arquitectura](docs/development/architecture.md) · [Modelo financiero](docs/product/financial-model.md)

> El ambiente dev requiere una cuenta de Google previamente invitada. Para explorar la interfaz sin configurar servicios externos, el repositorio incluye un simulador con datos de demostración.

## Qué resuelve

My-nance diferencia el dinero disponible de lo que se planea gastar. Configurar un presupuesto no descuenta dinero: el saldo cambia al registrar movimientos reales.

- **Dos puntos de partida:** sueldo neto mensual o saldo disponible, para personas sin ingreso fijo.
- **Presupuesto mensual:** pagos fijos, límites de gastos variables y metas de ahorro.
- **Movimientos:** ingresos adicionales, gastos, aportes y recuperación de ahorro; edición, eliminación y opción de deshacer el último movimiento nuevo.
- **Saldo explicado:** separación entre saldo actual, importes previstos y pagos fijos pendientes, evitando descontar un gasto dos veces.
- **Elección de almacenamiento:** modo Local con IndexedDB o Cloud con Supabase, conservada por cuenta y navegador.
- **Exportación y respaldo:** movimientos en CSV y respaldo completo en JSON que se puede restaurar desde el perfil.

## Decisiones de ingeniería

| Decisión                         | Implementación y propósito                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organización por funcionalidades | FSD con capas, slices y APIs públicas. Un verificador detecta dependencias ascendentes e imports entre slices del mismo nivel.                          |
| Reglas fuera de la UI            | Cálculos y validaciones financieras en `entities/finance`; formularios y operaciones en `features`. Las páginas reciben contratos de datos y acciones.  |
| Persistencia intercambiable      | El workspace consume un repositorio inyectado. IndexedDB y la sincronización cloud comparten el modelo financiero sin duplicar formularios ni cálculos. |
| Confirmación de escritura        | Los controladores esperan el guardado local antes de limpiar el formulario, navegar o mostrar éxito.                                                    |
| Concurrencia explícita           | Revisiones en IndexedDB y escrituras cloud condicionadas por la revisión esperada, para detectar modificaciones de otra pestaña o dispositivo.          |
| Carga diferida y uso offline     | Vistas y formularios con `React.lazy`; el build web prepara un service worker que cachea archivos estáticos, incluidos los chunks diferidos.            |
| Separación de entornos           | Entrada web sin marco de celular y simulador móvil independiente, con controles de integridad para su runtime.                                          |

### Local y Cloud, sin mezcla automática

El primer acceso a la web requiere Google e internet. Al elegir Local por primera vez, se consulta Supabase y se descarga su última copia; si está vacío, se comienza sin registros. Las aperturas locales posteriores conservan IndexedDB y no vuelven a descargar la nube.

```mermaid
flowchart LR
    A[Google: primer acceso] --> B{Dónde guardar}
    B -->|Local| C[Copiar Cloud a IndexedDB]
    B -->|Cloud| D[Supabase]
    C --> E[Uso local y apertura offline]
    E -->|Confirmar carga completa| D
    D -->|Confirmar descarga completa| E
```

Cambiar el modo **reemplaza el destino completo y conserva el origen**. Si Cloud cambió respecto de la revisión descargada, se solicita una confirmación adicional. El servidor vuelve a comprobar la revisión al guardar; no se fusionan movimientos ni presupuestos.

En Cloud, los guardados próximos se agrupan y se envían de uno en uno. Los pendientes se conservan en este navegador aunque se cierre, y una pestaña nueva recupera los de pestañas cerradas. Tras un fallo de red se reintenta una vez al recuperar la conexión; los conflictos y límites requieren acción explícita. No hay actualización en tiempo real entre dispositivos.

![Confirmación explícita antes de reemplazar los datos de Cloud](docs/assets/storage-transfer.png)

Más detalles y ejemplos en [guardado local y cloud](docs/development/local-storage.md).

## Stack

| Área                   | Tecnologías                                                                |
| ---------------------- | -------------------------------------------------------------------------- |
| Interfaz               | React 19, TypeScript, CSS responsive, Radix Icons y Phosphor Icons         |
| Herramientas           | Vite 8, pnpm, Prettier                                                     |
| Datos locales          | IndexedDB con transacciones y control de revisión                          |
| Cuenta y datos remotos | Supabase Auth con Google, PostgreSQL, RLS y RPC                            |
| Distribución           | Cloudflare Workers con assets estáticos y fallback SPA                     |
| Integración continua   | GitHub Actions para controles y builds; Cloudflare Workers Builds para dev |

Las versiones exactas y los comandos están en [package.json](package.json). La versión de Node utilizada para desarrollo está fijada en [.node-version](.node-version).

## Arquitectura

```text
src/
├── app/                      Composición, rutas, modos y ciclo de vida
├── pages/                    Inicio, movimientos, presupuesto, perfil y login
├── widgets/finance-workspace/ Workspace y composición de flujos financieros
├── features/                 Autenticación, presupuesto, movimientos,
│                             almacenamiento, sincronización y consumo
├── entities/finance/         Modelo, cálculos, validación y repositorios
└── shared/                   Configuración, cliente API y UI reutilizable
```

Las dependencias siguen `app → pages → widgets → features → entities → shared`. App conecta los servicios y las páginas; las vistas no acceden directamente a Supabase o IndexedDB. Los contratos inyectados mantienen separadas las responsabilidades y permiten comprobar las transferencias con adaptadores simulados.

Los archivos del simulador que quedan fuera de estas capas son excepciones documentadas y verificadas mediante un archivo de integridad. Consulta el [contrato del runtime](docs/development/mobile-runtime.md).

## Ejecutar el proyecto

Requisitos: **Node.js 24** —también declarado en `.node-version`— y **pnpm 11.25.0**. La instalación conserva `pnpm-lock.yaml`.

```bash
pnpm install --frozen-lockfile
```

### Explorar sin configurar Supabase

```bash
pnpm dev
```

Abre la URL que muestra Vite. El simulador permite explorar datos de demostración o configurar un presupuesto propio. Su almacenamiento está separado de las cuentas de la web.

### Ejecutar la aplicación web

Copia `.env.example` a `.env.local` y configura tu proyecto:

```dotenv
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

Estas variables forman parte del cliente público. **No uses claves secretas ni `service_role` en variables `VITE_*`.** Configura las migraciones, el proveedor Google y sus retornos siguiendo [ambientes](docs/development/environments.md) y [acceso con Google](docs/development/google-login.md).

```bash
pnpm dev:web
```

El script usa el puerto `4180` y abre `/web.html`. Para revisar el build web y la apertura offline después de preparar su caché:

```bash
pnpm build:web
pnpm preview:web
```

`pnpm build:dev` añade una comprobación específica del proyecto Supabase dev; para otra instancia utiliza `build:web` con su propia configuración. Compilar no publica la aplicación.

## Calidad y verificación

```bash
pnpm check:architecture
pnpm check:runtime
pnpm format:check
pnpm lint
pnpm test
pnpm build
pnpm build:web
```

Los controles comprueban límites de arquitectura, integridad del simulador, formato, TypeScript y ambas compilaciones. El workflow Quality ejecuta las comprobaciones definidas en [GitHub Actions](.github/workflows).

La validación manual incluye navegación móvil, persistencia tras recarga, registro local sin servidor y escenarios de transferencia con IndexedDB real y nube simulada: cambios concurrentes, confirmaciones antiguas y fallos de conexión. Vitest cubre cálculos financieros, reglas de movimientos, propuesta 50/30/20, sincronización y respaldo; no hay pruebas end-to-end automatizadas.

Para confirmar un despliegue, compara el commit de `https://my-nance-dev.jbzuloaga.workers.dev/version.json` con el último commit de `develop-pe`.

## Seguridad y límites actuales

- Los datos cloud se aíslan por usuario mediante Auth y RLS. Las escrituras usan una RPC con revisión y límites internos de uso.
- La distribución web prepara CSP y cabeceras de seguridad. La configuración del frontend utiliza únicamente una clave publishable.
- IndexedDB separa las bases por proyecto y usuario; no cifra los registros con una contraseña propia. El acceso local recordado supone un dispositivo de confianza.
- El modo local no recupera información si se borra el almacenamiento del navegador o se pierde el dispositivo. La persistencia solicitada al navegador puede rechazarse.
- Los pendientes cloud usan `localStorage` por pestaña: sobreviven al cierre del navegador en este dispositivo, pero no sustituyen al respaldo JSON.
- No hay conexión bancaria, cobros, conciliación entre copias ni sincronización en tiempo real. Cloud está habilitado sin paywall durante esta etapa.

Los controles de consumo son propios de la aplicación; no garantizan un techo de facturación de los proveedores. Consulta [seguridad y consumo](docs/development/security-and-costs.md).

## Estado y documentación

`develop-pe` corresponde al ambiente dev y sus pushes activan Cloudflare Workers Builds. `main` se reserva como rama estable. No hay un ambiente de producción configurado.

- [Índice de documentación](docs/README.md)
- [Arquitectura FSD y responsabilidades](docs/development/architecture.md)
- [Modelo financiero y reglas de saldo](docs/product/financial-model.md)
- [IndexedDB y cambios de modo](docs/development/local-storage.md)
- [Ambientes y despliegue](docs/development/environments.md)
- [Google OAuth](docs/development/google-login.md)
- [Instalación PWA en iPhone y actualizaciones](docs/development/pwa.md)
- [Seguridad y consumo](docs/development/security-and-costs.md)
