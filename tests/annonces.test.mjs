import { describe, it, expect, beforeEach, vi } from 'vitest';
import { etat } from '../js/etat/store-jeu.js';
import {
    annoncer,
    annoncerPieceActive,
    annoncerPieceCourante,
    annoncerPosition,
} from '../js/ui/annonces.js';
import { decrirePlateau } from '../js/ui/description-plateau.js';

describe('annonces', () => {
    /** @type {{ textContent: string } | null} */
    let zone;
    let horloge = 0;

    beforeEach(() => {
        vi.restoreAllMocks();
        zone = { textContent: '' };
        vi.spyOn(performance, 'now').mockReturnValue((horloge += 1000));
        vi.spyOn(document, 'getElementById').mockImplementation((id) => {
            if (id === 'annonce-jeu') return zone;
            return null;
        });
    });

    it('annoncer met à jour la zone live', () => {
        annoncer('Combo x3');
        expect(zone.textContent).toBe('Combo x3');
    });

    it('annoncerPieceActive donne les colonnes occupées', () => {
        annoncerPieceActive({ type: 'T', x: 4, y: 2 });
        expect(zone.textContent).toBe('Pièce T, colonnes 5 à 7');
    });

    it('annoncerPieceActive sans position utilise le libellé générique', () => {
        annoncerPieceActive({ type: 'I' });
        expect(zone.textContent).toBe('Nouvelle pièce barre');
    });

    it('garde tous les messages d’un même coup', () => {
        annoncer('Combo 2');
        annoncer('1 ligne effacée');
        expect(zone.textContent).toBe('Combo 2. 1 ligne effacée');
    });

    it('un déplacement remplace le précédent', () => {
        etat.pieceActuelle = { type: 'I', rotation: 1, x: 0, y: 0 };
        annoncerPosition();
        etat.pieceActuelle.x = 1;
        annoncerPosition();
        expect(zone.textContent).toBe('colonne 4');
    });

    it('décrit le plateau, la suite et la réserve', () => {
        const plateau = Array.from({ length: 20 }, () => Array(10).fill(0));
        plateau[19][0] = '#fff';
        plateau[17][9] = '#fff';
        expect(
            decrirePlateau({
                plateau,
                pieceActuelle: { type: 'T', rotation: 0, x: 3, y: 0 },
                filePieces: [{ type: 'I' }],
                pieceEnReserve: { type: 'L' },
            })
        ).toBe(
            'Pièce T, colonnes 4 à 6. Hauteurs de gauche à droite : 1, 0, 0, 0, 0, 0, 0, 0, 0, 3. ' +
                'Trous : 2. Suivante : barre. En réserve : L'
        );
    });

    it('annoncerPieceCourante lit la pièce active du store', () => {
        etat.pieceActuelle = { type: 'O', x: 0, y: 0 };
        annoncerPieceCourante();
        expect(zone.textContent).toBe('Pièce carrée, colonnes 1 à 2');
    });
});
