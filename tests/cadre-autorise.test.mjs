import { describe, it, expect } from 'vitest';
import { cadreAutorise } from '../js/io/cadre-autorise.js';

describe('affichage dans un cadre', () => {
    it('accepte les domaines où itch.io sert les jeux', () => {
        expect(cadreAutorise('html-classic.itch.zone')).toBe(true);
        expect(cadreAutorise('itch.io')).toBe(true);
    });

    it('refuse tout autre site, même au nom voisin', () => {
        for (const hote of ['jackavery1.github.io', 'fauxitch.io', 'itch.io.exemple.com', '']) {
            expect(cadreAutorise(hote), hote).toBe(false);
        }
    });
});
