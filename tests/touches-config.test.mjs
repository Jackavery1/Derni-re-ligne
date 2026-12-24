import { beforeEach, describe, expect, it } from 'vitest';
import {
    attribuerTouche,
    obtenirTouches,
    reinitialiserTouches,
} from '../js/logique/touches-config.js';

describe('touches', () => {
    beforeEach(() => reinitialiserTouches());

    it('donne une touche libre sans toucher aux autres', () => {
        attribuerTouche('hold', 'KeyV');
        expect(obtenirTouches().hold).toBe('KeyV');
        expect(obtenirTouches().chute).toBe('Space');
    });

    it('échange les touches quand elle servait déjà', () => {
        attribuerTouche('hold', 'Space');
        expect(obtenirTouches().hold).toBe('Space');
        expect(obtenirTouches().chute).toBe('KeyC');
    });
});
