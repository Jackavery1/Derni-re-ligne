import { logger } from '../io/logger.js';
import {
    abonnerBoucleMenuUnifiee,
    desabonnerBoucleMenuUnifiee,
} from '../logique/planificateur-raf.js';
import {
    effetsReduitsActifs,
    genererDonnees,
    genererCacheStatique,
    dessinerEtoilesAnimees,
} from './fond-ecrans-meta-dessin.js';

/** @typedef {{ x: number, y: number, rx: number, ry: number, c1: string, c2: string }} NebuleuseMeta */
/** @typedef {{ x: number, y: number, taille: number, couleur: string }} EtoileLointaine */
/** @typedef {{ x: number, y: number, type: 'plus' | 'croix', taille: number, couleur: string, vitesse: number, dephasage: number, derivePxMin: number, eclat: number }} EtoileAnimee */

let etatActif = null;
let resizeEcouteurActif = false;
let compteurRaf = 0;
/** @type {((timestamp: number) => void) | null} */
let callbackRafMeta = null;

function arretRafMeta() {
    if (callbackRafMeta) {
        desabonnerBoucleMenuUnifiee(callbackRafMeta);
        callbackRafMeta = null;
    }
}

function dimensionnerCanvas(canvas) {
    const parent = canvas.parentElement;
    const w = parent?.clientWidth || window.innerWidth;
    const h = parent?.clientHeight || window.innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    return { w, h };
}

function dessinerFrame(timestamp) {
    if (!etatActif) return;

    const { canvas, ctx, cacheStatique, donnees, statique } = etatActif;
    if (!ctx || !canvas) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = timestamp / 1000;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (cacheStatique) {
        ctx.drawImage(cacheStatique, 0, 0, w, h);
    }

    dessinerEtoilesAnimees(ctx, donnees, t, statique);
}

function attacherEcouteurResize() {
    if (resizeEcouteurActif || typeof window === 'undefined') return;
    resizeEcouteurActif = true;
    window.addEventListener('resize', () => {
        if (etatActif) invaliderCacheFondMeta();
    });
}

function reconstruireEtat() {
    if (!etatActif?.canvas) return;

    const { canvas, options } = etatActif;
    const { w, h } = dimensionnerCanvas(canvas);
    const donnees = genererDonnees(w, h, options.teinte);
    const cacheStatique = genererCacheStatique(w, h, donnees);
    const statique = effetsReduitsActifs();

    arretRafMeta();

    etatActif = {
        ...etatActif,
        w,
        h,
        donnees,
        cacheStatique,
        statique,
    };

    const ctx = canvas.getContext('2d');
    etatActif.ctx = ctx;

    if (statique) {
        dessinerFrame(performance.now());
    } else {
        callbackRafMeta = dessinerFrame;
        abonnerBoucleMenuUnifiee(callbackRafMeta);
    }
}

/**
 * @param {string} canvasId
 * @param {{ teinte?: string }} [options]
 */
export function demarrerFondMeta(canvasId, options = {}) {
    arreterFondMeta();

    if (typeof document === 'undefined') return;

    const canvas = document.getElementById(canvasId);
    if (!(canvas instanceof HTMLCanvasElement)) {
        logger.debug('[fond-meta] canvas introuvable', { canvasId });
        return;
    }

    attacherEcouteurResize();

    etatActif = {
        canvasId,
        canvas,
        ctx: null,
        options,
        w: 0,
        h: 0,
        donnees: null,
        cacheStatique: null,
        statique: false,
    };

    reconstruireEtat();
    if (!etatActif?.statique) {
        compteurRaf += 1;
        logger.debug('[fond-meta] boucle démarrée', { compteur: compteurRaf, canvasId });
    }
    logger.debug('[fond-meta] fond démarré', { canvasId, teinte: options.teinte });
}

export function arreterFondMeta() {
    if (!etatActif) return;

    arretRafMeta();

    logger.debug('[fond-meta] fond arrêté', { canvasId: etatActif.canvasId });
    etatActif = null;
}

function invaliderCacheFondMeta() {
    if (!etatActif) return;
    logger.debug('[fond-meta] cache invalidé', { canvasId: etatActif.canvasId });
    reconstruireEtat();
}
