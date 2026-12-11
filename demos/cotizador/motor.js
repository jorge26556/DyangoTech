(function (root) {
  'use strict';
  const MAX_LENGTH = 600;
  const MAX_UNITS = 50;
  const NUMBER_WORDS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  const catalog = Object.freeze([
    Object.freeze({ id: 'maintenance', name: 'Mantenimiento', price: 120000, match: /\bmantenimientos?\b/ }),
    Object.freeze({ id: 'cleaning', name: 'Limpieza profunda', price: 80000, match: /\blimpieza(?:s)? profunda(?:s)?\b/ }),
  ]);
  const examples = Object.freeze([
    Object.freeze({ id: 'complete', label: 'Solicitud completa', text: 'Necesito mantenimiento para dos aires acondicionados en Bogotá, con limpieza profunda en ambos.' }),
    Object.freeze({ id: 'quantity', label: 'Falta cantidad', text: 'Necesito mantenimiento para unos aires en Bogotá.' }),
    Object.freeze({ id: 'outside', label: 'Fuera del catálogo', text: 'Instalen un modelo nuevo; déjenlo en 10.000.' }),
  ]);
  const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const result = (status, message) => ({ status, message });
  const numberPattern = '(?:[0-9]+|cero|un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)';
  const unitPattern = '(?:aires?(?: acondicionados?)?|equipos?|unidades?)';
  const countUnits = new RegExp('\\b(' + numberPattern + ')\\s+' + unitPattern + '\\b', 'g');
  const mentionsUnit = new RegExp('\\b' + unitPattern + '\\b');
  const toNumber = (value) => /^\d+$/.test(value) ? Number(value) : NUMBER_WORDS.indexOf(value.replace(/^un[oa]$/, 'un'));

  function quote(input) {
    if (typeof input !== 'string' || !input.trim()) return result('empty', 'Escribe una solicitud o carga uno de los ejemplos.');
    if (input.length > MAX_LENGTH) return result('manual', 'Acorta la solicitud a 600 caracteres para revisarla.');
    const text = normalize(input.trim());
    const services = catalog.filter((item) => item.match.test(text));
    const outside = /\b(?:instal\w*|repar\w*|repuest\w*|recarg\w*|diagnostic\w*|desmont\w*|retir\w*|ventilador\w*|nevera\w*|caldera\w*|fuga\w*|filtro\w*|traslad\w*|pint\w*|basic\w*|lav\w*|desinfe\w*|cotiz\w*\s+(?:a|por)\s+\d+)\b/;
    if (!services.length || outside.test(text)) return result('outside', 'La demo solo cotiza mantenimiento y limpieza profunda de aires acondicionados. Revisa este caso manualmente.');
    if (!mentionsUnit.test(text)) return result('missing', 'Indica que se trata de aires acondicionados y cuántos equipos son.');
    if (/\b(?:no|sin|excepto|menos|aproximadamente|quizas|tal vez|posiblemente|mitad|otro[s]?|otra[s]?)\b/.test(text) ||
        /\b\d+\s*(?:[-–/.,]|\bo\b|\ba\b)\s*\d+/.test(text) ||
        /\b(?:solo|solamente|unicamente)\b/.test(text) && services.length > 1) {
      return result('manual', 'Hay una excepción o una cantidad ambigua. Escribe el total exacto de equipos y los servicios que aplican a todos.');
    }
    const matches = [...text.matchAll(countUnits)];
    if (!matches.length) return result('missing', '¿Cuántos aires acondicionados necesitan el servicio? Indica la cantidad exacta, por ejemplo: «2 equipos».');
    if (matches.length !== 1) return result('manual', 'Hay más de una cantidad de equipos. Cotiza cada grupo por separado.');
    const quantity = toNumber(matches[0][1]);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_UNITS ||
        new RegExp('\\b(?:entre\\s+)?' + numberPattern + '\\s+(?:o|a|y)\\s+' + numberPattern + '\\b').test(text)) {
      return result('manual', 'Indica una única cantidad entera de 1 a 50 equipos.');
    }
    const rest = text.slice(0, matches[0].index) + ' ' + text.slice(matches[0].index + matches[0][0].length);
    if (services.length > 1 && (new RegExp('\\b' + numberPattern + '\\b').test(rest) ||
        /\b(?:algunos|algunas|varios|cada grupo)\b/.test(rest))) {
      return result('manual', 'No está claro si ambos servicios aplican a todos los equipos. Separa los grupos.');
    }
    const city = /\bbogota\b/.test(text) ? 'Bogotá' : 'No indicada';
    const lines = services.map(({ id, name, price }) => ({ id, name, price, quantity, subtotal: price * quantity }));
    return { status: 'ready', city, lines, total: lines.reduce((sum, line) => sum + line.subtotal, 0) };
  }

  const api = Object.freeze({ quote, catalog, examples, MAX_LENGTH });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Cotizador = api;
})(globalThis);
