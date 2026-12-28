/** Blocs verrouillés et overlays mécaniques sur le plateau. */
import { creerSurfaceJeu, hauteurCss, largeurCss } from '../logique/canvas-net.js';
import { CONFIG } from '../config/config-jeu.js';
import { etat, obtenirCtx, obtenirCanvasPlateau } from '../etat/store-jeu.js';
import { COULEUR_DOSSIER } from '../config/mission-config.js';
import { dessinerCellule } from './rendu-cellule.js';
import { celluleEstRouillee, celluleSeFissure } from '../histoire/mecaniques-histoire.js';

/** @type {HTMLCanvasElement | null} */
let cacheBlocs = null;
let cacheBlocsCle = '';

function calculerClePlateauVerrouille() {
    let cle = '';
    for (let l = 0; l < CONFIG.lignes; l++) {
        for (let c = 0; c < CONFIG.colonnes; c++) {
            const v = etat.plateau[l][c];
            if (!v) continue;
            cle += `${c},${l},${v},${celluleEstRouillee(c, l) ? 1 : 0}${celluleSeFissure(c, l) ? 1 : 0};`;
        }
    }
    return cle;
}

/** Fissures claires : ce bloc tombe bientôt en poussière. */
function dessinerFissures(ctx, c, l) {
    const t = CONFIG.taille;
    const x = c * t;
    const y = l * t;
    ctx.save();
    ctx.fillStyle = '#1a0d00';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x + 1, y + 1, t - 2, t - 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffd9a0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + t * 0.15, y + t * 0.1);
    ctx.lineTo(x + t * 0.5, y + t * 0.42);
    ctx.lineTo(x + t * 0.36, y + t * 0.62);
    ctx.lineTo(x + t * 0.7, y + t * 0.95);
    ctx.moveTo(x + t * 0.5, y + t * 0.42);
    ctx.lineTo(x + t * 0.9, y + t * 0.3);
    ctx.stroke();
    ctx.restore();
}

function dessinerOverlayRouille(ctx, c, l) {
    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = '#5c2a00';
    ctx.fillRect(
        c * CONFIG.taille + 2,
        l * CONFIG.taille + 2,
        CONFIG.taille - 4,
        CONFIG.taille - 4
    );
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#8b3a00';
    const graine = c * 31 + l * 17;
    for (let i = 0; i < 4; i++) {
        const rx = (((graine + i * 13) % 7) / 7) * (CONFIG.taille - 6) + 1;
        const ry = (((graine + i * 19) % 7) / 7) * (CONFIG.taille - 6) + 1;
        ctx.fillRect(c * CONFIG.taille + rx, l * CONFIG.taille + ry, 3, 3);
    }
    ctx.restore();
}

/** Petite fiche blanche : le bloc se reconnaît aussi sans la couleur. */
function dessinerFicheDossier(ctx, c, l) {
    const t = CONFIG.taille;
    const x = c * t + t * 0.27;
    const y = l * t + t * 0.2;
    ctx.save();
    ctx.fillStyle = '#fffdf2';
    ctx.fillRect(x, y, t * 0.46, t * 0.6);
    ctx.strokeStyle = '#4a3b08';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, t * 0.46, t * 0.6);
    ctx.fillStyle = '#4a3b08';
    for (let i = 1; i <= 3; i++) {
        ctx.fillRect(x + t * 0.09, y + t * 0.14 * i, t * (i === 3 ? 0.16 : 0.28), 1.5);
    }
    ctx.restore();
}

function reconstruireCacheBlocs(w, h) {
    const surface = creerSurfaceJeu(w, h);
    const ctxCache = /** @type {CanvasRenderingContext2D} */ (surface.getContext('2d'));
    for (let l = 0; l < CONFIG.lignes; l++) {
        for (let c = 0; c < CONFIG.colonnes; c++) {
            if (!etat.plateau[l][c]) continue;
            dessinerCellule(ctxCache, c, l, etat.plateau[l][c]);
            if (etat.plateau[l][c] === COULEUR_DOSSIER) dessinerFicheDossier(ctxCache, c, l);
            if (celluleEstRouillee(c, l)) {
                dessinerOverlayRouille(ctxCache, c, l);
                if (celluleSeFissure(c, l)) dessinerFissures(ctxCache, c, l);
            }
        }
    }
    cacheBlocs = surface;
    cacheBlocsCle = calculerClePlateauVerrouille();
}

export function dessinerBlocsVerrouilles() {
    const ctx = obtenirCtx();
    const canvas = obtenirCanvasPlateau();
    if (!ctx || !canvas) return;

    const w = largeurCss(canvas);
    const h = hauteurCss(canvas);
    const cle = calculerClePlateauVerrouille();
    if (!cacheBlocs || cacheBlocsCle !== cle || cacheBlocs.width !== canvas.width) {
        reconstruireCacheBlocs(w, h);
    }
    if (cacheBlocs) ctx.drawImage(cacheBlocs, 0, 0, w, h);
}
