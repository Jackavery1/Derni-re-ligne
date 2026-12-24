/** VERA — la créatrice : casque bleu, cheveux auburn, halo magenta. Rendu entièrement procédural. */
export { PALETTE_VERA } from './portrait-vera-donnees.js';

import {
    Y_YEUX_VERA,
    dessinerCasqueVera,
    dessinerCheveuxArriereVera,
    dessinerCorpsVera,
    dessinerExpressionVera,
    dessinerTeteVera,
    expressionVeraDepuisParams,
} from './portrait-vera-buste.js';
import {
    dessinerHaloVera,
    dessinerParticulesVera,
    appliquerBandesGlitchProcedural,
} from './portrait-vera-effets.js';
import { cadrerPortrait, clignement } from './portrait-visage-utils.js';

/** Le halo est centré un peu au-dessus des yeux, toujours derrière la tête. */
const Y_HALO = 88;

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 */
export function dessinerPortraitVeraCanon(ctx, w, h, t, params) {
    const p = params ?? {};
    const effetsReduits = p.effetsReduits === true;
    const tAnim = effetsReduits ? 0.6 : t;
    const glitch = p.glitchBandes === true && !effetsReduits;
    const expression = expressionVeraDepuisParams(p);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (glitch) ctx.filter = 'saturate(0.35) brightness(0.88)';
    cadrerPortrait(ctx, w, h, Y_YEUX_VERA);
    dessinerHaloVera(ctx, 90, Y_HALO, 1.9, tAnim, p);
    dessinerParticulesVera(ctx, 90, Y_HALO, 2.05, tAnim, p);
    dessinerCheveuxArriereVera(ctx, tAnim);
    dessinerCorpsVera(ctx);

    // La tête penche et respire, les épaules restent posées.
    ctx.save();
    ctx.translate(90, 160 + Math.sin(tAnim * 1.6) * 1.2);
    ctx.rotate(/** @type {number} */ (p.inclinaison ?? 0));
    ctx.translate(-90, -160);
    dessinerTeteVera(ctx);
    dessinerExpressionVera(
        ctx,
        expression,
        effetsReduits ? 1 : clignement(tAnim, 1.9),
        (effetsReduits ? 0 : Math.sin(tAnim * 0.7) * 1.4) +
            2 * /** @type {number} */ (p.regardX ?? 0),
        /** @type {number} */ (p.parole ?? 0)
    );
    dessinerCasqueVera(ctx);
    ctx.restore();

    ctx.restore();

    if (glitch) {
        appliquerBandesGlitchProcedural(
            ctx,
            w,
            h,
            tAnim,
            /** @type {number[]} */ (p.decalagesGlitch ?? [0, 0, 0])
        );
    }
}

export function viderCachePortraitVera() {
    /* rendu entièrement procédural : aucun cache */
}
