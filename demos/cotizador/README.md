# Cotizador de servicios · DyangoTech

Demo independiente para convertir una solicitud de mantenimiento o limpieza profunda de aires acondicionados en un borrador. Los precios son ficticios, sin IVA y sin envío automático.

## Probar
Abre el archivo `index.html` en Chrome, Edge o Firefox. Conserva `app.js`, `motor.js` y `estilos.css` en esa misma carpeta. No requiere servidor, instalación, cuenta, clave de API ni base de datos. Todos los datos se quedan en la pestaña y se pierden al recargar. No uses datos personales reales.

| Ejemplo | Resultado esperado |
| --- | --- |
| Solicitud completa | COP $400.000: dos mantenimientos de $120.000 y dos limpiezas profundas de $80.000 |
| Falta cantidad | Pregunta la cantidad; no muestra total |
| Fuera del catálogo | Remite a revisión manual; no muestra total |

Puedes editar el texto y pulsar **Generar borrador**. El analizador local usa reglas, no un modelo de IA; reconoce un catálogo pequeño y una sola cantidad de equipos. Los casos reconocidos como ambiguos se derivan a revisión. El resultado nunca es un precio final para un cliente.

## Código
- `index.html`, `estilos.css`, `app.js`: interfaz y estados de revisión.
- `motor.js`: interpretación local, validación y cálculo en enteros COP.
- `motor.test.cjs`: 15 pruebas con Node.js (18+); desde esta carpeta, ejecuta `node --test motor.test.cjs`.

Como siguiente paso, un extractor más flexible podría proponer los servicios y cantidades; el catálogo, las validaciones y el cálculo seguirían fuera del extractor.
