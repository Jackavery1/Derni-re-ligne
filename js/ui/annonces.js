import { t } from '../i18n/langue.js';
import { etat } from '../etat/store-jeu.js';

const NOMS_PIECES = {
    I: t('barre'),
    O: t('carrée'),
    T: 'T',
    S: 'S',
    Z: 'Z',
    J: 'J',
    L: 'L',
};

export function annoncer(texte) {
    const el = document.getElementById('annonce-jeu');
    if (el) el.textContent = texte;
}

/** @param {{ type: string, x?: number, y?: number } | null | undefined} piece */
export function annoncerPieceActive(piece) {
    if (!piece) return;
    const nom = NOMS_PIECES[piece.type] ?? piece.type;
    const colonne = typeof piece.x === 'number' ? piece.x + 1 : null;
    const ligne = typeof piece.y === 'number' ? piece.y + 1 : null;
    if (colonne !== null && ligne !== null) {
        annoncer(t('Pièce {0}, colonne {1}, ligne {2}', nom, colonne, ligne));
        return;
    }
    annoncer(t('Nouvelle pièce {0}', nom));
}

export function annoncerPieceCourante() {
    annoncerPieceActive(etat.pieceActuelle);
}
