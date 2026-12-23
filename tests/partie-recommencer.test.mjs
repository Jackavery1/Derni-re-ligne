import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../js/logique/gestionnaire-difficulte.js', async (original) => ({
    ...(await original()),
    arreterSuiviMonde: vi.fn(),
    demarrerSuiviMonde: vi.fn(),
}));
vi.mock('../js/io/prefetch-ressources-partie.js', () => ({
    // La partie elle-même n'est pas lancée : seul le suivi du monde nous intéresse.
    assurerRessourcesPartie: vi.fn(() => new Promise(() => {})),
}));

import { store } from '../js/etat/store-jeu.js';
import { modeHistoireEnCours } from '../js/etat/mode-histoire.js';
import { arreterSuiviMonde, demarrerSuiviMonde } from '../js/logique/gestionnaire-difficulte.js';
import { confirmerRecommencer } from '../js/logique/partie.js';

vi.mock('../js/etat/mode-histoire.js', async (original) => ({
    ...(await original()),
    modeHistoireEnCours: vi.fn(),
}));

describe('recommencer', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        store.histoire.mondeActuel = 'monde_lave';
    });

    it('remet à zéro les lignes et la mission du monde en campagne', async () => {
        modeHistoireEnCours.mockReturnValue(true);
        await confirmerRecommencer();
        expect(arreterSuiviMonde).toHaveBeenCalledOnce();
        expect(demarrerSuiviMonde).toHaveBeenCalledWith('monde_lave');
    });

    it('laisse le suivi tranquille hors campagne', async () => {
        modeHistoireEnCours.mockReturnValue(false);
        await confirmerRecommencer();
        expect(demarrerSuiviMonde).not.toHaveBeenCalled();
    });
});
