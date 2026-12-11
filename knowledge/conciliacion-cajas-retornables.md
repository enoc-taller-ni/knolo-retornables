# Conciliación de cajas retornables y depósitos — demo ficticia

**Estado:** datos completamente ficticios, creados para una prueba local. No son una política legal, contable ni asesoría jurídica.

## Regla de negocio

En esta demo, el depósito por cada caja retornable es **C$60 por unidad**. El depósito se cobra y se concilia por separado de la venta de bebidas:

- subtotal de venta = suma de bebidas;
- depósito cobrado = cajas entregadas × C$60;
- total cobrado = subtotal de venta + depósito cobrado;
- al retorno válido, se acredita el depósito de las cajas recibidas, sin cambiar el subtotal de venta.

No se inventa un reembolso. Todo movimiento de depósito debe corresponder a una caja entregada, devuelta y contada, o quedar como diferencia pendiente.

## Secuencia explícita

1. Registrar la entrega: pedido ficticio, bebidas, cajas salientes y depósito cobrado.
2. Separar el subtotal de bebidas del depósito; no mezclarlo en el precio unitario de la bebida.
3. En la recepción, contar físicamente las cajas recibidas y anotar fecha, lote ficticio y condición.
4. Conciliar solo las cajas recibidas válidas contra las cajas salientes del mismo movimiento o saldo abierto.
5. Calcular diferencia: `saldo previo - retornadas válidas`; mantener aparte `recibidas físicas - retornadas válidas` como excedente.
6. Aplicar el crédito de depósito únicamente a las cajas retornadas válidas (`retornadas válidas × C$60`).
7. Si retornan más cajas de las que estaban pendientes, registrar **retorno excedente** como saldo a favor/ajuste pendiente de validación (origen por comprobar). No crear un reembolso ficticio ni reducir la venta.
8. Cerrar el movimiento con evidencia del conteo y dejar cualquier excedente o faltante para una revisión posterior.

## Consulta A — retorno válido

**Pregunta:** ¿Cómo concilio un retorno válido de cajas y qué cobro queda separado?

**Ejemplo determinista:** la entrega ficticia `E-2026-001` contiene 10 cajas y bebidas por C$1,200. Se cobraron 10 × C$60 = C$600 de depósito; total cobrado C$1,800. En la recepción se cuentan 7 cajas válidas.

- crédito de depósito por retorno: 7 × C$60 = **C$420**;
- depósito pendiente: (10 − 7) × C$60 = **C$180**;
- subtotal de venta permanece **C$1,200**;
- no se cambia el precio de las bebidas y no se inventa reembolso.

La conciliación queda `salientes=10`, `recibidas_fisicas=7`, `retornadas_validas=7`, `excedente=0`, `faltante=3`, `credito_deposito=C$420`.

## Consulta B — retorno excedente

**Pregunta:** ¿Qué hago cuando regresan más cajas que las pendientes, sin inventar un reembolso?

**Ejemplo determinista:** en `E-2026-002` quedan 3 cajas pendientes (3 × C$60 = C$180) y se reciben 5 cajas físicamente. Se validan 3 contra el saldo; las otras 2 son **excedente**.

- saldo previo: **3 cajas**, por C$180 de depósito pendiente;
- recibidas físicamente: **5 cajas**;
- crédito conciliado: 3 × C$60 = **C$180**;
- retornadas válidas: **3 cajas**; excedente físico: 5 − 3 = **2 cajas**, valor de referencia C$120;
- registrar `retorno_excedente=2`, origen `por_comprobar`, estado `pendiente_revision`;
- nuevo depósito registrado: **C$0** mientras el origen no esté identificado; no registrar C$120 como reembolso, no reducir la venta y no pagar un crédito hasta identificar el movimiento de origen.

La venta y el depósito siguen separados: el subtotal de bebidas de `E-2026-002` permanece intacto; el excedente es una incidencia de inventario/depósito pendiente de validación.

## Tabla de control ficticia

| Movimiento | Bebidas | Cajas salientes | Depósito cobrado | Saldo previo (cajas) | Recibidas físicas | Retornadas válidas | Excedente | Crédito conciliado | Nuevo depósito | Estado |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| E-2026-001 | C$1,200 | 10 | C$600 | 0 | 7 | 7 | 0 | C$420 | C$0 | faltan 3 |
| E-2026-002 | C$900 | 8 | C$480 | 0 | 5 | 5 | 0 | C$300 | C$0 | faltan 3 |
| R-2026-003 contra saldo | — | 0 nuevas | C$0 nuevo | 3 | 5 | 3 | 2 | C$180 | C$0 | excedente pendiente |

Todas las identidades, códigos y cantidades son ficticios y no representan compradores reales ni datos privados.
