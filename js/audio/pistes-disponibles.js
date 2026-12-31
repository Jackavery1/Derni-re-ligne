/**
 * Pistes musicales présentes dans assets/musique/.
 * FICHIER GÉNÉRÉ par `npm run musique:liste` (et par `npm run media:musique`).
 * Tant qu'une piste est absente, le jeu joue sa version synthétisée sans requête inutile.
 */

/** @type {readonly string[]} */
export const PISTES_DISPONIBLES = [
    'classique',
    'menu_titre',
    'narratif_cutscene',
];

/** Début et fin de la partie répétée, en secondes. @type {Record<string, number[]>} */
export const BOUCLES_PISTES = {
    classique: [4, 141.36],
    menu_titre: [4, 161.76],
    narratif_cutscene: [4, 125.04],
};
