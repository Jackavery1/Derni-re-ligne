/** Dessins coûteux (ombres, dégradés, textes lumineux) peints une fois puis recopiés à chaque image. */
import { densiteEcran } from '../logique/canvas-net.js';

const TAILLE_MAX = 240;

/** @type {Map<string, HTMLCanvasElement>} */
const sprites = new Map();

/** Une police encore en chargement donnerait un texte figé dans la mauvaise police. */
function policePrete() {
    return globalThis.document?.fonts?.status !== 'loading';
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} cle tout ce qui change le dessin doit y figurer
 * @param {{ x: number, y: number, demiLargeur: number, demiHauteur: number }} cadre centre et demi-tailles
 * @param {(ctx: CanvasRenderingContext2D, densite: number) => void} peindre dessine autour de (0, 0) ;
 *        multiplier `shadowBlur` par `densite`, car les ombres ignorent l'échelle du canvas
 */
export function dessinerSprite(ctx, cle, { x, y, demiLargeur, demiHauteur }, peindre) {
    // Échelle réelle du canvas (densité et zoom de la carte) : le sprite tombe juste, sans étirement.
    const echelle = ctx.getTransform?.().a || densiteEcran();
    const densite = Math.round(echelle * 100) / 100;
    const cleComplete = `${cle}|${demiLargeur}|${demiHauteur}|${densite}|${policePrete()}`;
    let sprite = sprites.get(cleComplete);
    if (!sprite) {
        sprite = document.createElement('canvas');
        sprite.width = Math.ceil(demiLargeur * 2 * densite);
        sprite.height = Math.ceil(demiHauteur * 2 * densite);
        const ctxSprite = sprite.getContext('2d');
        if (!ctxSprite) return;
        ctxSprite.scale(densite, densite);
        ctxSprite.translate(demiLargeur, demiHauteur);
        peindre(ctxSprite, densite);
        if (sprites.size >= TAILLE_MAX) sprites.clear();
        sprites.set(cleComplete, sprite);
    }
    // Sprite déjà à la bonne taille : une copie directe suffit, le lissage coûterait bien plus.
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, x - demiLargeur, y - demiHauteur, demiLargeur * 2, demiHauteur * 2);
    ctx.imageSmoothingEnabled = true;
}
