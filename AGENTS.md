# Guía de My-nance

## Trabajo local

- Usa pnpm y conserva `pnpm-lock.yaml`. No añadas lockfiles de npm o Yarn.
- Mantén el proyecto local. No hagas push, publiques ni despliegues sin una petición explícita.
- No añadas comentarios de código salvo para explicar una regla no evidente, como la propuesta 50/30/20. Usa nombres claros y documentación para el resto.
- Conserva la interfaz aprobada: Outfit, controles morados y navegación Inicio / Movimientos / Presupuesto.

## Arquitectura

- Sigue [la arquitectura FSD](docs/development/architecture.md).
- Dependencias descendentes: `app → pages → features → entities → shared`. No crees capas vacías ni imports entre slices del mismo nivel.
- Importa módulos externos a un slice mediante su API pública `index.ts`.
- `src/pages/finance` compone las pantallas y su navegación; las operaciones reutilizables van en `features`; las reglas financieras y su persistencia, en `entities/finance`.
- Mantén las reglas y claves de persistencia descritas en [el modelo financiero](docs/product/financial-model.md).

## Runtime móvil

Lee [el contrato del runtime](docs/development/mobile-runtime.md) antes de cambiar la interfaz. `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/mobile/`, los assets de dispositivos, `vite.config.ts`, `worker/index.js` y `scripts/prepare-sites-build.mjs` están protegidos.

No modifiques ni muevas esos archivos para reorganizar la aplicación. No actualices hashes para ocultar cambios. `src/Prototype.tsx` y `src/prototype.css` conectan los módulos FSD con las entradas protegidas.

Usa los controles de entrada del runtime y conserva los gestos, el teclado y las áreas seguras. El catálogo canónico se mantiene en [componentes móviles](docs/development/mobile-components.md).

## Verificación

Ejecuta `pnpm check:architecture`, `pnpm check:runtime`, `pnpm format:check`, `pnpm test:runtime`, `pnpm build` y `pnpm test:sites`. Consulta [las pruebas](docs/development/testing.md).

Para verificar cambios de interfaz, inicia el servidor con pnpm, revisa la aplicación en el navegador integrado y entrega el enlace local. Comprueba iPhone y Pixel cuando cambien navegación, teclado o composición móvil.
