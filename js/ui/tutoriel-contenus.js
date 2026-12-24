import { t } from '../i18n/langue.js';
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
        titre: t('LES PIÈCES TOMBENT. VOUS RANGEZ.'),
        lignes: [
            t(
                'Une ligne remplie d’un bord à l’autre disparaît. Si la pile touche le plafond, ROBO recommence le monde.'
            ),
        ],
        avecControles: true,
    },
];

export const NOMBRE_SLIDES_PROLOGUE = SLIDES_PROLOGUE.length;

/** @type {{ titre: string, lignes: string[], avecControles?: boolean }[]} */
export const SLIDES_LIBRE = [
    {
        titre: t('BIENVENUE — MODE LIBRE'),
        lignes: [
            t(
                'Choisissez un monde sur la constellation, puis effacez des lignes pour monter en niveau.'
            ),
            t(
                'En mode Sans fin, quand le compteur TEMPS NIV. arrive à zéro, le niveau monte tout seul.'
            ),
            t('En mode Sprint, effacez 40 lignes le plus vite possible.'),
            t(
                'Une pièce qui touche le sol peut encore glisser un court instant avant de se figer. Profitez-en.'
            ),
        ],
        avecControles: true,
    },
    {
        titre: t('SCORE ET PROGRESSION'),
        lignes: [
            t(
                'Effacez plusieurs lignes d’un coup, et plusieurs fois de suite, pour multiplier les points. Chaque monde garde son record.'
            ),
            t(
                'Toutes les 15 à 20 pièces, une relique tombe : une pièce spéciale. Le compte à rebours est sous la pièce suivante.'
            ),
        ],
    },
    {
        titre: t('MODES AVANCÉS'),
        lignes: [
            t(
                'Coop, Architecte et Oracle se débloquent en campagne — chacun a son tutoriel au premier lancement.'
            ),
            t('La campagne Histoire (bouton rose) raconte la quête de ROBO et de VERA.'),
        ],
    },
];

export const NOMBRE_SLIDES_LIBRE = SLIDES_LIBRE.length;

/** @type {{ touche: string, action: string }[]} */
export const CONTROLES_CLAVIER = [
    { touche: '← →', action: t('Déplacer') },
    { touche: '↑ / Z', action: t('Tourner (horaire)') },
    { touche: 'X', action: t('Tourner (anti-horaire)') },
    { touche: '↓', action: t('Chute lente') },
    { touche: t('ESPACE'), action: t('Chute rapide') },
    { touche: 'C / ⇧', action: t('Réserve (hold)') },
    { touche: t('P / Échap'), action: 'Pause' },
];

/** @type {{ touche: string, action: string }[]} */
export const CONTROLES_TACTILES = [
    { touche: t('Glisser de côté'), action: t('Déplacer') },
    { touche: t('Toucher'), action: t('Tourner') },
    { touche: t('Glisser vers le bas'), action: t('Descendre') },
    { touche: t('Lancer vers le haut'), action: t('Lâcher d’un coup') },
];

/** @type {Record<'coop' | 'architecte' | 'oracle' | 'distorsion', { titre: string, lignes: string[] }>} */
export const CONTENUS = {
    coop: {
        titre: t('MODE COOPÉRATIF'),
        lignes: [
            t(
                'Deux joueurs partagent UN SEUL plateau : J1 colonnes 1–5 (gauche), J2 colonnes 6–10 (droite).'
            ),
            t(
                'Schéma : [ J1 | J1 | J1 | J1 | J1 | J2 | J2 | J2 | J2 | J2 ] — une ligne ne s’efface que si les DEUX moitiés sont remplies.'
            ),
            t('Au doigt : chaque joueur a ses boutons, J1 à gauche du plateau, J2 à droite.'),
            t(
                'Au clavier, J1 : Q, S, D pour déplacer, Z pour tourner, Maj gauche pour lâcher, E pour la réserve, R pour la passerelle (WASD sur un clavier anglais).'
            ),
            t(
                'Au clavier, J2 : flèches pour déplacer et tourner, Maj droit pour lâcher, 7 du pavé numérique pour la réserve, 9 pour la passerelle.'
            ),
            t(
                'La passerelle envoie votre prochaine pièce à l’autre joueur (1 par niveau). Coordonnez-vous !'
            ),
        ],
    },
    architecte: {
        titre: t('MODE ARCHITECTE'),
        lignes: [
            t(
                'Remplissez exactement le modèle bleu. Les pièces ne tombent pas toutes seules : placez-les, puis validez avec Entrée (ou le bouton OK).'
            ),
            t(
                'La touche C change de pièce. Une pièce ne remonte jamais : commencez par le bas. Aux niveaux moyens et experts, il y a des pièces en trop.'
            ),
            t(
                'La touche Retour arrière (ou le bouton ↩) annule le dernier placement. Un modèle rempli sans déborder ni gaspiller de pièce vaut 3 étoiles.'
            ),
        ],
    },
    oracle: {
        titre: t('MODE ORACLE'),
        lignes: [
            t('L’Oracle suggère un placement optimal pour la pièce en cours (fantôme cyan).'),
            t(
                'Suivez-la : 10 points de plus par pièce. Ignorez-la et effacez une ligne quand même : multiplicateur jusqu’à ×5.'
            ),
            t(
                'Ignorez-la sans rien effacer : le multiplicateur baisse. Pour les joueurs qui aiment le risque !'
            ),
            t('Disponible après le boss Avant-Garde. Activez-le depuis le menu ou en partie.'),
        ],
    },
    distorsion: {
        titre: t('ENTRAÎNEMENT — PUIS DISTORSION'),
        lignes: [
            t("L'Avant-Garde est un combat d'entraînement : PV réduits, attaques ralenties."),
            t(
                'La Distorsion a 3 phases : rangées de braise, glace + glitch, puis distorsion du plateau.'
            ),
            t(
                'Observez la jauge de vie et préparez-vous : elle change d’attaque chaque fois que la jauge baisse d’un tiers.'
            ),
            t("Validez l'entraînement avant d'affronter la finale."),
        ],
    },
};
