'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { quote, examples } = require('./motor.js');

test('La solicitud completa usa tarifas fijas, 2 equipos y total de 400.000', () => {
  const draft = quote(examples[0].text);
  assert.equal(draft.status, 'ready');
  assert.equal(draft.city, 'Bogotá');
  assert.deepEqual(draft.lines.map((line) => [line.quantity, line.price, line.subtotal]), [[2, 120000, 240000], [2, 80000, 160000]]);
  assert.equal(draft.total, 400000);
});
const cases = [
  ['Pide cantidad sin devolver precio', examples[1].text, 'missing'],
  ['Rechaza instalación sin tomar el precio escrito', examples[2].text, 'outside'],
  ['No cotiza una instalación mezclada', 'Mantenimiento e instalación de dos equipos', 'outside'],
  ['No cotiza un servicio negado', 'No necesito mantenimiento de dos aires', 'manual'],
  ['No toma un extremo de un rango', 'Mantenimiento de 2 a 4 equipos', 'manual'],
  ['No toma un decimal como entero', 'Mantenimiento de 1,5 equipos', 'manual'],
  ['No aplica un servicio parcial a todo el grupo', 'Mantenimiento para dos equipos y limpieza profunda solo para uno', 'manual'],
  ['Rechaza cantidades distintas por grupo', 'Mantenimiento de 2 equipos y limpieza profunda de 3 equipos', 'manual'],
  ['Rechaza cero equipos', 'Mantenimiento de 0 equipos', 'manual'],
  ['Rechaza más de 50 equipos', 'Mantenimiento de 51 equipos', 'manual'],
  ['No presupone una ciudad', 'Mantenimiento de un aire', 'ready'],
  ['No procesa una solicitud vacía', '   ', 'empty'],
  ['Rechaza texto demasiado largo', 'a'.repeat(601), 'manual'],
];
for (const [title, input, status] of cases) test(title, () => {
  const draft = quote(input);
  assert.equal(draft.status, status);
  if (status !== 'ready') assert.equal(Object.hasOwn(draft, 'total'), false);
});
test('Reconoce cantidades en dígitos y calcula la limpieza independiente', () => {
  const draft = quote('Limpieza profunda para 3 equipos en bogotá');
  assert.equal(draft.total, 240000);
  assert.equal(draft.lines.length, 1);
});
