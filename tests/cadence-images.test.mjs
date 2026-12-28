import { describe, it, expect } from 'vitest';
import {
    creerLimiteurImages,
    INTERVALLE_DECOR_MS,
    INTERVALLE_JEU_MS,
} from '../js/logique/cadence-images.js';

/** Nombre d'images dessinées en une seconde sur un écran donné. */
function imagesParSeconde(hertz, intervalleMs) {
    const attendue = creerLimiteurImages(intervalleMs);
    let dessinees = 0;
    for (let i = 0; i < hertz; i++) if (attendue(1000 + (i * 1000) / hertz)) dessinees++;
    return dessinees;
}

describe('cadence des images', () => {
    it('un écran rapide ne fait pas travailler le téléphone deux fois plus', () => {
        expect(imagesParSeconde(60, INTERVALLE_JEU_MS)).toBe(60);
        expect(imagesParSeconde(90, INTERVALLE_JEU_MS)).toBe(90);
        expect(imagesParSeconde(120, INTERVALLE_JEU_MS)).toBe(60);
        expect(imagesParSeconde(144, INTERVALLE_JEU_MS)).toBe(72);
    });

    it('le décor se contente de 30 images par seconde', () => {
        expect(imagesParSeconde(60, INTERVALLE_DECOR_MS)).toBe(30);
        expect(imagesParSeconde(120, INTERVALLE_DECOR_MS)).toBe(30);
    });

    it('repart si l’horloge recule', () => {
        const attendue = creerLimiteurImages(INTERVALLE_JEU_MS);
        expect(attendue(5000)).toBe(true);
        expect(attendue(10)).toBe(true);
    });
});
