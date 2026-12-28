import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    _invaliderCacheGradientsPlateau,
    dessinerVoilePlateau,
} from '../js/rendu/rendu-plateau-cache.js';

describe('rendu-plateau cache gradients', () => {
    afterEach(() => vi.restoreAllMocks());

    it('_invaliderCacheGradientsPlateau reinitialise sans erreur', () => {
        _invaliderCacheGradientsPlateau();
        expect(() => _invaliderCacheGradientsPlateau()).not.toThrow();
    });

    it('réutilise la même image tant que la pièce et sa couleur ne changent pas', () => {
        _invaliderCacheGradientsPlateau();
        const degrade = { addColorStop: () => {} };
        const creer = vi.spyOn(document, 'createElement').mockImplementation(
            () =>
                /** @type {any} */ ({
                    getContext: () => ({
                        createRadialGradient: () => degrade,
                        fillRect: () => {},
                    }),
                })
        );
        const ctx = { drawImage: vi.fn() };
        for (let i = 0; i < 60; i++)
            dessinerVoilePlateau(ctx, 320, 640, [200 + i / 60, 40, 40], 96);
        expect(ctx.drawImage).toHaveBeenCalledTimes(60);
        expect(creer).toHaveBeenCalledTimes(1);
        dessinerVoilePlateau(ctx, 320, 640, [20, 40, 220], 96);
        expect(creer).toHaveBeenCalledTimes(2);
    });
});
