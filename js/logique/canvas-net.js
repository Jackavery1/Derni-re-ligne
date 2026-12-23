/** Canvas nets sur écran haute densité : on dessine en pixels CSS, la surface a plus de points. */

/** Au-delà de 2, l'œil ne voit plus la différence mais le dessin coûte deux fois plus cher. */
const DENSITE_MAX = 2;

/** Sous 36 images par seconde deux fois de suite sur 40 images, la fluidité passe avant la netteté. */
const IMAGE_LENTE_MS = 28;
const IMAGES_OBSERVEES = 40;
/** Une seule série lente peut venir d'un chargement passager. */
const SERIES_LENTES_MAX = 2;
/** Au-delà, c'est une pause (onglet caché, chargement), pas un appareil lent. */
const PAUSE_MS = 250;

let densiteMax = DENSITE_MAX;
let dernierTemps = 0;
let duree = 0;
let images = 0;
let seriesLentes = 0;

/** @type {WeakMap<object, number>} */
const densites = new WeakMap();

export function densiteEcran() {
    return Math.min(densiteMax, Math.max(1, globalThis.devicePixelRatio || 1));
}

/** @param {HTMLCanvasElement} canvas @param {number} largeur @param {number} hauteur en pixels CSS */
export function dimensionnerCanvasNet(canvas, largeur, hauteur) {
    const densite = densiteEcran();
    canvas.width = Math.round(largeur * densite);
    canvas.height = Math.round(hauteur * densite);
    densites.set(canvas, densite);
    canvas.getContext('2d')?.setTransform?.(densite, 0, 0, densite, 0, 0);
}

/** @param {{ width: number }} canvas @returns {number} largeur en pixels CSS */
export function largeurCss(canvas) {
    return canvas.width / (densites.get(canvas) ?? 1);
}

/** @param {{ height: number }} canvas @returns {number} hauteur en pixels CSS */
export function hauteurCss(canvas) {
    return canvas.height / (densites.get(canvas) ?? 1);
}

/**
 * À appeler à chaque image : repasse le canvas en densité simple si l'appareil ne suit pas.
 * @param {HTMLCanvasElement} canvas @param {number} timestamp
 */
export function surveillerCadence(canvas, timestamp) {
    const ecart = timestamp - dernierTemps;
    if (ecart === 0) return;
    dernierTemps = timestamp;
    if (densiteEcran() === 1) {
        if ((densites.get(canvas) ?? 1) > 1) {
            dimensionnerCanvasNet(canvas, largeurCss(canvas), hauteurCss(canvas));
        }
        return;
    }
    if (ecart < 0 || ecart > PAUSE_MS) {
        duree = 0;
        images = 0;
        seriesLentes = 0;
        return;
    }
    duree += ecart;
    images += 1;
    if (images < IMAGES_OBSERVEES) return;
    seriesLentes = duree / images > IMAGE_LENTE_MS ? seriesLentes + 1 : 0;
    if (seriesLentes >= SERIES_LENTES_MAX) densiteMax = 1;
    duree = 0;
    images = 0;
}
