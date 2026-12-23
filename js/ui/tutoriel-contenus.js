export const CLES = {
    prologue: 'derniereLigne_tutorielHistoireVu',
    libre: 'derniereLigne_tutorielLibreVu',
    coop: 'derniereLigne_tutorielCoopVu',
    architecte: 'derniereLigne_tutorielArchitecteVu',
    oracle: 'derniereLigne_tutorielOracleVu',
    distorsion: 'derniereLigne_tutorielDistorsionVu',
};

/** @type {{ titre: string, lignes: string[], avecControles?: boolean }[]} */
export const SLIDES_PROLOGUE = [
    {
        titre: 'BIENVENUE DANS DERNIÈRE LIGNE',
        lignes: [
            'Parcourez la carte des mondes (souris ou liste clavier) et suivez ROBO à travers l’histoire.',
            'Molette ou pincement pour zoomer, clic-glisser pour déplacer. Sur mobile : glissez un doigt.',
        ],
        avecControles: true,
    },
    {
        titre: 'OBJECTIFS, BOSS ET MONDES',
        lignes: [
            'Chaque monde se termine après un quota de lignes ou un combat de boss — visez ★★★ pour les secrets.',
            'Les boss changent de phase quand leur jauge baisse ; le palier de vitesse monte en partie.',
            'Une pièce qui touche le sol peut encore glisser un court instant avant de se figer. Profitez-en.',
            'Chaque monde a ses propres règles (météo, blocs vivants, reliques…). Elles s’affichent sous l’objectif.',
        ],
    },
    {
        titre: 'RELIQUES ET ORACLE',
        lignes: [
            'Toutes les 15 à 20 pièces, une relique tombe : une pièce spéciale, propre à chaque monde.',
            "L'Oracle (débloqué plus tard) suggère un placement : suivez-le ou défiez-le pour multiplier le score.",
            'Amusez-vous — les modes Coop, Architecte et Oracle ont leur propre tutoriel au premier lancement.',
        ],
    },
];

export const NOMBRE_SLIDES_PROLOGUE = SLIDES_PROLOGUE.length;

/** @type {{ titre: string, lignes: string[], avecControles?: boolean }[]} */
export const SLIDES_LIBRE = [
    {
        titre: 'BIENVENUE — MODE LIBRE',
        lignes: [
            'Choisissez un monde sur la constellation, puis effacez des lignes pour monter en niveau.',
            'En mode Sans fin, quand le compteur TEMPS NIV. arrive à zéro, le niveau monte tout seul.',
            'En mode Sprint, effacez 40 lignes le plus vite possible.',
            'Une pièce qui touche le sol peut encore glisser un court instant avant de se figer. Profitez-en.',
        ],
        avecControles: true,
    },
    {
        titre: 'SCORE ET PROGRESSION',
        lignes: [
            'Effacez plusieurs lignes d’un coup, et plusieurs fois de suite, pour multiplier les points. Chaque monde garde son record.',
            'Toutes les 15 à 20 pièces, une relique tombe : une pièce spéciale. Le compte à rebours est sous la pièce suivante.',
        ],
    },
    {
        titre: 'MODES AVANCÉS',
        lignes: [
            'Coop, Architecte et Oracle se débloquent en campagne — chacun a son tutoriel au premier lancement.',
            'La campagne Histoire (bouton rose) raconte la quête de ROBO et de VERA.',
        ],
    },
];

export const NOMBRE_SLIDES_LIBRE = SLIDES_LIBRE.length;

/** @type {{ touche: string, action: string }[]} */
export const CONTROLES_CLAVIER = [
    { touche: '← →', action: 'Déplacer' },
    { touche: '↑ / Z', action: 'Tourner (horaire)' },
    { touche: 'X', action: 'Tourner (anti-horaire)' },
    { touche: '↓', action: 'Chute lente' },
    { touche: 'ESPACE', action: 'Chute rapide' },
    { touche: 'C / ⇧', action: 'Réserve (hold)' },
    { touche: 'P / Échap', action: 'Pause' },
];

/** @type {Record<'coop' | 'architecte' | 'oracle' | 'distorsion', { titre: string, lignes: string[] }>} */
export const CONTENUS = {
    coop: {
        titre: 'MODE COOPÉRATIF',
        lignes: [
            'Deux joueurs partagent UN SEUL plateau : J1 colonnes 1–5 (gauche), J2 colonnes 6–10 (droite).',
            'Schéma : [ J1 | J1 | J1 | J1 | J1 | J2 | J2 | J2 | J2 | J2 ] — une ligne ne s’efface que si les DEUX moitiés sont remplies.',
            'Au doigt : chaque joueur a ses boutons, J1 à gauche du plateau, J2 à droite.',
            'Au clavier, J1 : Q, S, D pour déplacer, Z pour tourner, Maj gauche pour lâcher, E pour la réserve, R pour la passerelle (WASD sur un clavier anglais).',
            'Au clavier, J2 : flèches pour déplacer et tourner, Maj droit pour lâcher, 7 du pavé numérique pour la réserve, 9 pour la passerelle.',
            'La passerelle envoie votre prochaine pièce à l’autre joueur (1 par niveau). Coordonnez-vous !',
        ],
    },
    architecte: {
        titre: 'MODE ARCHITECTE',
        lignes: [
            'Remplissez exactement le modèle bleu. Les pièces ne tombent pas toutes seules : placez-les, puis validez avec Entrée (ou le bouton OK).',
            'La touche C change de pièce. Une pièce ne remonte jamais : commencez par le bas. Aux niveaux moyens et experts, il y a des pièces en trop.',
            'La touche Retour arrière (ou le bouton ↩) annule le dernier placement. Un modèle rempli sans déborder ni gaspiller de pièce vaut 3 étoiles.',
        ],
    },
    oracle: {
        titre: 'MODE ORACLE',
        lignes: [
            'L’Oracle suggère un placement optimal pour la pièce en cours (fantôme cyan).',
            'Suivez-la : 10 points de plus par pièce. Ignorez-la et effacez une ligne quand même : multiplicateur jusqu’à ×5.',
            'Ignorez-la sans rien effacer : le multiplicateur baisse. Pour les joueurs qui aiment le risque !',
            'Disponible après le boss Avant-Garde. Activez-le depuis le menu ou en partie.',
        ],
    },
    distorsion: {
        titre: 'ENTRAÎNEMENT — PUIS DISTORSION',
        lignes: [
            "L'Avant-Garde est un combat d'entraînement : PV réduits, attaques ralenties.",
            'La Distorsion a 3 phases : rangées de braise, glace + glitch, puis distorsion du plateau.',
            'Observez la jauge de vie et préparez-vous : elle change d’attaque chaque fois que la jauge baisse d’un tiers.',
            "Validez l'entraînement avant d'affronter la finale.",
        ],
    },
};
