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

## Propuesta sobre el restante: 50/30/20

La regla propia de la app primero resta todos los importes fijos previstos del sueldo neto. Distribuye exclusivamente el restante: 50% para necesidades variables (Alimentación, Transporte y Salud), 30% para deseos (Ocio y Gastos personales) y 20% para ahorro. No clasifica ni vuelve a descontar los fijos dentro de esos porcentajes. No aplica una fórmula alternativa si los fijos superan el 50% del sueldo.

Ejemplo: sueldo neto de S/ 4.000 y pagos fijos previstos de S/ 2.500 dejan S/ 1.500 para distribuir: S/ 750 en necesidades variables, S/ 450 en deseos y S/ 300 en ahorro. Esta distribución configura límites y metas; no reduce el saldo actual ni registra gastos automáticamente.

La propuesta crea categorías variables que faltan y reconoce nombres equivalentes para no duplicarlas. Conserva los importes fijos y los identificadores y nombres de las metas de ahorro existentes. Dentro de cada grupo usa los importes existentes como proporciones; las categorías nuevas tienen pesos iniciales de referencia. Distribuye en céntimos y ajusta el redondeo para que fijos más variables y ahorro coincidan con el sueldo neto.

Si los fijos igualan o superan el sueldo, no reemplaza el borrador y explica que no queda dinero para distribuir. El resultado se muestra en un aviso persistente separado de los errores. La propuesta se ofrece solo en modo sueldo y puede editarse antes de guardar.

## Persistencia

- `mynance-demo-v1`: meses, movimientos y marca de datos personales.
- `mynance-budget-draft-v2`: borrador independiente con pantalla, paso, mes y campos.
- `mynance-exploring`: elección de explorar la demo.

La reorganización FSD conserva estas claves y sus datos. El borrador no cambia saldos hasta guardar. El primer uso separa demo y configuración personal; reemplazar la demo se revisa antes de guardar. El CSV exporta movimientos, no constituye un respaldo completo del presupuesto ni del borrador.

En la entrada web, los meses y movimientos se guardan en `finance_workspaces` por usuario autenticado. Los borradores usan sessionStorage y los pendientes de sincronización localStorage por pestaña, con claves por proyecto y usuario, independientes de las claves de demo. No hay importación automática. Consulta [los ambientes](../development/environments.md) para conocer la recuperación y sus límites.

El respaldo JSON del perfil (`app: "my-nance"`, `format: 1`) contiene meses y movimientos. Restaurarlo valida los datos y reemplaza el estado completo tras confirmación; no incluye borradores.

## Texto del flujo

- Inicio: «Saldo actual del mes» como cifra principal y «Sueldo neto del mes» como referencia; en modo saldo, «Saldo actual» y «Saldo de referencia». Una sola acción «Registrar movimiento».
- Aclaración: «Después de tus movimientos registrados. Los pagos pendientes aún no están descontados».
- Pendientes: «Estos importes están previstos y todavía no se han descontado de tu saldo. Registra cada pago cuando lo realices».
- Revisión: «Guardar este plan no descuenta dinero. El saldo cambia cuando registras pagos, gastos, aportes de ahorro o ingresos».
- Ahorro: «Una meta no descuenta dinero. Registrar un aporte reduce tu saldo actual; recuperarlo lo aumenta y no cuenta como ingreso nuevo».

La fecha inicial de un movimiento usa hoy cuando pertenece al mes seleccionado; para otro mes usa su primer día. Cambiar de mes limpia importe, descripción, edición y deshacer para no arrastrar un movimiento del mes anterior. Abrir una edición conserva la fecha del movimiento elegido.

## Configuración del presupuesto

El flujo tiene dos pasos y una revisión: dinero del mes y pagos fijos; distribución del restante; revisión y guardado. Los identificadores internos de pasos 0 y 2 se conservan para los borradores existentes; el paso antiguo 1 se abre en el primer paso.

El plan permite dejar dinero sin asignar y guardar un déficit, mostrándolo como exceso del plan. Los importes no se redistribuyen al editar fondos o compromisos. La sugerencia solo se ofrece con sueldo y restante positivo; requiere confirmación si sustituye presupuestos variables o metas con importes. En modo saldo la distribución es manual y no se crea una nueva meta de ahorro automáticamente.

Los pagos fijos se reservan en el plan; sus movimientos reducen el saldo real una sola vez. Los presupuestos variables cubren gastos adicionales a los fijos. Editar o regenerar el plan conserva todos los movimientos registrados.

La revisión distingue lo asignado sobre el sueldo de un déficit real: los ingresos adicionales y el ahorro recuperado pueden cubrir ese exceso. Antes de continuar se avisa si hay un concepto escrito que todavía no se agregó al plan.
