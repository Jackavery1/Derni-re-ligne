import { JOURNAUX_VERA, SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { obtenirEtatHistoirePersiste } from './histoire-etat.js';
import { chargerEtatHistoire, sauvegarderEtatHistoire } from '../io/progression.js';
import { store } from '../etat/store-jeu.js';
import { lignesSelonMode } from '../logique/mode-difficulte.js';

export const SEUILS_COMPLETION = {
    classique: 10,
    lave: 12,
    rouille: 11,
    ocean: 12,
    foret: 12,
    glace: 12,
    desert: 16,
    eclipse: 14,
    cyber: 14,
    fuochi: 14,
    cosmos: 16,
    vide: 14,
    miroir: 14,
    trame: 14,
};

/** Lignes à effacer pour réussir un monde, dans le mode de difficulté choisi. @param {string} biomeId */
export function seuilCompletion(biomeId) {
    const base = SEUILS_COMPLETION[biomeId];
    return base === undefined ? 10 : lignesSelonMode(base);
}

/** @returns {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} */
export function obtenirEtatHistoire() {
    return obtenirEtatHistoirePersiste();
}

export function rafraichirEtatHistoire() {
    store.histoire.etat = chargerEtatHistoire();
    return store.histoire.etat;
}

/**
 * @param {string} mondeId
 * @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} [etatHist]
 * @returns {'verrouille'|'disponible'|'complete'}
 */
export function obtenirEtatMonde(mondeId, etatHist) {
    const etat = etatHist ?? obtenirEtatHistoire();
    if (etat.mondesCompletes.includes(mondeId)) return 'complete';
    if (mondePeutEtreJoue(mondeId, etat)) return 'disponible';
    return 'verrouille';
}

/**
 * @param {string} mondeId
 * @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} [etatHist]
 * @returns {boolean}
 */
export function mondePeutEtreJoue(mondeId, etatHist) {
    const etat = etatHist ?? obtenirEtatHistoire();
    const monde = SEQUENCE_HISTOIRE.find((m) => m.id === mondeId);
    if (!monde) return false;

    if (monde.estCache) return mondeSecretEstDebloque(mondeId, etat);

    if (monde.ordreGlobal === 1) return true;

    const sequencePrincipale = SEQUENCE_HISTOIRE.filter((m) => !m.estCache);
    const indexMonde = sequencePrincipale.findIndex((m) => m.id === mondeId);
    if (indexMonde <= 0) return true;

    const mondePrecedent = sequencePrincipale[indexMonde - 1];
    return etat.mondesCompletes.includes(mondePrecedent.id);
}

/** @param {string} mondeId @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} etat */
function mondeSecretEstDebloque(mondeId, etat) {
    switch (mondeId) {
        case 'monde_miroir':
            return (
                etat.conditionsMiroir.bossArchivisteVaincu &&
                etat.conditionsMiroir.tetrisTriplesCyber >= 3
            );
        case 'monde_trame':
            return (
                etat.conditionsTrame.miroirComplete &&
                etat.conditionsTrame.tousJournauxTrouves &&
                etat.conditionsTrame.tousBossSansContinue &&
                etat.conditionsTrame.actionDistorsionFaite
            );
        case 'monde_paradoxe':
            return (
                etat.conditionsParadoxe.finSecreteObtenue &&
                etat.conditionsParadoxe.topsVolontairesPrologue >= 3
            );
        default:
            return false;
    }
}

/**
 * Prochain monde narratif non complété après `mondeId` (ordre global).
 * @param {string} mondeId
 * @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} [etatHist]
 * @returns {string | null}
 */
export function obtenirProchainMondeCampagne(mondeId, etatHist) {
    const etat = etatHist ?? obtenirEtatHistoire();
    const triee = [...SEQUENCE_HISTOIRE].sort((a, b) => a.ordreGlobal - b.ordreGlobal);
    const idx = triee.findIndex((m) => m.id === mondeId);
    if (idx < 0) return null;

    for (let i = idx + 1; i < triee.length; i++) {
        const candidat = triee[i];
        if (!mondePeutEtreJoue(candidat.id, etat)) continue;
        if (etat.mondesCompletes.includes(candidat.id)) continue;
        return candidat.id;
    }
    return null;
}

/**
 * Premier monde de la campagne jouable et non complété, dans l'ordre de l'histoire.
 * @returns {(typeof SEQUENCE_HISTOIRE)[number] | null} null quand la campagne est terminée
 */
export function obtenirProchainMondeCarte() {
    const etat = obtenirEtatHistoire();
    return (
        SEQUENCE_HISTOIRE.filter((m) => !m.estCache)
            .sort((a, b) => a.ordreGlobal - b.ordreGlobal)
            .find((m) => !etat.mondesCompletes.includes(m.id) && mondePeutEtreJoue(m.id, etat)) ??
        null
    );
}

export function masquerPanneauDetails() {
    const panneau = document.getElementById('histoire-monde-details');
    panneau?.classList.add('histoire-panneau-masque');
}

export function obtenirProgressionGlobale() {
    const etat = obtenirEtatHistoire();
    const sequencePrincipale = SEQUENCE_HISTOIRE.filter((m) => !m.estCache);
    const nbTotal = sequencePrincipale.length;
    const nbCompletes = sequencePrincipale.filter((m) =>
        etat.mondesCompletes.includes(m.id)
    ).length;
    const nbJournaux = etat.journauxTrouves.length;
    const nbJournauxTotal = JOURNAUX_VERA.length;
    return { nbCompletes, nbTotal, nbJournaux, nbJournauxTotal };
}

/** @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} etatHist */
export function sauvegarderEtatHistoireStore(etatHist) {
    sauvegarderEtatHistoire(etatHist);
    store.histoire.etat = etatHist;
}
