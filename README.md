# My-nance

Aplicación local de finanzas personales para organizar un sueldo mensual o el dinero disponible, registrar gastos e ingresos adicionales y administrar el ahorro.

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

Los datos se guardan en el navegador y origen usados. No hay sincronización ni autenticación conectada. El marco de teléfono es un entorno de demostración, no una app nativa. La compilación genera archivos de distribución; no publica el proyecto.

## Ambiente dev

La versión web se ejecuta con `pnpm dev:web` y se compila con `pnpm build:web`. No incluye el marco ni el teclado del simulador. El despliegue a Cloudflare es manual y exclusivo de dev.

Consulta [la preparación de GitHub, Cloudflare y Supabase](docs/development/environments.md). Supabase todavía no está conectado a la interfaz; la persistencia actual sigue siendo local.
