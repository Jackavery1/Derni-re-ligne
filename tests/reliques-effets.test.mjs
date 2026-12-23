import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../js/achievements.js', () => ({ majStatsRelique: vi.fn() }));
vi.mock('../js/audio/audio.js', () => ({ AudioMoteur: { son: vi.fn() } }));
vi.mock('../js/ui/mascotte-robo.js', () => ({ reagirRoboRelique: vi.fn() }));
vi.mock('../js/ui/infobulles-contexte.js', () => ({ proposerInfobulleRelique: vi.fn() }));

import { CONFIG } from '../js/config/config-jeu.js';
import { RELIQUES } from '../js/config/contenu-jeu.js';
import { appliquerEffetRelique, configurerReliques } from '../js/logique/reliques.js';

const BAS = CONFIG.lignes - 1;
let plateau;

function jouer(biome, piece = { x: 0, y: 0 }) {
    configurerReliques({
        obtenirEtat: () => ({ plateau }),
        obtenirBiomeActif: () => biome,
        obtenirForme: () => RELIQUES[biome].forme,
        creerParticulesExplosion: vi.fn(),
    });
    appliquerEffetRelique(RELIQUES[biome], piece);
}

beforeEach(() => {
    plateau = Array.from({ length: CONFIG.lignes }, () => new Array(CONFIG.colonnes).fill(0));
});

describe('relique Virus', () => {
    it('ouvre les trous bouchés au lieu d’en percer', () => {
        plateau[BAS].fill('a');
        plateau[BAS][3] = 0;
        plateau[BAS - 1][3] = 'a';
        plateau[BAS - 2][3] = 'a';
        jouer('cyber');
        expect(plateau[BAS - 1][3]).toBe(0);
        expect(plateau[BAS - 2][3]).toBe(0);
        expect(plateau[BAS].filter((c) => c === 0)).toHaveLength(1);
    });

    it('ne touche à rien quand le tas n’a aucun trou', () => {
        plateau[BAS].fill('a', 0, 8);
        jouer('cyber');
        expect(plateau[BAS].filter((c) => c !== 0)).toHaveLength(8);
    });

    it('efface six cellules au plus', () => {
        for (let l = BAS - 9; l < BAS; l++) plateau[l][0] = 'a';
        jouer('cyber');
        expect(plateau.flat().filter((c) => c !== 0)).toHaveLength(3);
    });
});

describe('relique Spore', () => {
    it('comble ses propres creux pour former un bloc plein', () => {
        const piece = { x: 2, y: BAS - 2 };
        RELIQUES.foret.forme.forEach((ligne, l) =>
            ligne.forEach((v, c) => {
                if (v) plateau[piece.y + l][piece.x + c] = 'a';
            })
        );
        jouer('foret', piece);
        for (let l = 0; l < 3; l++) {
            expect(plateau[piece.y + l].slice(2, 5).every((c) => c !== 0)).toBe(true);
        }
        expect(plateau.flat().filter((c) => c !== 0)).toHaveLength(9);
    });
});

describe('relique Bulle', () => {
    it('s’envole sans laisser de trou ni toucher au tas', () => {
        plateau[BAS].fill('b', 0, 5);
        const piece = { x: 0, y: BAS - 2 };
        plateau[BAS - 2][1] = 'a';
        plateau[BAS - 1].fill('a', 0, 3);
        jouer('ocean', piece);
        expect(plateau.flat().filter((c) => c !== 0)).toEqual(['b', 'b', 'b', 'b', 'b']);
    });
});
