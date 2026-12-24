import { t } from '../i18n/langue.js';
/** Configurations des comportements « vivant » par biome. */
export const COMPORTEMENTS_VIVANT = {
    classique: null,

    lave: {
        nom: t('CONVECTION'),
        icone: '🔥',
        description: t("Les blocs anciens s'embrasent et disparaissent"),
        couleurAlerte: '#ff4500',
        intervalle: 22000,
        delaiMinimum: 30000,
        seuilAge: 15000,
        nbBlocs: 6,
    },

    ocean: {
        nom: t('COURANT MARIN'),
        icone: '🌊',
        description: t("Un courant déplace tous les blocs d'une case"),
        couleurAlerte: '#00cfff',
        intervalle: 18000,
        delaiMinimum: 25000,
        directionActuelle: 1,
    },

    foret: {
        nom: t('CROISSANCE'),
        icone: '🌿',
        description: t('Les blocs anciens font pousser de nouvelles cellules'),
        couleurAlerte: '#00cc44',
        intervalle: 15500,
        delaiMinimum: 22000,
        seuilAge: 20000,
        nbPousses: 4,
    },

    glace: {
        nom: t('GIVRE'),
        icone: '❄️',
        description: t('Le givre remplit partiellement des rangées vides'),
        couleurAlerte: '#aaeeff',
        intervalle: 24000,
        delaiMinimum: 32000,
        nbGivre: 5,
    },

    desert: {
        nom: t('ENSABLEMENT'),
        icone: '⌛',
        description: t('Le sable comble les trous les plus profonds'),
        couleurAlerte: '#ffbb44',
        intervalle: 17000,
        delaiMinimum: 22000,
        nbGrains: 4,
    },

    cyber: {
        nom: t('CORRUPTION'),
        icone: '⚠',
        description: t('Le virus efface des blocs au hasard'),
        couleurAlerte: '#ff00ff',
        intervalle: 18500,
        delaiMinimum: 24000,
        nbBlocs: 3,
    },

    fuochi: {
        nom: t('EXPLOSION SPONTANÉE'),
        icone: '💥',
        description: t('Une zone du plateau explose sans prévenir'),
        couleurAlerte: '#ffe600',
        intervalle: 28000,
        delaiMinimum: 38000,
        rayon: 2,
    },

    cosmos: {
        nom: t('ANTIGRAVITÉ'),
        icone: '🌌',
        description: t("Les blocs flottants montent d'une case"),
        couleurAlerte: '#7700ff',
        intervalle: 20000,
        delaiMinimum: 28000,
    },
};
