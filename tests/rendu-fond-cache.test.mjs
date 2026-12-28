import { afterEach, describe, expect, it, vi } from 'vitest';
import { dessinerFondBiome } from '../js/rendu/rendu-ambiance.js';
import { definirBiomeActif } from '../js/etat/store-etat-partie.js';
import { definirRefsCanvas } from '../js/etat/store-refs-canvas.js';

function creerCtx() {
    const degrade = { addColorStop: () => {} };
    return new Proxy(
        { createLinearGradient: vi.fn(() => degrade), createRadialGradient: vi.fn(() => degrade) },
        {
            get: (cible, cle) => (cible[cle] ??= vi.fn()),
        }
    );
}

describe('fond du plateau', () => {
    afterEach(() => vi.restoreAllMocks());

    it('ne redessine le décor animé que douze fois par seconde environ', () => {
        const ctx = creerCtx();
        const ctxFond = creerCtx();
        vi.spyOn(document, 'createElement').mockImplementation(
            () => /** @type {any} */ ({ width: 0, height: 0, getContext: () => ctxFond })
        );
        definirRefsCanvas({
            canvasPlateau: { width: 320, height: 640, tagName: 'CANVAS' },
            ctx,
            canvasPreview: null,
            ctxPreview: null,
            canvasReserve: null,
            ctxReserve: null,
        });
        definirBiomeActif('glace');
        let maintenant = 1000;
        vi.spyOn(performance, 'now').mockImplementation(() => maintenant);
        for (let i = 0; i < 60; i++) {
            dessinerFondBiome();
            maintenant += 1000 / 60;
        }
        expect(ctx.drawImage).toHaveBeenCalledTimes(60);
        const dessins = ctxFond.setTransform.mock.calls.length;
        expect(dessins).toBeGreaterThanOrEqual(10);
        expect(dessins).toBeLessThanOrEqual(13);

        definirBiomeActif('classique');
        dessinerFondBiome();
        expect(ctxFond.setTransform.mock.calls.length).toBe(dessins + 1);
    });
});
