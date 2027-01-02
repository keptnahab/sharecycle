// Before a release: are the pages that Apple and the law require really finished?
import { readFileSync } from 'node:fs';
let open = 0;
for (const f of ['datenschutz', 'privacy', 'hilfe', 'support']) {
  for (const p of new Set(readFileSync(new URL(`../public/${f}.html`, import.meta.url), 'utf8').match(/\[[A-Z][A-Z -]+\]/g))) {
    console.log(`public/${f}.html: ${p} noch ausfüllen`);
    open++;
  }
}
console.log(open ? `\n${open} Platzhalter offen.` : 'Alle Seiten sind ausgefüllt.');
process.exit(open ? 1 : 0);
