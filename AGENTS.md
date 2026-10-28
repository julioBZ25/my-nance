# Guía de My-nance

## Trabajo local

- Usa pnpm y conserva `pnpm-lock.yaml`. No añadas lockfiles de npm o Yarn.
- No hagas push, publiques ni despliegues sin una petición explícita. `main` es estable; `develop-pe` corresponde al Worker dev `my-nance-dev`. No despliegues `main` al ambiente dev.
- No añadas comentarios de código salvo para explicar una regla no evidente, como la propuesta 50/30/20. Usa nombres claros y documentación para el resto.
- Conserva la interfaz aprobada: Outfit, controles morados y navegación Inicio / Movimientos / Presupuesto.

## Arquitectura

- Sigue [la arquitectura FSD](docs/development/architecture.md).
- Dependencias descendentes: `app → pages → widgets → features → entities → shared`. No crees capas vacías ni imports entre slices del mismo nivel.
- Importa módulos externos a un slice mediante su API pública `index.ts`.
- `src/pages` organiza una página por ruta. `src/widgets/finance-workspace` compone el contenedor financiero y los flujos compartidos, con las páginas inyectadas desde App; las operaciones reutilizables van en `features`; las reglas financieras y su persistencia, en `entities/finance`.
- Usa nombres de carpetas y archivos de lógica en inglés y kebab-case; componentes React en PascalCase, páginas con sufijo Page y pantallas transitorias con sufijo Screen.
- Usa las constantes y tipos de `shared/config/navigation`; conserva las URL públicas en español y los identificadores persistidos de los borradores.
- Mantén las reglas y claves de persistencia descritas en [el modelo financiero](docs/product/financial-model.md).

## Runtime móvil

Lee [el contrato del runtime](docs/development/mobile-runtime.md) antes de cambiar la interfaz. `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/mobile/`, los assets de dispositivos, `vite.config.ts`, `worker/index.js` y `scripts/prepare-sites-build.mjs` están protegidos.

No modifiques ni muevas esos archivos para reorganizar la aplicación. No actualices hashes para ocultar cambios. `src/Prototype.tsx` y `src/prototype.css` conectan los módulos FSD con las entradas protegidas.

Usa los controles de entrada del runtime y conserva los gestos, el teclado y las áreas seguras. El catálogo canónico se mantiene en [componentes móviles](docs/development/mobile-components.md).

## Verificación

Ejecuta `pnpm check:architecture`, `pnpm check:runtime`, `pnpm format:check`, `pnpm build` y `pnpm build:web`.

Para verificar cambios de interfaz, inicia el servidor con pnpm, revisa la aplicación en el navegador integrado y entrega el enlace local. Comprueba iPhone y Pixel cuando cambien navegación, teclado o composición móvil.

## Modos Local y Cloud

- Primer acceso con Google; modo local posterior sin renovar sesión en el dispositivo recordado. Cloud habilitado sin cobros.
- IndexedDB separado por proyecto y usuario, con el mismo modelo financiero de Supabase. No mezcles datos con el simulador.
- El perfil usa “Guardar en la nube”. Carga manual confirmada, bloqueo si cloud ya contiene registros y copia local antes de desactivar.
- Se permiten comentarios breves al configurar y usar IndexedDB, solicitados para aprendizaje.

- La web usa navbar superior con Inicio / Movimientos / Presupuesto y acceso a cuenta, también en pantallas pequeñas. La barra inferior pertenece solo al simulador móvil.

- Prioriza móvil: encabezado único y compacto, marca y perfil en una fila y rutas debajo. Estado de guardado y cierre de sesión pertenecen al perfil; globalmente solo avisos de guardado pendiente o error.

- Al cambiar Local/Cloud copia el estado completo, sin unir registros. Primera elección Local descarga Supabase; reaperturas locales no descargan. Conserva `cloudRevision` y pide confirmación adicional si la nube cambió antes de reemplazarla. Usa la RPC con revisión esperada.
