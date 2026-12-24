import { rmSync } from 'fs';
import { basename, resolve } from 'path';
import { rolldown } from 'rolldown';

/**
 * esbuild crée un petit fichier par combinaison d'écrans qui partagent un module : le démarrage
 * en demandait près de cent. On les réunit pour que le téléphone fasse deux requêtes au lieu de cent.
 */

/** @param {import('esbuild').Metafile} metafile @param {string} racine nom du fichier de départ */
function listerImportsStatiques(metafile, racine) {
    const depart = Object.keys(metafile.outputs).find((p) => basename(p) === racine);
    /** @type {Set<string>} */
    const vus = new Set();
    const pile = depart ? [depart] : [];
    while (pile.length > 0) {
        const fichier = /** @type {string} */ (pile.pop());
        if (vus.has(fichier)) continue;
        vus.add(fichier);
        for (const imp of metafile.outputs[fichier]?.imports ?? []) {
            if (imp.kind === 'import-statement') pile.push(imp.path);
        }
    }
    return new Set([...vus].map((p) => basename(p)));
}

/**
 * @param {object} options
 * @param {import('esbuild').Metafile} options.metafile résultat d'esbuild
 * @param {string} options.source dossier écrit par esbuild
 * @param {string} options.sortie dossier final
 * @param {string[]} options.exclus fichiers de test et de développement
 * @returns {Promise<{ prechargements: string[], exclus: string[] }>}
 */
export async function regrouperJs({ metafile, source, sortie, exclus }) {
    const demarrage = listerImportsStatiques(metafile, 'bundle.js');
    const horsProd = new Set(exclus);
    const entrees = ['bundle', 'neo-test-init', 'dev-init'];

    const build = await rolldown({
        input: Object.fromEntries(entrees.map((n) => [n, resolve(source, `${n}.js`)])),
        logLevel: 'warn',
    });
    const { output } = await build.write({
        dir: sortie,
        format: 'esm',
        minify: true,
        hashCharacters: 'base36',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunk-[hash].js',
        codeSplitting: {
            groups: [
                {
                    name: 'demarrage',
                    priority: 2,
                    test: (id) => demarrage.has(basename(id)),
                },
            ],
        },
    });
    await build.close();

    const chunks = output.filter((o) => o.type === 'chunk');
    const bundle = chunks.find((c) => c.fileName === 'bundle.js');
    const nouveauxExclus = chunks
        .filter(
            (c) => c.moduleIds.length > 0 && c.moduleIds.every((id) => horsProd.has(basename(id)))
        )
        .map((c) => c.fileName);

    rmSync(source, { recursive: true, force: true });
    return {
        prechargements: bundle?.imports ?? [],
        exclus: [...new Set(['neo-test-init.js', 'dev-init.js', ...nouveauxExclus])],
    };
}
