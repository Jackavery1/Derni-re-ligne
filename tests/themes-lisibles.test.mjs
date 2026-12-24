import { describe, expect, it } from 'vitest';
import { rendreLisible } from '../js/logique/couleurs-lisibles.js';

describe('couleurs de texte des mondes', () => {
    it('garde une couleur déjà lisible', () => {
        expect(rendreLisible('#00f5ff')).toBe('#00f5ff');
    });

    it('éclaircit une couleur trop sombre en gardant sa teinte', () => {
        const [r, v, b] = [1, 3, 5].map((i) =>
            parseInt(rendreLisible('#7700ff').slice(i, i + 2), 16)
        );
        expect(b).toBe(255);
        expect(r).toBeGreaterThan(0x77);
        expect(r).toBeGreaterThan(v);
    });

    it('rend le noir du Paradoxe lisible', () => {
        expect(parseInt(rendreLisible('#000000').slice(1, 3), 16)).toBeGreaterThan(110);
    });
});
