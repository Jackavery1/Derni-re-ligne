import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const suivi = {
    mondeId: 'monde_a',
    lignesEffacees: 4,
    lignesObjectif: 16,
    boss: false,
    zen: false,
};
let enCampagne = true;
let mode = 'moyen';

vi.mock('../js/etat/mode-histoire.js', () => ({ modeHistoireEnCours: () => enCampagne }));
vi.mock('../js/logique/gestionnaire-difficulte.js', () => ({
    obtenirSuiviDifficulte: () => suivi,
}));
vi.mock('../js/logique/mode-difficulte.js', () => ({ modeDifficulte: () => ({ id: mode }) }));

import { afficherConsolationDefaite, repliqueDefaite } from '../js/ui/consolation-defaite.js';

describe('consolation après une défaite', () => {
    /** @type {Record<string, { textContent: string, masque: boolean, classList: object }>} */
    let elements;

    beforeEach(() => {
        elements = {};
        for (const id of ['go-boss-replique', 'go-conseil']) {
            const el = { textContent: '', masque: true };
            el.classList = { toggle: (_c, v) => (el.masque = v) };
            elements[id] = el;
        }
        vi.spyOn(document, 'getElementById').mockImplementation((id) => elements[id] ?? null);
        enCampagne = true;
        mode = 'moyen';
        Object.assign(suivi, { mondeId: 'monde_a', boss: false, lignesEffacees: 4 });
        afficherConsolationDefaite(true);
    });

    afterEach(() => vi.restoreAllMocks());

    it('compte juste ce qui manquait', () => {
        expect(repliqueDefaite(15, 16, 0)).toContain('une ligne');
        expect(repliqueDefaite(13, 16, 0)).toContain('3 lignes');
        expect(repliqueDefaite(9, 16, 0)).toContain('moitié');
        expect(repliqueDefaite(2, 16, 0)).not.toBe(repliqueDefaite(2, 16, 1));
    });

    it('conseille un autre mode à la deuxième défaite sur le même monde, pas avant', () => {
        afficherConsolationDefaite(false);
        expect(elements['go-boss-replique'].masque).toBe(false);
        expect(elements['go-conseil'].masque).toBe(true);
        afficherConsolationDefaite(false);
        expect(elements['go-conseil'].masque).toBe(false);
        suivi.mondeId = 'monde_b';
        afficherConsolationDefaite(false);
        expect(elements['go-conseil'].masque).toBe(true);
    });

    it('ne conseille rien en facile et laisse parler les gardiens', () => {
        mode = 'facile';
        suivi.boss = true;
        afficherConsolationDefaite(false);
        afficherConsolationDefaite(false);
        expect(elements['go-conseil'].masque).toBe(true);
        expect(elements['go-boss-replique'].textContent).toBe('');
    });

    it('reste muette hors campagne', () => {
        enCampagne = false;
        afficherConsolationDefaite(false);
        expect(elements['go-boss-replique'].textContent).toBe('');
    });
});
