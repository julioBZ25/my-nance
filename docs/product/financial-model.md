# Modelo financiero

## Presupuesto y saldo

Un mes contiene categorías y límites, un modo con sueldo o saldo disponible y, opcionalmente, un saldo declarado con fecha. Copiar un presupuesto copia categorías, límites y modo; no copia saldos declarados ni movimientos.

El saldo declarado incluye los movimientos que ya existían hasta su fecha. Se conservan sus IDs en `coveredTxIds` para no descontarlos otra vez, incluidos los del mismo día. Los registros nuevos del mismo día sí se aplican. Los registros históricos anteriores no alteran ese saldo declarado. Los antiguos saldos de inicio de mes siguen siendo compatibles.

Configurar organiza; registrar mueve dinero. Los compromisos fijos, límites variables y metas de ahorro no descuentan dinero al guardar el presupuesto. Los pagos fijos pendientes se muestran aparte, sin reservarlos ni restarlos del saldo actual.

En modo sueldo, el saldo actual del mes es sueldo neto + ingresos adicionales + ahorro recuperado − gastos registrados − aportes de ahorro. El sueldo neto es una referencia mensual y no cambia al registrar movimientos. Al iniciar un mes sin movimientos, sueldo neto y saldo actual coinciden. El sueldo se cuenta una vez por mes preparado; no debe registrarse nuevamente como ingreso adicional. Este indicador conserva el alcance del mes seleccionado; no es una conciliación bancaria ni suma automáticamente el sobrante de otros meses.

En modo saldo, el saldo actual es el saldo restante real calculado desde el último saldo declarado y los movimientos posteriores no cubiertos. No está limitado por el presupuesto asignado: planificar S/ 1.000 de S/ 3.000 no reduce el saldo a S/ 1.000. El dinero no gastado continúa al siguiente mes. El desglose separa una referencia de saldo y los movimientos del mes que efectivamente lo modifican, sin volver a descontar los cubiertos por un saldo declarado.

Registrar un pago fijo reduce el saldo actual y el pendiente del compromiso por su importe, una sola vez. Un pago parcial reduce ambos parcialmente; un exceso puede dejar el saldo negativo y el pendiente se limita a cero. Editar, eliminar o deshacer un movimiento recalcula el saldo desde el historial. Los datos persistidos y sus claves no cambian; los pagos existentes no se vuelven a crear ni se compensan artificialmente.

El déficit es informativo: no impide registrar obligaciones ni guardar un plan. La revisión utiliza los mismos cálculos que Inicio.

## Movimientos y ahorro

Los movimientos distinguen gastos, ingresos adicionales, aportes de ahorro y recuperaciones. Recuperar ahorro devuelve dinero al saldo actual sin registrarlo como ingreso adicional. No puede exceder el ahorro registrado; editar o borrar aportes no puede dejar recuperaciones sin respaldo.

El dinero excluido por el usuario al declarar su saldo no se registra como ahorro dentro de la aplicación. El saldo fuera del presupuesto tampoco representa un aporte de ahorro.

## Propuesta 50/30/20

La referencia reparte el sueldo neto en 50% necesidades, 30% deseos y 20% ahorro. Descuenta los compromisos fijos de necesidades y deseos antes de distribuir los importes entre categorías variables.

Si los fijos no encajan, reserva el 15% del dinero restante para ahorro y divide el resto 75% para necesidades y 25% para deseos. La interfaz explica que es un ajuste y permite editarlo. Solo se ofrece para el modo con sueldo. La clasificación de algunos fijos es una convención de la demo, no una clasificación automática validada para todas las personas.

## Persistencia

- `mynance-demo-v1`: meses, movimientos y marca de datos personales.
- `mynance-budget-draft-v2`: borrador independiente con pantalla, paso, mes y campos.
- `mynance-exploring`: elección de explorar la demo.

La reorganización FSD conserva estas claves y sus datos. El borrador no cambia saldos hasta guardar. El primer uso separa demo y configuración personal; reemplazar la demo se revisa antes de guardar. El CSV exporta movimientos, no constituye un respaldo completo del presupuesto ni del borrador.

En la entrada web, los meses y movimientos se guardan en `finance_workspaces` por usuario autenticado. Los borradores y pendientes de sincronización usan sessionStorage con claves por proyecto y usuario, independientes de las claves de demo. No hay importación automática. Consulta [los ambientes](../development/environments.md) para conocer la recuperación y sus límites.

## Texto del flujo

- Inicio: «Sueldo neto del mes» y «Saldo actual del mes»; en modo saldo, «Saldo de referencia» y «Saldo actual».
- Aclaración: «Después de tus movimientos registrados. Los pagos pendientes aún no están descontados».
- Pendientes: «Estos importes están previstos y todavía no se han descontado de tu saldo. Registra cada pago cuando lo realices».
- Revisión: «Guardar este plan no descuenta dinero. El saldo cambia cuando registras pagos, gastos, aportes de ahorro o ingresos».
- Ahorro: «Una meta no descuenta dinero. Registrar un aporte reduce tu saldo actual; recuperarlo lo aumenta y no cuenta como ingreso nuevo».

La fecha inicial de un movimiento usa hoy cuando pertenece al mes seleccionado; para otro mes usa su primer día. Cambiar de mes limpia importe, descripción, edición y deshacer para no arrastrar un movimiento del mes anterior. Abrir una edición conserva la fecha del movimiento elegido.
