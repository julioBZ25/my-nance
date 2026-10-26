# My-nance

Aplicación de finanzas personales para organizar un sueldo mensual o el dinero disponible, registrar gastos e ingresos adicionales y administrar el ahorro.

## Desarrollo

Requiere Node.js 22.12 o superior y pnpm 11.25.0.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abre la dirección local que muestra Vite. Puedes explorar una demo o configurar tus datos desde cero.

## Comprobaciones

```bash
pnpm check:architecture
pnpm check:runtime
pnpm format:check
pnpm test:runtime
pnpm build
pnpm test:sites
```

## Organización

El código de producto sigue Feature-Sliced Design: `src/app`, `src/pages`, `src/features`, `src/entities` y `src/shared`. Los puntos de entrada y el runtime móvil del prototipo se conservan como infraestructura protegida.

- [Índice de documentación](docs/README.md)
- [Arquitectura y responsabilidades](docs/development/architecture.md)
- [Modelo financiero y persistencia](docs/product/financial-model.md)
- [Pruebas y verificaciones](docs/development/testing.md)
- [Instrucciones para agentes](AGENTS.md)

El simulador conserva la demo y su persistencia local. La entrada web usa Supabase Auth y sincroniza los datos de cada usuario. Los datos locales de la demo no se importan a la cuenta. La compilación no publica el proyecto.

## Ambiente dev

La versión web se ejecuta con `pnpm dev:web` y se compila con `pnpm build:web`. No incluye el marco ni el teclado del simulador. El despliegue a Cloudflare es manual y exclusivo de dev.

Consulta [los ambientes](docs/development/environments.md) y [los controles de seguridad y consumo](docs/development/security-and-costs.md). El registro público está cerrado. Crea tu usuario de prueba con contraseña en Auth > Users de Supabase para ingresar. No compartas la contraseña por chat.

`pnpm check:cloud` verifica los endpoints reales de dev; `pnpm test:cloud` comprueba el flujo web con servicios simulados. `pnpm build:dev` exige la configuración del proyecto dev antes de compilar.

Dev publicado: [my-nance-dev.jbzuloaga.workers.dev](https://my-nance-dev.jbzuloaga.workers.dev/). Requiere un usuario de Supabase Auth creado por el administrador.
