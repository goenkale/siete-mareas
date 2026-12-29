import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const parts = ['engine', 'art', 'table', 'control'];
const code = parts.map(name => read('src/' + name + '.js')).join('\n');
const result = read('src/page.html')
  .replace('/*FONTS*/', () => read('src/font.css'))
  .replace('/*CODE*/', () => code);

if (process.argv.includes('--check')) {
  assert.ok(result === read('index.html'), 'Actualiza index.html con npm run build.');
} else {
  writeFileSync(new URL('../index.html', import.meta.url), result);
}
