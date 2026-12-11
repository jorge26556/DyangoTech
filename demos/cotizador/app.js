(() => {
  'use strict';
  const engine = window.Cotizador;
  const form = document.getElementById('form');
  const input = document.getElementById('request');
  const out = document.getElementById('output');
  const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: true });
  const money = (amount) => 'COP $' + number.format(amount);
  const titles = {
    ready: 'Listo para revisión',
    empty: 'Sin borrador',
    pending: 'Solicitud sin procesar',
    missing: 'Falta información',
    outside: 'Fuera del catálogo',
    manual: 'Revisión manual',
  };

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function show(result) {
    const status = el('p', null, 'status ' + result.status);
    const indicator = el('span', null, 'indicator');
    indicator.setAttribute('aria-hidden', 'true');
    indicator.append(el('span', result.status === 'ready' ? '✓' : '·'));
    status.append(indicator, el('span', titles[result.status]));
    if (result.status !== 'ready') {
      out.replaceChildren(status, el('p', result.message, 'explain'));
      return;
    }
    const city = el('p', null, 'city');
    city.append(el('strong', 'Ciudad: '), document.createTextNode(result.city));
    const table = el('table', null, 'table');
    table.setAttribute('aria-label', 'Detalle del borrador por servicio');
    const head = el('thead', null);
    const headerRow = el('tr', null);
    for (const heading of ['Servicio', 'Valor']) {
      const column = el('th', heading);
      column.scope = 'col';
      headerRow.append(column);
    }
    head.append(headerRow);
    const body = el('tbody', null);
    for (const line of result.lines) {
      const row = el('tr', null);
      row.append(el('td', line.name + ' × ' + line.quantity), el('td', money(line.subtotal), 'amount'));
      body.append(row);
    }
    table.append(head, body);
    const total = el('p', null, 'total');
    const amount = el('output', money(result.total), 'amount');
    amount.id = 'quote-total';
    amount.setAttribute('aria-label', 'Total del borrador');
    total.append(el('span', 'Total'), amount);
    out.replaceChildren(status, city, table, total);
  }

  const examplesNode = document.getElementById('examples');
  for (const example of engine.examples) {
    const button = el('button', example.label);
    button.type = 'button';
    button.addEventListener('click', () => {
      input.value = example.text;
      show(engine.quote(input.value));
    });
    examplesNode.append(button);
  }
  const catalogNode = document.getElementById('catalog');
  for (const service of engine.catalog) {
    const row = el('div', null, 'tariff-row');
    row.append(el('dt', service.name + ' (por equipo)'), el('dd', money(service.price)));
    catalogNode.append(row);
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    show(engine.quote(input.value));
    if (window.matchMedia('(max-width: 860px)').matches) document.getElementById('draft').focus();
  });
  input.addEventListener('input', () => show({ status: 'pending', message: 'Genera un nuevo borrador para actualizar el resultado.' }));
  document.getElementById('reset').addEventListener('click', () => {
    input.value = '';
    show(engine.quote(''));
    input.focus();
  });
  input.value = engine.examples[0].text;
  show(engine.quote(input.value));
})();
