import { t } from '../i18n/langue.js';
/** Ce que fait chaque gardien, dit avant le combat. */
export const BRIEFINGS_MECANIQUES_BOSS = {
    brasier: t('Il pousse des rangées de braise sous votre tas, avec une seule brèche à boucher.'),
    sentinelle: t('Elle remplit de glace le bas de deux colonnes, puis la glace fond.'),
    archiviste: t(
        'Il échange gauche et droite, puis ajoute un faux fantôme rose sous votre pièce : ne le suivez pas.'
    ),
    avantgarde: t('Elle échange des colonnes, gèle, inverse gauche et droite. Doucement.'),
    distorsion: t(
        'Elle monte des rangées de braise, puis gèle et échange les colonnes, puis fait glisser vos pièces.'
    ),
};

/** Chaque attaque : son nom et la consigne, affichés avant qu'elle tombe. */
export const INFOBULLES_ATTAQUES_BOSS = {
    rangee_braise: {
        titre: t('RANGÉE DE BRAISE'),
        texte: t('Le tas va monter d’une ligne. Bouchez la case encadrée pour l’effacer.'),
    },
    colonne_gelee: {
        titre: t('COLONNES GELÉES'),
        texte: t('La glace remplit le bas des colonnes marquées, puis elle fond. Jouez ailleurs.'),
    },
    faux_fantome: {
        titre: t('FAUX FANTÔME'),
        texte: t('L’ombre rose ment. Votre pièce tombera sur l’ombre bleue.'),
    },
    inverser_controles: {
        titre: t('GAUCHE ET DROITE INVERSÉES'),
        texte: t('Pour aller à gauche, appuyez à droite. Et l’inverse.'),
    },
    distorsion_plateau: {
        titre: t('LE PLATEAU PENCHE'),
        texte: t('Chaque pièce posée glisse d’une case.'),
    },
    permutation_colonnes: {
        titre: t('COLONNES ÉCHANGÉES'),
        texte: t('Les deux colonnes marquées vont changer de place.'),
    },
};

/** @param {string | undefined} bossId */
export function obtenirBriefingMecaniqueBoss(bossId) {
    if (!bossId) return '';
    return BRIEFINGS_MECANIQUES_BOSS[bossId] ?? '';
}

/** @param {string | undefined} typeAttaque */
export function obtenirInfobulleAttaqueBoss(typeAttaque) {
    if (!typeAttaque) return null;
    return (
        INFOBULLES_ATTAQUES_BOSS[
            /** @type {keyof typeof INFOBULLES_ATTAQUES_BOSS} */ (typeAttaque)
        ] ?? null
    );
}
