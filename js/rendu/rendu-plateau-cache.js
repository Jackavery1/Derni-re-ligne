/** Surfaces offscreen mises en cache pour le rendu du plateau (vignette, ambiance, météo). */
import { CONFIG } from '../config/config-jeu.js';

/** Un dégradé se dessine en petit sans que cela se voie. */
const REDUCTION_VOILE = 4;
/** La couleur glisse d'une pièce à l'autre : par paliers, pour ne pas créer une image à chaque pas. */
const PAS_COULEUR = 12;
const VOILES_MAX = 80;
/** @type {Map<string, HTMLCanvasElement>} */
const cacheVoiles = new Map();
/** @type {HTMLCanvasElement | null} */
let cacheMasqueMeteo = null;
let cacheMasqueMeteoCle = '';

/** Un dégradé n'a pas de détail : la densité simple suffit et se recopie plus vite. */
function creerSurfaceDegrade(w, h) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    return surface;
}

/** Cercle : x, y, rayon intérieur, rayon extérieur. @param {CanvasRenderingContext2D} ctx */
function peindreHalo(ctx, w, h, [x, y, r0, r1], debut, fin) {
    const grad = ctx.createRadialGradient(x, y, r0, x, y, r1);
    grad.addColorStop(0, debut);
    grad.addColorStop(1, fin);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
}

/** Lueurs de la pièce et vignette réunies : une seule image à recopier au lieu de trois. */
function creerVoile(w, h, rgb, colonne) {
    const surface = creerSurfaceDegrade(w / REDUCTION_VOILE, h / REDUCTION_VOILE);
    const ctx = /** @type {CanvasRenderingContext2D} */ (surface.getContext('2d'));
    ctx.scale?.(1 / REDUCTION_VOILE, 1 / REDUCTION_VOILE);
    const vide = `rgba(${rgb},0)`;
    peindreHalo(ctx, w, h, [w / 2, h * 0.85, 0, w * 0.9], `rgba(${rgb},0.11)`, vide);
    if (colonne !== null) {
        peindreHalo(ctx, w, h, [colonne * CONFIG.taille, 0, 0, w * 0.7], `rgba(${rgb},0.07)`, vide);
    }
    peindreHalo(ctx, w, h, [w / 2, h / 2, h * 0.25, h * 0.78], 'rgba(0,0,0,0)', 'rgba(0,0,0,0.40)');
    return surface;
}

function obtenirVoile(w, h, rgb, colonne) {
    const cle = `${w}x${h}x${rgb}x${colonne}`;
    let voile = cacheVoiles.get(cle);
    if (!voile) {
        voile = creerVoile(w, h, rgb, colonne);
        if (cacheVoiles.size >= VOILES_MAX) cacheVoiles.delete(cacheVoiles.keys().next().value);
        cacheVoiles.set(cle, voile);
    }
    return voile;
}

export function obtenirCacheMasqueMeteo(w, h) {
    const yMasque = (CONFIG.lignes - 4) * CONFIG.taille;
    const cle = `${w}x${h}x${yMasque}`;
    if (cacheMasqueMeteo && cacheMasqueMeteoCle === cle) return cacheMasqueMeteo;
    const surface = creerSurfaceDegrade(w, h);
    const ctx = /** @type {CanvasRenderingContext2D} */ (surface.getContext('2d'));
    const grad = ctx.createLinearGradient(0, yMasque, 0, h);
    grad.addColorStop(0, 'rgba(180,230,255,0)');
    grad.addColorStop(0.4, 'rgba(180,230,255,0.55)');
    grad.addColorStop(1, 'rgba(180,230,255,0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, yMasque, w, h - yMasque);
    cacheMasqueMeteo = surface;
    cacheMasqueMeteoCle = cle;
    return cacheMasqueMeteo;
}

/** Visible en tests uniquement. */
export function _invaliderCacheGradientsPlateau() {
    cacheVoiles.clear();
    cacheMasqueMeteo = null;
    cacheMasqueMeteoCle = '';
}

/** @param {number | null} pieceX abscisse de la pièce qui tombe */
export function dessinerVoilePlateau(ctx, w, h, couleurAmbRgb, pieceX) {
    const rgb = couleurAmbRgb.map((v) => Math.min(255, Math.round(v / PAS_COULEUR) * PAS_COULEUR));
    const colonne =
        pieceX === null
            ? null
            : Math.min(CONFIG.colonnes - 1, Math.max(0, Math.round(pieceX / CONFIG.taille)));
    ctx.drawImage(obtenirVoile(w, h, rgb.join(','), colonne), 0, 0, w, h);
}
