/** Met le plateau en phrases, pour jouer sans le voir. */
import { t } from '../i18n/langue.js';
import { extraireForme } from '../logique/moteur-piece.js';

const NOMS_PIECES = {
    I: t('barre'),
    O: t('carrée'),
    T: 'T',
    S: 'S',
    Z: 'Z',
    J: 'J',
    L: 'L',
};

/** @param {{ type: string, reliqueForme?: number[][] }} piece */
export function nommerPiece(piece) {
    if (piece.reliqueForme) return t('relique');
    return NOMS_PIECES[piece.type] ?? piece.type;
}

/**
 * Colonnes que la pièce occupe vraiment, comptées à partir de 1.
 * @param {{ type: string, rotation?: number, x?: number, reliqueForme?: number[][] } | null | undefined} piece
 */
export function colonnesOccupees(piece) {
    if (typeof piece?.x !== 'number') return '';
    const forme = extraireForme({ ...piece, rotation: piece.rotation ?? 0 });
    const pleines = forme[0].map((_, c) => c).filter((c) => forme.some((ligne) => ligne[c]));
    const debut = piece.x + pleines[0] + 1;
    const fin = piece.x + pleines[pleines.length - 1] + 1;
    return debut === fin ? t('colonne {0}', debut) : t('colonnes {0} à {1}', debut, fin);
}

/** @param {(number | string)[][]} plateau */
export function mesurerPlateau(plateau) {
    const hauteurs = plateau[0].map((_, c) => {
        const haut = plateau.findIndex((ligne) => ligne[c]);
        return haut === -1 ? 0 : plateau.length - haut;
    });
    let trous = 0;
    hauteurs.forEach((hauteur, c) => {
        for (let l = plateau.length - hauteur; l < plateau.length; l++) {
            if (!plateau[l][c]) trous++;
        }
    });
    return { hauteurs, trous };
}

/** @param {{ plateau: (number | string)[][], pieceActuelle: any, filePieces?: any[], pieceEnReserve?: any }} partie */
export function decrirePlateau(partie) {
    const { hauteurs, trous } = mesurerPlateau(partie.plateau);
    const phrases = [];
    if (partie.pieceActuelle) {
        phrases.push(
            t(
                'Pièce {0}, {1}',
                nommerPiece(partie.pieceActuelle),
                colonnesOccupees(partie.pieceActuelle)
            )
        );
    }
    phrases.push(
        hauteurs.every((h) => h === 0)
            ? t('Plateau vide')
            : t('Hauteurs de gauche à droite : {0}', hauteurs.join(', '))
    );
    if (trous > 0) phrases.push(t('Trous : {0}', trous));
    const suivante = partie.filePieces?.[0];
    if (suivante) phrases.push(t('Suivante : {0}', nommerPiece(suivante)));
    if (partie.pieceEnReserve) {
        phrases.push(t('En réserve : {0}', nommerPiece(partie.pieceEnReserve)));
    }
    return phrases.join('. ');
}
