import { chargerNiveauxArchi } from './archi-niveaux-loader.js';

/** Gabarits procéduraux — puzzles supplémentaires après les niveaux manuels. */
/** @type {import('../archi-donnees/assembleur-niveaux.js').NiveauArchi[]} */
const MODELES_PROCEDURAUX = [
    {
        id: 'ligne',
        nom: 'LA TRAVERSE',
        biome: 'classique',
        difficulte: 1,
        parPieces: 2,
        deblocage: 150,
        silhouette: ['....####..', '....####..'],
        pieces: [{ type: 'I', qte: 2 }],
    },
    {
        id: 'escalier',
        nom: "L'ESCALIER",
        biome: 'lave',
        difficulte: 1,
        parPieces: 3,
        deblocage: 250,
        silhouette: ['......##..', '....####..', '..######..'],
        pieces: [
            { type: 'O', qte: 1 },
            { type: 'J', qte: 1 },
            { type: 'L', qte: 1 },
        ],
    },
    {
        id: 't_proc',
        nom: 'LA BALISE',
        biome: 'ocean',
        difficulte: 1,
        parPieces: 3,
        deblocage: 350,
        silhouette: ['....##....', '..######..', '...####...'],
        pieces: [
            { type: 'O', qte: 1 },
            { type: 'Z', qte: 1 },
            { type: 'S', qte: 1 },
        ],
    },
    {
        id: 'zigzag',
        nom: "L'ÉCLAIR",
        biome: 'foret',
        difficulte: 2,
        parPieces: 3,
        deblocage: 450,
        silhouette: ['..##......', '..####....', '....####..', '......##..'],
        pieces: [
            { type: 'O', qte: 3 },
            { type: 'J', qte: 1 },
        ],
    },
    {
        id: 'colonne',
        nom: 'LA COLONNE',
        biome: 'glace',
        difficulte: 2,
        parPieces: 5,
        deblocage: 550,
        silhouette: [
            '..######..',
            '....##....',
            '....##....',
            '....##....',
            '....##....',
            '..######..',
        ],
        pieces: [
            { type: 'J', qte: 2 },
            { type: 'L', qte: 2 },
            { type: 'O', qte: 1 },
            { type: 'Z', qte: 1 },
        ],
    },
    {
        id: 'pont',
        nom: 'LE PONT',
        biome: 'desert',
        difficulte: 2,
        parPieces: 6,
        deblocage: 650,
        silhouette: ['..######..', '##########', '##......##', '##......##'],
        pieces: [
            { type: 'I', qte: 3 },
            { type: 'O', qte: 1 },
            { type: 'S', qte: 1 },
            { type: 'J', qte: 1 },
            { type: 'L', qte: 1 },
        ],
    },
    {
        id: 'spirale',
        nom: 'LA SPIRALE',
        biome: 'cyber',
        difficulte: 3,
        parPieces: 7,
        deblocage: 750,
        silhouette: [
            '########..',
            '#......#..',
            '#.####.#..',
            '#.#....#..',
            '#.######..',
            '#.........',
            '#.........',
        ],
        pieces: [
            { type: 'I', qte: 3 },
            { type: 'J', qte: 2 },
            { type: 'L', qte: 2 },
            { type: 'T', qte: 1 },
            { type: 'O', qte: 1 },
        ],
    },
    {
        id: 'etoile',
        nom: "L'ÉTOILE",
        biome: 'lave',
        difficulte: 3,
        parPieces: 7,
        deblocage: 850,
        silhouette: ['....##....', '..######..', '##########', '..######..', '.##....##.'],
        pieces: [
            { type: 'I', qte: 1 },
            { type: 'O', qte: 2 },
            { type: 'S', qte: 1 },
            { type: 'Z', qte: 2 },
            { type: 'J', qte: 1 },
            { type: 'L', qte: 1 },
            { type: 'T', qte: 1 },
        ],
    },
    {
        id: 'mur',
        nom: 'LE REMPART',
        biome: 'ocean',
        difficulte: 3,
        parPieces: 8,
        deblocage: 950,
        silhouette: ['########..', '########..', '########..', '########..'],
        pieces: [
            { type: 'I', qte: 1 },
            { type: 'O', qte: 2 },
            { type: 'T', qte: 2 },
            { type: 'Z', qte: 1 },
            { type: 'J', qte: 1 },
            { type: 'S', qte: 1 },
            { type: 'L', qte: 2 },
        ],
    },
    {
        id: 'couronne',
        nom: 'LA COURONNE',
        biome: 'classique',
        difficulte: 3,
        parPieces: 9,
        deblocage: 1100,
        silhouette: ['..######..', '.########.', '########..', '.########.', '..######..'],
        pieces: [
            { type: 'I', qte: 2 },
            { type: 'T', qte: 2 },
            { type: 'Z', qte: 1 },
            { type: 'J', qte: 2 },
            { type: 'L', qte: 2 },
            { type: 'O', qte: 1 },
            { type: 'S', qte: 1 },
        ],
    },
];

/** @returns {import('../archi-donnees/assembleur-niveaux.js').NiveauArchi[]} */
export function obtenirNiveauxArchiProceduraux() {
    return MODELES_PROCEDURAUX.map((m) => ({
        id: `proc_${m.id}`,
        nom: m.nom,
        biome: m.biome,
        difficulte: /** @type {1 | 2 | 3} */ (m.difficulte),
        parPieces: m.parPieces,
        deblocage: m.deblocage,
        silhouette: m.silhouette,
        pieces: m.pieces,
    }));
}

/** @returns {Promise<import('../archi-donnees/assembleur-niveaux.js').NiveauArchi[]>} */
export function obtenirTousNiveauxArchi() {
    return chargerNiveauxArchi();
}
