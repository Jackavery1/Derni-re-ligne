import { describe, it, expect, vi, afterEach } from 'vitest';
import { emettre } from '../js/etat/bus-jeu.js';

vi.mock('../js/rendu/carte-partage.js', () => ({
    creerImagePartage: async () => new Blob(['x'], { type: 'image/png' }),
}));
vi.mock('../js/io/charger-histoire-textes.js', () => ({
    chargerHistoireTextes: async () => ({
        PHRASES_PARTAGE: { record: ['r'], victoire: ['v'], defaite: ['d'] },
    }),
}));

const { initialiserPartagePartie, partagerPartie } = await import('../js/ui/partage-partie.js');

async function partagerAvec(nomErreur) {
    const lien = { click: vi.fn() };
    const bouton = { textContent: '' };
    vi.stubGlobal('document', { getElementById: () => bouton, createElement: () => lien });
    vi.stubGlobal('navigator', {
        canShare: () => true,
        share: async () => {
            throw Object.assign(new Error('refus'), { name: nomErreur });
        },
    });
    initialiserPartagePartie();
    emettre('partie:finie', { scoreFinal: 10 });
    await partagerPartie();
    return { lien, bouton };
}

describe('partage de fin de partie', () => {
    afterEach(() => vi.unstubAllGlobals());

    it("télécharge l'image si le navigateur refuse le partage", async () => {
        const { lien, bouton } = await partagerAvec('NotAllowedError');
        expect(lien.click).toHaveBeenCalledOnce();
        expect(bouton.textContent).toBe('IMAGE ENREGISTRÉE');
    });

    it('ne télécharge rien si le joueur ferme la feuille de partage', async () => {
        const { lien } = await partagerAvec('AbortError');
        expect(lien.click).not.toHaveBeenCalled();
    });
});
