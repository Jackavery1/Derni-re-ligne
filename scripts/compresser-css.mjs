import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { join } from 'path';
import { buildSync, transformSync } from 'esbuild';

const dossier = process.argv[2] ?? 'dist/styles';
const listerCss = () => readdirSync(dossier).filter((nom) => nom.endsWith('.css'));
const totalOctets = () => listerCss().reduce((t, nom) => t + statSync(join(dossier, nom)).size, 0);
const ko = (octets) => Math.round((octets / 1024) * 10) / 10;

const totalAvant = totalOctets();
const nbAvant = listerCss().length;

/** Feuilles chargées sans passer par `main.css` : pages de confidentialité et mode développeur. */
const FEUILLES_SEULES = new Set(['variables.css', 'page-texte.css', 'dev.css']);

// Une cinquantaine de feuilles reliées par @import, c'est trois allers-retours avant le premier
// affichage. Une seule feuille en fait un.
const entree = join(dossier, 'main.css');
if (existsSync(entree)) {
    buildSync({
        entryPoints: [entree],
        outfile: entree,
        allowOverwrite: true,
        bundle: true,
        minify: true,
        external: ['../assets/*'],
    });
    for (const nom of listerCss()) {
        if (nom !== 'main.css' && !FEUILLES_SEULES.has(nom)) rmSync(join(dossier, nom));
    }
}

for (const nom of listerCss()) {
    if (nom === 'main.css') continue;
    const chemin = join(dossier, nom);
    // esbuild connaît la syntaxe CSS : un simple remplacement cassait `calc(a + b)`.
    const { code } = transformSync(readFileSync(chemin, 'utf8'), { loader: 'css', minify: true });
    writeFileSync(chemin, code.trim());
}

console.log(
    `CSS : ${nbAvant} feuilles, ${ko(totalAvant)} Ko → ${listerCss().length}, ${ko(totalOctets())} Ko (${dossier})`
);
