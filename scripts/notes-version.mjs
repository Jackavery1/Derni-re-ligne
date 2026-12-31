/** Affiche la section du CHANGELOG d'une version : `node scripts/notes-version.mjs v2.24.0`. */
import { readFileSync } from 'fs';

const version = (process.argv[2] ?? '').replace(/^v/, '');
const sections = readFileSync('CHANGELOG.md', 'utf8').split(/^(?=## \[)/m);
const section = sections.find((s) => s.startsWith(`## [${version}]`));
if (!section) {
    console.error(`Version ${version || '(vide)'} absente du CHANGELOG.`);
    process.exit(1);
}
console.log(section.split('\n').slice(1).join('\n').trim());
