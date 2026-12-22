import { describe, it, expect } from 'vitest';
import { definirTexteUi } from '../js/logique/texte-jeu.js';

describe('texte-jeu', () => {
    it('affiche le texte avec ses accents', () => {
        const el = { textContent: '' };
        definirTexteUi(/** @type {any} */ (el), 'Éveil complété');
        expect(el.textContent).toBe('Éveil complété');
    });

    it('ignore un élément absent', () => {
        expect(() => definirTexteUi(null, 'x')).not.toThrow();
    });
});
