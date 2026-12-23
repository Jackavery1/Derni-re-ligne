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

/** Plateau, réserve et pièces suivantes sont dessinés en 320 × 640 puis agrandis par le CSS. */
const DENSITE_JEU = 2;

/** Une pièce qui tombe pardonne moins qu'une carte : le plateau vise 50 images par seconde. */
const IMAGE_LENTE_JEU_MS = 20;

let densiteMax = DENSITE_MAX;
let densiteJeu = DENSITE_JEU;

/**
 * Compte les images et répond vrai quand l'appareil ne suit plus.
 * @param {number} seuilMs durée moyenne d'une image au-delà de laquelle une série est lente
 * @returns {(timestamp: number) => boolean}
 */
function creerSuiviCadence(seuilMs) {
    let dernierTemps = 0;
    let duree = 0;
    let images = 0;
    let seriesLentes = 0;
    return (timestamp) => {
        const ecart = timestamp - dernierTemps;
        if (ecart === 0) return false;
        dernierTemps = timestamp;
        if (ecart < 0 || ecart > PAUSE_MS) {
            duree = 0;
            images = 0;
            seriesLentes = 0;
            return false;
        }
        duree += ecart;
        images += 1;
        if (images < IMAGES_OBSERVEES) return false;
        seriesLentes = duree / images > seuilMs ? seriesLentes + 1 : 0;
        duree = 0;
        images = 0;
        return seriesLentes >= SERIES_LENTES_MAX;
    };
}

const appareilLent = creerSuiviCadence(IMAGE_LENTE_MS);
const jeuLent = creerSuiviCadence(IMAGE_LENTE_JEU_MS);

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
    if (densiteEcran() > 1) {
        if (appareilLent(timestamp)) densiteMax = 1;
        return;
    }
    if ((densites.get(canvas) ?? 1) > 1) {
        dimensionnerCanvasNet(canvas, largeurCss(canvas), hauteurCss(canvas));
    }
}

/**
 * Même garde-fou pour le plateau de jeu, à appeler avant de le redessiner.
 * @param {HTMLCanvasElement} canvas @param {number} timestamp
 */
export function surveillerCadenceJeu(canvas, timestamp) {
    if ((densites.get(canvas) ?? 1) === 1 || !jeuLent(timestamp)) return;
    const [largeur, hauteur] = [largeurCss(canvas), hauteurCss(canvas)];
    delete (/** @type {any} */ (canvas.getContext('2d')).shadowBlur);
    canvas.width = largeur;
    canvas.height = hauteur;
    densites.set(canvas, 1);
    densiteJeu = 1;
}

/** Les ombres ignorent l'échelle du canvas : sans correction, les lueurs rapetissent. */
function ajusterOmbres(ctx, densite) {
    const natif = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), 'shadowBlur');
    if (densite === 1 || !natif?.set || !natif.get) return;
    const { get: lire, set: ecrire } = natif;
    Object.defineProperty(ctx, 'shadowBlur', {
        configurable: true,
        get: () => lire.call(ctx) / densite,
        set: (flou) => {
            ecrire.call(ctx, flou * densite);
        },
    });
}

/**
 * Double la surface d'un canvas du jeu, affiché bien plus grand que sa taille d'origine.
 * Le code de dessin garde ses mesures : lire la taille avec `largeurCss` et `hauteurCss`.
 * @param {HTMLCanvasElement} canvas
 */
export function affinerCanvasJeu(canvas) {
    if (densites.has(canvas)) return;
    const ctx = canvas.getContext?.('2d');
    if (!ctx?.setTransform) return;
    const { width, height } = canvas;
    canvas.width = width * densiteJeu;
    canvas.height = height * densiteJeu;
    densites.set(canvas, densiteJeu);
    // La taille affichée reste celle du HTML : le CSS la lit dans cette variable.
    canvas.style?.setProperty?.('--largeur-canvas', `${width}px`);
    ctx.setTransform(densiteJeu, 0, 0, densiteJeu, 0, 0);
    ajusterOmbres(ctx, densiteJeu);
}

/**
 * Surface de cache à la densité du jeu ; la recopier avec sa largeur et sa hauteur.
 * @param {number} w @param {number} h
 */
export function creerSurfaceJeu(w, h) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    affinerCanvasJeu(surface);
    return surface;
}
