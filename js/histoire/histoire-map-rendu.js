import {
    dimensionnerCanvasNet,
    hauteurCss,
    largeurCss,
    surveillerCadence,
} from '../logique/canvas-net.js';
import { appliquerTransformCamera } from './histoire-map-camera.js';
import { dessinerEtoilesFond, invaliderDonneesEtoilesHistoire } from './histoire-map-fond.js';
import { dessinerTousLesNoeuds } from './histoire-map-noeuds.js';
import { dessinerCheminsCarte } from './histoire-map-rendu-chemins.js';
import {
    dessinerBrouillardFutur,
    dessinerEtiquettesChapitres,
    dessinerIndicateurScroll,
    dessinerVignetteCarte,
    synchroniserPanneauMondeSelectionne,
} from './histoire-map-rendu-overlays.js';

export { invaliderDonneesEtoilesHistoire };

/** Le ciel bouge lentement : vingt images par seconde suffisent, les téléphones lents respirent. */
const DUREE_CIEL_MS = 50;

/** @type {{ canvas: HTMLCanvasElement | null, dessineA: number }} */
const ciel = { canvas: null, dessineA: -Infinity };

/** Ciel, étoiles et vignette, peints sur un calque recopié d'un bloc à chaque image. */
function obtenirCiel(etatCarte, timestamp, w, h) {
    const { canvasCarte } = etatCarte;
    ciel.canvas ??= document.createElement('canvas');
    const { canvas } = ciel;
    const memeTaille = canvas.width === canvasCarte.width && canvas.height === canvasCarte.height;
    const age = timestamp - ciel.dessineA;
    if (memeTaille && age >= 0 && age < DUREE_CIEL_MS) return canvas;

    if (!memeTaille) dimensionnerCanvasNet(canvas, w, h);
    ciel.dessineA = timestamp;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return canvas;
    ctx.fillStyle = '#020210';
    ctx.fillRect(0, 0, w, h);
    dessinerEtoilesFond(
        { canvasCarte: canvas, ctxCarte: ctx, camera: etatCarte.camera },
        timestamp
    );
    dessinerVignetteCarte(ctx, w, h);
    return canvas;
}

export function dessinerCarteHistoire(etatCarte, timestamp) {
    const { canvasCarte: cvs, ctxCarte: ctx } = etatCarte;
    if (!cvs || !ctx) return;
    surveillerCadence(cvs, timestamp);
    const w = largeurCss(cvs);
    const h = hauteurCss(cvs);

    ctx.drawImage(obtenirCiel(etatCarte, timestamp, w, h), 0, 0, w, h);

    ctx.save();
    appliquerTransformCamera(etatCarte.camera, ctx, w, h);

    dessinerCheminsCarte(etatCarte, timestamp);
    dessinerTousLesNoeuds(etatCarte, timestamp);

    ctx.restore();

    dessinerBrouillardFutur(etatCarte, ctx, w, h);
    dessinerEtiquettesChapitres(etatCarte, w, h);
    dessinerIndicateurScroll(etatCarte, ctx, w, h);
    synchroniserPanneauMondeSelectionne(etatCarte);
}
