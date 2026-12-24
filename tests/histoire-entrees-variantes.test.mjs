import { beforeEach, describe, expect, it, vi } from 'vitest';

const etat = { mondesCompletes: [], toutesFinObtenues: [] };
vi.mock('../js/histoire/histoire-etat.js', () => ({
    obtenirEtatHistoirePersiste: () => etat,
    persisterEtatHistoire: vi.fn(),
}));

const { chargerHistoireTextes } = await import('../js/io/charger-histoire-textes.js');
const { obtenirCutsceneEntree } = await import('../js/histoire/histoire-narratif.js');
const { CUTSCENES_ENTREE } = await import('../js/histoire-textes/cutscenes-entree.js');

const entree = (monde) => obtenirCutsceneEntree(monde, true).lignes;

describe("scènes d'entrée quand l'histoire recommence", () => {
    beforeEach(async () => {
        await chargerHistoireTextes();
        etat.mondesCompletes = [];
        etat.toutesFinObtenues = [];
    });

    it('la première rencontre avec La Distorsion reste intacte', () => {
        expect(entree('monde_finale')).toEqual(CUTSCENES_ENTREE.monde_finale.lignes);
        etat.mondesCompletes = ['monde_miroir'];
        expect(entree('monde_finale')).toEqual(CUTSCENES_ENTREE.monde_finale_miroir.lignes);
    });

    it("La Distorsion se souvient d'une partie déjà terminée", () => {
        etat.mondesCompletes = ['monde_miroir'];
        etat.toutesFinObtenues = ['fin_vraie'];
        expect(entree('monde_finale')).toEqual(CUTSCENES_ENTREE.monde_finale_retour.lignes);
    });

    it('après la Trame Primordiale, on parle devant elle', () => {
        etat.mondesCompletes = ['monde_miroir', 'monde_trame'];
        etat.toutesFinObtenues = ['fin_vraie'];
        expect(entree('monde_finale')).toEqual(CUTSCENES_ENTREE.monde_finale_trame.lignes);
    });

    it('VERA ne découvre pas Robo deux fois', () => {
        expect(entree('monde_trame')).toEqual(CUTSCENES_ENTREE.monde_trame);
        etat.toutesFinObtenues = ['fin_vraie'];
        expect(entree('monde_trame')).toEqual(CUTSCENES_ENTREE.monde_trame_apres_fin.lignes);
    });
});
