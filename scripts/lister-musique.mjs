/** Régénère js/audio/pistes-disponibles.js à partir du contenu de assets/musique/. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

const DOSSIER = 'assets/musique';
const SORTIE = 'js/audio/pistes-disponibles.js';

export function listerPistes(dossier = DOSSIER) {
    if (!existsSync(dossier)) return [];
    const ids = readdirSync(dossier)
        .filter((f) => /^[a-z0-9_]+\.(ogg|m4a)$/.test(f))
        .map((f) => f.replace(/\.(ogg|m4a)$/, ''));
    return [...new Set(ids)].sort();
}

export function ecrireListePistes() {
    const pistes = listerPistes();
    const liste = pistes.length ? `[\n${pistes.map((p) => `    '${p}',\n`).join('')}]` : '[]';
    const fichierBoucles = `${DOSSIER}/boucles.json`;
    const boucles = existsSync(fichierBoucles)
        ? JSON.parse(readFileSync(fichierBoucles, 'utf8'))
        : {};
    const lignesBoucles = pistes
        .filter((p) => boucles[p])
        .map((p) => `    ${p}: [${boucles[p].join(', ')}],\n`)
        .join('');
    const contenu = `/**
 * Pistes musicales présentes dans assets/musique/.
 * FICHIER GÉNÉRÉ par \`npm run musique:liste\` (et par \`npm run media:musique\`).
 * Tant qu'une piste est absente, le jeu joue sa version synthétisée sans requête inutile.
 */

/** @type {readonly string[]} */
export const PISTES_DISPONIBLES = ${liste};

/** Début et fin de la partie répétée, en secondes. @type {Record<string, number[]>} */
export const BOUCLES_PISTES = {${lignesBoucles ? `\n${lignesBoucles}` : ''}};
`;
    const actuel = existsSync(SORTIE) ? readFileSync(SORTIE, 'utf8').replace(/\r\n/g, '\n') : '';
    if (actuel !== contenu) writeFileSync(SORTIE, contenu);
    console.log(`[musique] ${pistes.length} piste(s) : ${pistes.join(', ') || 'aucune'}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) ecrireListePistes();
