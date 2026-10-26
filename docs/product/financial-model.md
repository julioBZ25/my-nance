# Modelo financiero

## Presupuesto y saldo

Un mes contiene categorías y límites, un modo con sueldo o saldo disponible y, opcionalmente, un saldo declarado con fecha. Copiar un presupuesto copia categorías, límites y modo; no copia saldos declarados ni movimientos.

El saldo declarado incluye los movimientos que ya existían hasta su fecha. Se conservan sus IDs en `coveredTxIds` para no descontarlos otra vez, incluidos los del mismo día. Los registros nuevos del mismo día sí se aplican. Los registros históricos anteriores no alteran ese saldo declarado. Los antiguos saldos de inicio de mes siguen siendo compatibles.

El disponible mensual resta gastos, aportes de ahorro y pagos fijos pendientes al sueldo o presupuesto del mes, sumando ingresos adicionales y recuperaciones. En modo saldo también está limitado por el saldo restante después de reservar los pagos pendientes. Pagar un fijo sustituye su reserva y no descuenta dos veces el disponible.

El déficit es informativo: no impide registrar obligaciones ni guardar un plan. La revisión utiliza los mismos cálculos que Inicio.

## Movimientos y ahorro

Los movimientos distinguen gastos, ingresos adicionales, aportes de ahorro y recuperaciones. Recuperar ahorro devuelve dinero al disponible sin registrarlo como ingreso adicional. No puede exceder el ahorro registrado; editar o borrar aportes no puede dejar recuperaciones sin respaldo.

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
