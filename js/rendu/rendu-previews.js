import { affinerCanvasJeu, hauteurCss, largeurCss } from '../logique/canvas-net.js';
import { etat, obtenirCtxPreview, obtenirCanvasPreview } from '../etat/store-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { modeDifficulte } from '../logique/mode-difficulte.js';
import { obtenirForme, obtenirCouleurPiece } from '../logique/piece-jeu.js';
import { dessinerCellule } from './rendu-cellule.js';
import { dessinerMotifsPreview } from './rendu-accessibilite.js';

function calculerTailleCell(forme, canvasEl, hauteurSlotPx) {
    const largeur = forme[0].length;
    const hauteur = forme.length;
    const maxCellW = Math.floor(largeurCss(canvasEl) / largeur);
    const maxCellH = Math.floor(hauteurSlotPx / hauteur);
    return Math.max(1, Math.min(maxCellW, maxCellH, 23));
}

/** Premier et dernier indice occupés d'une forme, pour ignorer ses lignes et colonnes vides. */
function bornesOccupees(cellules) {
    const occupees = cellules.map((rang) => rang.some(Boolean));
    return { debut: occupees.indexOf(true), fin: occupees.lastIndexOf(true) + 1 };
}

function dessinerPieceDansPreview(ctx2d, canvasEl, piece, slotY, slotHauteurPx) {
    const forme = obtenirForme(piece);
    const couleur = obtenirCouleurPiece(piece);
    const tailleCell = calculerTailleCell(forme, canvasEl, slotHauteurPx);
    const lignes = bornesOccupees(forme);
    const colonnes = bornesOccupees(forme[0].map((_, c) => forme.map((rang) => rang[c])));
    const centreX = ((colonnes.debut + colonnes.fin) * tailleCell) / 2;
    const centreY = ((lignes.debut + lignes.fin) * tailleCell) / 2;

    ctx2d.save();
    ctx2d.beginPath();
    ctx2d.rect(0, slotY, largeurCss(canvasEl), slotHauteurPx);
    ctx2d.clip();
    ctx2d.translate(
        Math.round(largeurCss(canvasEl) / 2 - centreX),
        Math.round(slotY + slotHauteurPx / 2 - centreY)
    );

    for (let l = 0; l < forme.length; l++) {
        for (let c = 0; c < forme[l].length; c++) {
            if (!forme[l][c]) continue;
            dessinerCellule(ctx2d, c, l, couleur, tailleCell);
        }
    }
    dessinerMotifsPreview(ctx2d, piece, 0, 0, tailleCell);
    ctx2d.restore();
}

export function dessinerPreview(ctx2d, canvasEl, piece) {
    affinerCanvasJeu(canvasEl);
    ctx2d.clearRect(0, 0, largeurCss(canvasEl), hauteurCss(canvasEl));
    if (!piece) return;
    dessinerPieceDansPreview(ctx2d, canvasEl, piece, 0, hauteurCss(canvasEl));
}

export function dessinerFileNext() {
    const canvas = obtenirCanvasPreview();
    const ctx = obtenirCtxPreview();
    ctx.clearRect(0, 0, largeurCss(canvas), hauteurCss(canvas));

    if (!etat.filePieces || etat.filePieces.length === 0) return;

    const hauteurSlot = hauteurCss(canvas) / 3;
    const nbVisibles = modeHistoireEnCours() ? modeDifficulte().apercus : 3;

    etat.filePieces.slice(0, nbVisibles).forEach((piece, index) => {
        if (!piece) return;
        dessinerPieceDansPreview(ctx, canvas, piece, index * hauteurSlot, hauteurSlot);
    });
}
