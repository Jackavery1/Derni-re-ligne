/** Échelle unique : ms par descente d'une cellule (cohérente avec CONFIG : 920 ms = très lent). */
export const PALIERS_VITESSE_MS = {
    1: 860,
    2: 780,
    3: 700,
    4: 630,
    5: 565,
    6: 505,
    7: 450,
    8: 400,
    9: 355,
    10: 315,
    11: 280,
    12: 250,
    13: 225,
    14: 200,
    // Paliers réservés aux modes moyen, dur et hardcore (js/logique/mode-difficulte.js)
    15: 170,
    16: 145,
    17: 122,
    18: 103,
    19: 88,
    20: 75,
};

/** Plancher de la vitesse EFFECTIVE après tous modificateurs (éclipse, Surtension). */
export const VITESSE_PLANCHER_MS = 120;

/**
 * mission : partie abandonnée à finir (js/logique/mission-monde.js) ; dans une grille, D = bloc à
 * sauver, x = bloc ordinaire, . = case vide.
 * objectifLignes : total du monde. etapes : même total, découpé ; dossier = la mission s'y joue,
 * defi = petite mission sans fiche, maree = une rangée monte toutes les n pièces.
 * profilVitesse : vagues { a: fraction objectif, palier: n } — le palier peut monter ou descendre.
 * Boss : phasePaliers[i] → phase i+1. objectifLignes = SEUILS_COMPLETION existants.
 */
export const DIFFICULTE_MONDES = {
    monde_prologue: {
        objectifLignes: 18,
        etapes: [{ lignes: 5 }, { lignes: 6 }, { lignes: 7, defi: { type: 'multi', valeur: 1 } }],
        profilVitesse: [
            { a: 0, palier: 1 },
            { a: 0.55, palier: 2 },
        ],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'tops_volontaires', valeur: 3 },
    },
    monde_lave: {
        objectifLignes: 28,
        etapes: [{ lignes: 8 }, { lignes: 10, dossier: true }, { lignes: 10, maree: 10 }],
        profilVitesse: [
            { a: 0, palier: 3 },
            { a: 0.35, palier: 4 },
            { a: 0.5, palier: 5 },
            { a: 0.65, palier: 6 },
        ],
        etoile2: { type: 'combo', valeur: 3 },
        etoile3: { type: 'tetris', valeur: 1 },
        mission: { type: 'sauver', valeur: 4, grille: ['xx.....xDx', 'xDxx..xxxx', 'xxDx..xDxx'] },
    },
    monde_rouille: {
        objectifLignes: 28,
        etapes: [
            { lignes: 8 },
            { lignes: 10, dossier: true },
            { lignes: 10, defi: { type: 'multi', valeur: 2 } },
        ],
        profilVitesse: [
            { a: 0, palier: 3 },
            { a: 0.35, palier: 4 },
            { a: 0.5, palier: 5 },
            { a: 0.85, palier: 6 },
        ],
        etoile2: { type: 'pieces_max', valeur: 122 },
        etoile3: { type: 'combo', valeur: 4 },
        mission: { type: 'pile_basse', valeur: 26 },
    },
    monde_boss_1: {
        boss: true,
        phasePaliers: [4, 5, 6],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'sans_continue' },
    },
    monde_ocean: {
        objectifLignes: 28,
        etapes: [{ lignes: 8 }, { lignes: 10, dossier: true }, { lignes: 10, maree: 10 }],
        profilVitesse: [
            { a: 0, palier: 4 },
            { a: 0.25, palier: 5 },
            { a: 0.4, palier: 6 },
            { a: 0.9, palier: 6 },
        ],
        etoile2: { type: 'tetris', valeur: 1 },
        etoile3: { type: 'pieces_max', valeur: 121 },
        mission: { type: 'sauver', valeur: 6, grille: ['D........D', 'xD..xx..Dx', 'xxDxxD.xxx'] },
    },
    monde_foret: {
        objectifLignes: 30,
        etapes: [
            { lignes: 9 },
            { lignes: 11, dossier: true },
            { lignes: 10, defi: { type: 'pile_basse', valeur: 20 } },
        ],
        profilVitesse: [
            { a: 0, palier: 4 },
            { a: 0.25, palier: 5 },
            { a: 0.45, palier: 6 },
            { a: 0.85, palier: 7 },
        ],
        etoile2: { type: 'combo', valeur: 4 },
        etoile3: { type: 'tetris', valeur: 2 },
        mission: { type: 'sauver', valeur: 6, grille: ['D........D', 'xDx....xDx', 'xxD.xxDxxx'] },
    },
    monde_glace: {
        objectifLignes: 31,
        etapes: [{ lignes: 9 }, { lignes: 11, dossier: true }, { lignes: 11, maree: 14 }],
        profilVitesse: [
            { a: 0, palier: 5 },
            { a: 0.45, palier: 4 },
            { a: 0.75, palier: 6 },
        ],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'combo', valeur: 5 },
        mission: { type: 'multi', valeur: 2 },
    },
    monde_boss_2: {
        boss: true,
        phasePaliers: [6, 7, 8],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'sans_continue' },
    },
    monde_desert: {
        objectifLignes: 32,
        etapes: [
            { lignes: 9 },
            { lignes: 12, dossier: true },
            { lignes: 11, defi: { type: 'refrain', valeur: 4 } },
        ],
        profilVitesse: [
            { a: 0, palier: 6 },
            { a: 0.35, palier: 7 },
            { a: 0.6, palier: 9 },
            { a: 0.85, palier: 10 },
        ],
        etoile2: { type: 'tetris', valeur: 1 },
        etoile3: { type: 'pieces_max', valeur: 132 },
        mission: {
            type: 'sauver',
            valeur: 8,
            grille: ['DxxDxxxx..', 'xDxxxxDx..', 'xxxxDxxxD.', 'xDxxxDxxx.'],
        },
    },
    monde_eclipse: {
        objectifLignes: 31,
        etapes: [
            { lignes: 9 },
            { lignes: 11, dossier: true },
            {
                lignes: 11,
                defi: {
                    type: 'sauver',
                    valeur: 6,
                    grille: ['D........D', 'xDx....xDx', 'xxDx..xDxx'],
                },
            },
        ],
        profilVitesse: [
            { a: 0, palier: 7 },
            { a: 0.3, palier: 9 },
            { a: 0.55, palier: 6 },
            { a: 0.8, palier: 9 },
        ],
        etoile2: { type: 'combo', valeur: 4 },
        etoile3: { type: 'tetris', valeur: 2 },
        mission: { type: 'multi', valeur: 2 },
    },
    monde_cyber: {
        objectifLignes: 32,
        etapes: [{ lignes: 9 }, { lignes: 12, dossier: true }, { lignes: 11, maree: 14 }],
        profilVitesse: [
            { a: 0, palier: 5 },
            { a: 0.35, palier: 7 },
            { a: 0.55, palier: 5 },
            { a: 0.75, palier: 7 },
            { a: 0.92, palier: 6 },
        ],
        etoile2: { type: 'tetris', valeur: 1 },
        etoile3: { type: 'tetris_triple', valeur: 3 },
        mission: { type: 'pile_basse', valeur: 30 },
    },
    monde_boss_3: {
        boss: true,
        phasePaliers: [7, 8, 9],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'sans_continue' },
    },
    monde_fuochi: {
        objectifLignes: 33,
        etapes: [
            { lignes: 9 },
            { lignes: 12, dossier: true },
            { lignes: 12, defi: { type: 'multi', valeur: 3 } },
        ],
        profilVitesse: [
            { a: 0, palier: 5 },
            { a: 0.3, palier: 7 },
            { a: 0.5, palier: 5 },
            { a: 0.7, palier: 8 },
            { a: 0.9, palier: 6 },
        ],
        etoile2: { type: 'combo', valeur: 5 },
        etoile3: { type: 'tetris', valeur: 2 },
        mission: { type: 'refrain', valeur: 4 },
    },
    monde_cosmos: {
        objectifLignes: 34,
        etapes: [{ lignes: 10 }, { lignes: 12, dossier: true }, { lignes: 12, maree: 9 }],
        profilVitesse: [
            { a: 0, palier: 9 },
            { a: 0.4, palier: 10 },
            { a: 0.6, palier: 9 },
            { a: 0.8, palier: 11 },
        ],
        etoile2: { type: 'tetris', valeur: 1 },
        etoile3: { type: 'pieces_max', valeur: 140 },
        mission: {
            type: 'sauver',
            valeur: 8,
            grille: ['D........D', 'xD......Dx', 'xxx....xxx', 'xDxx..xxDx', 'xxxx..xDDx'],
        },
    },
    monde_vide: {
        objectifLignes: 32,
        etapes: [
            { lignes: 9 },
            { lignes: 12, dossier: true },
            { lignes: 11, defi: { type: 'multi', valeur: 3 } },
        ],
        profilVitesse: [
            { a: 0, palier: 8 },
            { a: 0.45, palier: 10 },
            { a: 0.75, palier: 8 },
        ],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'combo', valeur: 5 },
        mission: { type: 'pile_basse', valeur: 28 },
    },
    monde_boss_4: {
        boss: true,
        entrainement: true,
        phasePaliers: [10, 11, 12],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'sans_continue' },
    },
    monde_finale: {
        boss: true,
        phasePaliers: [10, 11, 11],
        etoile2: { type: 'sans_topout' },
        etoile3: { type: 'attente_sans_effacer', valeur: 30 },
    },
    monde_miroir: {
        objectifLignes: 33,
        etapes: [
            { lignes: 9 },
            { lignes: 12, dossier: true },
            {
                lignes: 12,
                defi: {
                    type: 'sauver',
                    valeur: 6,
                    grille: ['D........D', 'xxD....Dxx', 'xDxx..xxDx'],
                },
            },
        ],
        profilVitesse: [
            { a: 0, palier: 9 },
            { a: 0.45, palier: 9 },
            { a: 0.8, palier: 10 },
        ],
        etoile2: { type: 'tetris', valeur: 1 },
        etoile3: { type: 'sans_topout' },
        mission: { type: 'refrain', valeur: 6 },
    },
    monde_trame: {
        objectifLignes: 28,
        etapes: [
            { lignes: 8 },
            { lignes: 10, defi: { type: 'multi', valeur: 2 } },
            { lignes: 10, defi: { type: 'pile_basse', valeur: 26 } },
        ],
        profilVitesse: [
            { a: 0, palier: 9 },
            { a: 0.3, palier: 10 },
            { a: 0.45, palier: 11 },
            { a: 0.6, palier: 12 },
            { a: 0.75, palier: 13 },
            { a: 0.9, palier: 14 },
        ],
        etoile2: { type: 'tetris', valeur: 2 },
        etoile3: { type: 'sans_topout' },
    },
    monde_paradoxe: {
        objectifLignes: 12,
        zen: true,
        profilVitesse: [{ a: 0, palier: 3 }],
        etoile2: null,
        etoile3: null,
    },
};
