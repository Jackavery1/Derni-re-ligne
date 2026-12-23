import { describe, it, expect, vi } from 'vitest';
import { dessinerPortraitDistorsion } from '../js/rendu/portrait-distorsion-rendu.js';

/** Contexte 2D factice : toute méthode est espionnée, les dégradés acceptent addColorStop. */
function creerCtxMock() {
    const methodes = new Map();
    return new Proxy(
        {},
        {
            get(cible, nom) {
                if (nom in cible) return cible[nom];
                if (!methodes.has(nom)) {
                    methodes.set(
                        nom,
                        vi.fn(() => ({ addColorStop() {} }))
                    );
                }
                return methodes.get(nom);
            },
        }
    );
}

describe('portrait-distorsion', () => {
    it('dessine sans erreur en cutscene (fond transparent + halo)', () => {
        const ctx = creerCtxMock();
        dessinerPortraitDistorsion(ctx, 180, 260, 1.2, { fondTransparent: true });
        expect(ctx.fill).toHaveBeenCalled();
        expect(ctx.stroke).toHaveBeenCalled();
    });

    it('dessine chaque humeur preset sans erreur', () => {
        const presets = [
            { vortexVitesse: 1.3, yeuxRouge: true },
            { vortexVitesse: 0.45, paupiere: true, yeuxRouge: true },
            { vortexVitesse: 0.15, unOeil: true, yeuxRouge: true },
            { vortexVitesse: 0.25, yeuxViolet: true, fragmentsStables: true },
        ];
        for (const params of presets) {
            const ctx = creerCtxMock();
            dessinerPortraitDistorsion(ctx, 180, 260, 0, {
                fondTransparent: true,
                ...params,
            });
            expect(ctx.fill).toHaveBeenCalled();
        }
    });
});
