/** Vignette de l'écran titre : ROBO devant une ligne à laquelle il manque une cellule. */
import { dessinerRobo } from './rendu-robo.js';
import { obtenirCanvas } from '../logique/dom-utils.js';

const LARGEUR = 340;
const HAUTEUR = 124;
const ECHELLE = 2;
const CELLULE = 22;
const X_LIGNE = 108;
const Y_SOL = 116;
const INDEX_TROU = 6;
const ROBO_L = 88;
const ROBO_H = 110;

/** @type {CanvasRenderingContext2D | null} */
let ctx = null;

function obtenirCtxVignette() {
    if (ctx) return ctx;
    const canvas = obtenirCanvas('canvas-titre-robo');
    if (!canvas) return null;
    canvas.width = LARGEUR * ECHELLE;
    canvas.height = HAUTEUR * ECHELLE;
    ctx = canvas.getContext('2d');
    return ctx;
}

/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {string} couleur
 */
function dessinerCelluleTitre(c, x, y, couleur) {
    c.fillStyle = couleur;
    c.fillRect(x + 1, y + 1, CELLULE - 2, CELLULE - 2);
    c.fillStyle = 'rgba(255, 255, 255, 0.38)';
    c.fillRect(x + 1, y + 1, CELLULE - 2, 3);
    c.fillStyle = 'rgba(7, 10, 28, 0.32)';
    c.fillRect(x + 1, y + CELLULE - 5, CELLULE - 2, 4);
}

/** @param {number} secondes temps écoulé (0 si les effets sont réduits) */
export function dessinerVignetteTitre(secondes) {
    const c = obtenirCtxVignette();
    if (!c) return;
    c.setTransform(ECHELLE, 0, 0, ECHELLE, 0, 0);
    c.clearRect(0, 0, LARGEUR, HAUTEUR);

    const yLigne = Y_SOL - CELLULE;
    for (let i = 0; i < 10; i++) {
        if (i === INDEX_TROU) continue;
        dessinerCelluleTitre(c, X_LIGNE + i * CELLULE, yLigne, i % 2 ? '#0fb6d6' : '#13c9e6');
    }

    const xTrou = X_LIGNE + INDEX_TROU * CELLULE;
    c.save();
    c.setLineDash([4, 3]);
    c.strokeStyle = 'rgba(255, 45, 120, 0.75)';
    c.lineWidth = 1.5;
    c.strokeRect(xTrou + 2.5, yLigne + 2.5, CELLULE - 5, CELLULE - 5);
    c.restore();

    const flottement = Math.sin(secondes * 1.6) * 5;
    dessinerCelluleTitre(c, xTrou, yLigne - 48 + flottement, '#ff2d78');

    c.save();
    c.translate(8, Y_SOL - ROBO_H + 4);
    dessinerRobo(c, ROBO_L, ROBO_H, 'content', secondes, {
        fondTransparent: true,
        skipClear: true,
    });
    c.restore();
}
