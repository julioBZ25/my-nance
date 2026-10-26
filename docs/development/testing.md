# Verificación

Usa pnpm desde la raíz del proyecto.

| Comando                   | Propósito                                                                      |
| ------------------------- | ------------------------------------------------------------------------------ |
| `pnpm check:architecture` | Imports resolubles, capas descendentes, aislamiento de slices y APIs públicas. |
| `pnpm check:runtime`      | Integridad de los archivos protegidos, sin modificar sus hashes.               |
| `pnpm format:check`       | Formato de los módulos y documentos propios.                                   |
| `pnpm format`             | Aplicar ese formato sin tocar el runtime.                                      |
| `pnpm test:runtime`       | Suite Playwright completa, con servidor local de prueba.                       |
| `pnpm build`              | Runtime, tipos, compilación y preparación de distribución.                     |
| `pnpm test:sites`         | Pruebas del servidor estático y archivos de distribución; no despliega.        |

## Cobertura funcional

- Saldo declarado con fecha, historial y continuidad entre meses.
- Registro, edición, eliminación, deshacer y exportación de ingresos adicionales.
- Pagos fijos sin doble descuento del disponible.
- Validación compartida al editar y eliminar aportes recuperados.
- Creación de categorías y revisión de presupuestos sin mutaciones del store original.
- Configuración con sueldo o saldo, déficit y revisión de los importes resultantes.
- Borradores recuperables, salida y descarte.
- Primer uso personal separado de la demo.
- Aportes de ahorro y recuperaciones sin convertirlos en ingresos.
- Configuración y cierre de teclado en iPhone y Pixel.
- Gestos, carousels, sheets, teclado y navegación del runtime.

Las pruebas funcionales se mantienen en `tests/` para conservar las fixtures y la configuración de Playwright. Importan el dominio mediante su API pública. No se afirma conformidad completa de accesibilidad ni comportamiento nativo fuera del simulador.

Los resultados generados se guardan en `test-results/` y `playwright-report/`, excluidos del proyecto fuente. La documentación inicial de diseño está archivada y no sustituye estas verificaciones.

## Acceso y sincronización

`pnpm test:cloud` ejecuta el flujo web con servicios simulados. `tests/cloud-model.spec.ts`, incluido en `pnpm test:runtime`, comprueba serialización, recuperación, conflictos y umbrales. `pnpm check:cloud` verifica configuración y rechazo de acceso anónimo en el proyecto real; necesita `.env.local`. Las suites SQL de aislamiento y consumo se ejecutaron en dev con transacciones revertidas.

Las regresiones financieras usan un reloj de navegador que inicia el 25 de octubre de 2026 y avanza normalmente. Así los escenarios fechados no dependen del día ni de la zona horaria del runner, y las animaciones y los identificadores temporales siguen funcionando.
