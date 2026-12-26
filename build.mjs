// Production build: validates the data against the assets, then copies src/ to dist/.
import { cpSync, existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const ARCHIVE = new Function(readFileSync(`${root}src/data.js`, 'utf8') + 'return ARCHIVE;')();
const errors = [];
let count = 0;
for (const [decade, list] of Object.entries(ARCHIVE)) {
  if (list.length !== 15) errors.push(`${decade}: ${list.length} slots, expected 15`);
  for (const row of list.filter(Boolean)) {
    count++;
    for (const dir of ['thumbs', 'posters']) {
      const file = `${root}src/assets/${dir}/${row[0]}.webp`;
      if (!existsSync(file) || !statSync(file).size) errors.push(`missing ${dir}/${row[0]}.webp (${row[1]})`);
    }
  }
}
for (const f of ['index.html', 'styles.css', 'font.css', 'data.js', 'app.js', 'tear.js', 'assets/fabric.webp',
  ...['bart', 'teddy', 'panther', 'hand'].map(n => `assets/stickers/${n}.webp`)])
  if (!existsSync(`${root}src/${f}`)) errors.push(`missing ${f}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

rmSync(`${root}dist`, { recursive: true, force: true });
cpSync(`${root}src`, `${root}dist`, { recursive: true });
console.log(`Built dist/ with ${count} cartoons.`);
if (count < 75) console.warn(`Note: ${75 - count} entry still has no supplied poster.`);
