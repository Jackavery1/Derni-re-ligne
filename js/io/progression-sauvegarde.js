/** Sauvegarde complète dans un fichier : campagne, codex, exploits et records. */
import { exporterProgressionB10, importerProgressionB10 } from './progression-export-b10.js';
import { ecrireStockageJson, lireStockageJson } from './progression-stockage.js';

const CLE_HISTOIRE = 'derniereLigne_histoire';

/** Se fusionnent sans rien perdre : listes réunies, meilleurs nombres gardés. */
const CLES_FUSIONNEES = [
    'derniereLigne_codex',
    'derniereLigne_codexVus',
    'derniereLigne_statsGlobales',
    'derniereLigne_defiJour',
];

/** @param {unknown} v @returns {v is Record<string, any>} */
const estObjet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** @param {any} local @param {any} importe @returns {any} */
export function fusionnerProgression(local, importe) {
    if (local === null || local === undefined) return importe;
    if (Array.isArray(local) && Array.isArray(importe)) return [...new Set([...local, ...importe])];
    if (estObjet(local) && estObjet(importe)) {
        const cles = new Set([...Object.keys(local), ...Object.keys(importe)]);
        return Object.fromEntries(
            [...cles].map((cle) => [cle, fusionnerProgression(local[cle], importe[cle])])
        );
    }
    if (typeof local === 'number' && typeof importe === 'number') return Math.max(local, importe);
    return local;
}

/** @param {any} histoire */
function mesurerAvancement(histoire) {
    const nb = (/** @type {string} */ cle) =>
        Array.isArray(histoire?.[cle]) ? histoire[cle].length : 0;
    return (
        nb('mondesCompletes') * 1000 +
        nb('toutesFinObtenues') * 100 +
        nb('journauxTrouves') +
        nb('dossiersClos')
    );
}

export function exporterSauvegarde() {
    const fichier = exporterProgressionB10();
    for (const cle of [CLE_HISTOIRE, ...CLES_FUSIONNEES]) {
        const valeur = lireStockageJson(cle, null);
        if (valeur !== null) fichier.donnees[cle] = JSON.stringify(valeur);
    }
    return fichier;
}

/** @param {unknown} brut */
function lireJson(brut) {
    if (typeof brut !== 'string') return null;
    try {
        return JSON.parse(brut);
    } catch {
        return null;
    }
}

/**
 * Une campagne ne se mélange pas : la plus avancée des deux est gardée.
 * @param {unknown} payload
 * @returns {ReturnType<typeof importerProgressionB10> & { campagne: 'absente' | 'reprise' | 'conservee' }}
 */
export function importerSauvegarde(payload) {
    const resultat = importerProgressionB10(payload);
    if (!resultat.ok) return { ...resultat, campagne: 'absente' };
    const { donnees } = /** @type {{ donnees: Record<string, unknown> }} */ (payload);

    for (const cle of CLES_FUSIONNEES) {
        const importe = lireJson(donnees[cle]);
        const local = lireStockageJson(cle, null);
        const attendu = cle.includes('codex') ? Array.isArray(importe) : estObjet(importe);
        if (attendu) ecrireStockageJson(cle, fusionnerProgression(local, importe));
    }

    const histoire = lireJson(donnees[CLE_HISTOIRE]);
    if (!estObjet(histoire)) return { ...resultat, campagne: 'absente' };
    if (mesurerAvancement(histoire) <= mesurerAvancement(lireStockageJson(CLE_HISTOIRE, null))) {
        return { ...resultat, campagne: 'conservee' };
    }
    ecrireStockageJson(CLE_HISTOIRE, histoire);
    return { ...resultat, campagne: 'reprise' };
}
