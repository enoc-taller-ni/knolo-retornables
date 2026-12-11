import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../knowledge/conciliacion-cajas-retornables.md', import.meta.url), 'utf8');
const unitDeposit = Number(source.match(/depósito por cada caja retornable es \*\*C\$(\d+)/u)?.[1]);
assert.equal(unitDeposit, 60, 'deposit rate in the published rule');
const [headers, separator, ...rows] = source.split(/\r?\n/u)
  .filter(line => line.startsWith('|'))
  .map(line => line.trim().slice(1, -1).split('|').map(cell => cell.trim()));
assert.deepEqual(rows.map(row => row[0]), ['E-2026-001', 'E-2026-002', 'R-2026-003 contra saldo']);
assert.equal(separator.length, headers.length);

function numberIn(cell) {
  const match = /^(?:C\$)?([\d,]+)(?:\s+\p{L}+)?$/u.exec(cell);
  assert.ok(match, `expected a quantity or a córdoba amount, found: ${cell}`);
  return Number(match[1].replaceAll(',', ''));
}

const ledger = rows.map(cells => {
  assert.equal(cells.length, headers.length, `column count: ${cells[0]}`);
  const row = Object.fromEntries(headers.map((header, i) => [header, cells[i]]));
  const delivered = numberIn(row['Cajas salientes']);
  const available = numberIn(row['Saldo previo (cajas)']) + delivered;
  const received = numberIn(row['Recibidas físicas']);
  const valid = Math.min(available, received);
  assert.equal(numberIn(row['Depósito cobrado']), delivered * unitDeposit, row.Movimiento);
  assert.equal(numberIn(row['Retornadas válidas']), valid, row.Movimiento);
  assert.equal(numberIn(row.Excedente), received - valid, row.Movimiento);
  assert.equal(numberIn(row['Crédito conciliado']), valid * unitDeposit, row.Movimiento);
  return row;
});

const [sale, priorDelivery, overReturn] = ledger;
assert.equal(numberIn(sale.Bebidas), 1200, 'the beverage sale stays separate');
assert.equal(numberIn(sale['Crédito conciliado']), 420);
assert.equal(numberIn(sale['Depósito cobrado']) - numberIn(sale['Crédito conciliado']), 180);
assert.equal(numberIn(overReturn['Saldo previo (cajas)']),
  numberIn(priorDelivery['Cajas salientes']) - numberIn(priorDelivery['Retornadas válidas']));
assert.equal(numberIn(overReturn['Recibidas físicas']), 5);
assert.equal(numberIn(overReturn.Excedente), 2);
assert.equal(numberIn(overReturn['Crédito conciliado']), 180, 'no refund for the two unmatched crates');
assert.equal(numberIn(overReturn['Nuevo depósito']), 0);
assert.equal(overReturn.Bebidas, '—', 'a return is not a beverage sale');
console.log('Ledger OK: C$1,200 sale unchanged; C$420 credited for 7 crates; 5 returned on a balance of 3 means C$180 credited and 2 crates pending.');
