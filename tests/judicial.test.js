const assert = require('node:assert/strict');
const fs = require('node:fs');
const J = require('../assets/judicial.js').PenalJudicial;

const dataset = JSON.parse(fs.readFileSync(require.resolve('../data/processed/catalog.json'), 'utf8'))
  .find(x => x.id === 'crim_just_ctz');
const rows = dataset.rows.filter(r => r.anio === 2024).filter(J.isCell);
const groups = J.collect(rows);
const counts = country => groups.find(g => g.pais === country).cells.map(c => c?.value ?? null);
assert.equal(groups.length, 31);
assert.equal(groups.flatMap(g => g.cells).filter(c => c?.value != null).length, 97);
assert.deepEqual(counts('DK'), [21206, 10711, 44177, 13584], 'No excluir un recuento de condenados superior a sospechosos');
assert.deepEqual(counts('BE'), [116156, 75515, null, null], 'No imputar ceros ni excluir una fase incompleta');
const template = {...rows[0], valor: 0, flag: 'p'};
assert.ok(J.collect([template])[0].cells.some(c => c?.value === 0 && c.flag === 'p'));
assert.deepEqual(J.collect([{...template, situacion: 'Prosecuted person'}]), []);
assert.deepEqual(J.collect([{...template, ciudadania: 'Total'}]), []);
assert.throws(() => J.collect([template, {...template, valor: 1}]), /duplicada/);
assert.throws(() => J.collect([{...template, valor: -1}]), /no válido/);
console.log('Fases judiciales: recuentos, faltantes, ceros, marcas y claves verificados.');
