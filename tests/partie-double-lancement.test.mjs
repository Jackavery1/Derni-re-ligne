import { describe, expect, it, vi } from 'vitest';

vi.mock('../js/io/prefetch-ressources-partie.js', () => ({
    // Un échec de préparation suffit : il rend la main sans lancer la partie.
    assurerRessourcesPartie: vi.fn(() => Promise.reject(new Error('réseau'))),
}));
vi.mock('../js/io/logger.js', () => ({
    logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

import { assurerRessourcesPartie } from '../js/io/prefetch-ressources-partie.js';
import { demarrerJeu } from '../js/logique/partie.js';

describe('lancer une partie', () => {
    it('ignore un second appui pendant la préparation, puis accepte un nouvel essai', async () => {
        demarrerJeu();
        demarrerJeu();
        expect(assurerRessourcesPartie).toHaveBeenCalledOnce();

        await new Promise((resolve) => setTimeout(resolve, 0));
        demarrerJeu();
        expect(assurerRessourcesPartie).toHaveBeenCalledTimes(2);
    });
});
