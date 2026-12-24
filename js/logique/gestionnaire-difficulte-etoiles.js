import { t } from '../i18n/langue.js';
import { DIFFICULTE_MONDES } from '../io/difficulte-mondes-chargement.js';
import { adapterConfigMonde } from './mode-difficulte.js';
import { store } from '../etat/store-jeu.js';

/**
 * @param {string} mondeId
 * @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} [etatHist]
 * @returns {[boolean, boolean, boolean]}
 */
export function calculerEtoiles(mondeId, etatHist) {
    const d = store.histoire.difficulte;
    const config =
        d?.mondeId === mondeId && d.config
            ? d.config
            : adapterConfigMonde(DIFFICULTE_MONDES[mondeId] ?? d?.config);
    const suivi = d?.suiviEtoiles ?? {
        topout: true,
        comboMax: 0,
        tetris: 0,
        pieces: 999,
        triples: 0,
    };
    const hist = etatHist ?? store.histoire.etat;

    const etoile2 = config?.etoile2
        ? evaluerDefiEtoile(config.etoile2, suivi, hist, mondeId)
        : false;
    const etoile3 = config?.etoile3
        ? evaluerDefiEtoile(config.etoile3, suivi, hist, mondeId)
        : false;

    return [true, etoile2, etoile3];
}

/** Une partie reprise en cours de monde n'a pas tout joué : ces étoiles demandent un parcours entier. */
const mondeEntier = () => !store.histoire.difficulte?.reprise;

/**
 * @type {Record<string, (def: any, suivi: any, hist: any, mondeId: string) => boolean>}
 */
const DEFIS_ETOILE = {
    sans_topout: (_def, suivi) => mondeEntier() && !suivi.topout,
    sans_continue: (_def, _suivi, hist, mondeId) => !hist?.continuesParBoss?.[mondeId],
    tetris: (def, suivi) => suivi.tetris >= (def.valeur ?? 1),
    tetris_triple: (def, suivi) => suivi.triples >= (def.valeur ?? 3),
    combo: (def, suivi) => suivi.comboMax >= (def.valeur ?? 2),
    pieces_max: (def, suivi) => mondeEntier() && suivi.pieces <= (def.valeur ?? 999),
    tops_volontaires: (def, _suivi, hist) =>
        (hist?.conditionsParadoxe?.topsVolontairesPrologue ?? 0) >= (def.valeur ?? 3),
    attente_sans_effacer: (_def, _suivi, hist) =>
        hist?.conditionsTrame?.actionDistorsionFaite === true,
};

/** @param {any} def @param {any} suivi @param {any} hist @param {string} mondeId */
function evaluerDefiEtoile(def, suivi, hist, mondeId) {
    return DEFIS_ETOILE[def.type]?.(def, suivi, hist, mondeId) ?? false;
}

/** @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} etatHist @param {string} mondeId @param {[boolean, boolean, boolean]} etoiles */
export function fusionnerEtoilesPersistees(etatHist, mondeId, etoiles) {
    if (!etatHist.etoilesParMonde) etatHist.etoilesParMonde = {};
    const ex = etatHist.etoilesParMonde[mondeId] ?? [false, false, false];
    etatHist.etoilesParMonde[mondeId] = [
        ex[0] || etoiles[0],
        ex[1] || etoiles[1],
        ex[2] || etoiles[2],
    ];
}

/** @param {import('../histoire/histoire-donnees-exports.js').ETAT_HISTOIRE_VIDE} etatHist @param {string} mondeId */
export function obtenirEtoilesPersistees(etatHist, mondeId) {
    return etatHist?.etoilesParMonde?.[mondeId] ?? [false, false, false];
}

/** @param {object | null | undefined} def */
export function libelleEtoile(def) {
    if (!def) return '';
    switch (def.type) {
        case 'sans_topout':
            return t('Terminez sans toucher le plafond');
        case 'sans_continue':
            return t('Vainquez sans échec');
        case 'tetris':
            return t("Réussissez {0} quadruplé(s) (4 lignes d'un coup)", def.valeur ?? 1);
        case 'tetris_triple':
            return t("Réussissez {0} quadruplés d'affilée", def.valeur ?? 3);
        case 'combo':
            return t('Réussissez un combo ×{0}', def.valeur ?? 2);
        case 'pieces_max':
            return t('Terminez en ≤ {0} pièces', def.valeur ?? 0);
        case 'attente_sans_effacer':
            return t(
                'Remplissez ≥50 % du plateau puis attendez {0} s sans effacer',
                def.valeur ?? 30
            );
        case 'tops_volontaires':
            return t('Perdez exprès {0} fois', def.valeur ?? 3);
        default:
            return '';
    }
}

/** @param {object} config @param {{ nom?: string, pvMax?: number }} [bossInfo] */
export function libelleObjectifPrincipal(config, bossInfo) {
    if (config.boss && bossInfo) {
        return t('Videz la jauge — {0} PV', bossInfo.pvMax ?? '?');
    }
    if (config.etapes?.length) {
        return t('{0} étapes, {1} lignes', config.etapes.length, config.objectifLignes);
    }
    return t('Effacez {0} lignes', config.objectifLignes ?? 0);
}
