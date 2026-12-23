import { t } from '../i18n/langue.js';
/** Textes carte histoire — mécaniques boss avant combat. */
export const BRIEFINGS_MECANIQUES_BOSS = {
    brasier: t('Mécanique : rangées de braise sur le bas du plateau.'),
    sentinelle: t('Mécanique : colonnes gelées — anticipez le gel.'),
    archiviste: t(
        'Mécaniques : contrôles inversés, puis faux fantôme (ombre rose décalée — ne la suivez pas).'
    ),
    avantgarde: t('Mécaniques : permutations de colonnes et gel (entraînement ralenti).'),
    distorsion: t(
        'Mécaniques : phases multiples — rangées de braise, puis gel/glitch, puis distorsion du plateau.'
    ),
};

/** Infobulles première occurrence en combat (par type d’attaque). */
export const INFOBULLES_ATTAQUES_BOSS = {
    rangee_braise: {
        titre: t('RANGÉE DE BRAISE'),
        texte:
            t('Une rangée de braise apparaît en bas du plateau, avec une seule brèche. ') +
            t('Placez une pièce dans l’ouverture pour contenir la montée.'),
    },
    colonne_gelee: {
        titre: t('COLONNES GELÉES'),
        texte:
            t('Des colonnes se figent temporairement. Anticipez le gel et jouez autour ') +
            t('des colonnes encore libres.'),
    },
    faux_fantome: {
        titre: t('FAUX FANTÔME'),
        texte:
            t('Un second fantôme rose est affiché — ne le suivez pas. ') +
            t('Le fantôme cyan indique la chute réelle.'),
    },
    inverser_controles: {
        titre: t('CONTRÔLES INVERSÉS'),
        texte: t(
            'Gauche et droite sont inversés temporairement. Anticipez avant de placer la pièce.'
        ),
    },
    distorsion_plateau: {
        titre: t('DISTORSION DU PLATEAU'),
        texte: t('Le plateau est déformé visuellement — la logique de collision reste normale.'),
    },
    permutation_colonnes: {
        titre: t('PERMUTATION'),
        texte: t('Deux colonnes entières échangent leur place. Recomposez votre stratégie.'),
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
