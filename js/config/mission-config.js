import { t } from '../i18n/langue.js';
/** Missions des mondes : une partie abandonnée à finir, en plus des lignes à effacer. */

/** @typedef {{ type: 'sauver' | 'multi' | 'refrain' | 'pile_basse', valeur: number, grille?: string[] }} MissionMonde */

/** Couleur des blocs à sauver : elle sert aussi à les compter sur le plateau. */
export const COULEUR_DOSSIER = '#ffd54a';
/** Blocs ordinaires de la partie abandonnée. */
export const COULEUR_GRILLE_ABANDONNEE = '#6f7799';
/** Part de l'objectif de lignes offerte quand la mission est accomplie. */
export const PART_LIGNES_OFFERTES = 0.2;

/** @type {Record<MissionMonde['type'], { court: string, long: (n: number) => string }>} */
const LIBELLES = {
    sauver: { court: t('FICHES'), long: (n) => t("Sauvez les {0} blocs marqués d'une fiche", n) },
    multi: {
        court: t('DOUBLÉS'),
        long: (n) => t("Effacez {0} fois deux lignes ou plus d'un coup", n),
    },
    refrain: {
        court: t('SURTENSION'),
        long: (n) => t('Effacez {0} lignes pendant une surtension', n),
    },
    pile_basse: {
        court: t('PILE BASSE'),
        long: (n) => t('Posez {0} pièces de suite sans dépasser la mi-hauteur', n),
    },
};

/** @param {MissionMonde | null | undefined} mission */
export function libelleMission(mission) {
    return mission ? LIBELLES[mission.type].long(mission.valeur) : '';
}

/** @param {MissionMonde} mission */
export function libelleCourtMission(mission) {
    return LIBELLES[mission.type].court;
}

/** @param {number} objectifLignes */
export function lignesOffertes(objectifLignes) {
    return Math.max(2, Math.round(objectifLignes * PART_LIGNES_OFFERTES));
}
