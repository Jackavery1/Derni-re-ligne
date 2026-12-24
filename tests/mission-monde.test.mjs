import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CONFIG } from '../js/config/config-jeu.js';
import { COULEUR_DOSSIER, libelleMission, lignesOffertes } from '../js/config/mission-config.js';
import { etat, store } from '../js/etat/store-jeu.js';
import { ecouter, emettre, reinitialiserBusJeu } from '../js/etat/bus-jeu.js';
import { activerModeHistoire, desactiverModeHistoire } from '../js/etat/mode-histoire.js';
import { creerPlateau } from '../js/logique/piece-jeu.js';
import { supprimerLignesDuPlateau } from '../js/logique/logique-pure.js';
import { creerEtatDifficulteVide } from '../js/logique/gestionnaire-difficulte-etat.js';
import { ETAT_HISTOIRE_VIDE } from '../js/histoire-donnees/fins-etat.js';
import { demarrerMission, _reinitialiserMissionPourTests } from '../js/logique/mission-monde.js';
import { CODEX_DOSSIERS } from '../js/codex-donnees/dossiers.js';
import { REPLIQUES_DOSSIERS } from '../js/histoire-textes/repliques-partie.js';
import { DIFFICULTE_MONDES } from '../scripts/sources-difficulte-mondes-export.mjs';

const MISSIONS = Object.entries(DIFFICULTE_MONDES).filter(([, c]) => c.mission);

function lancer(mission, extra = {}) {
    store.histoire.difficulte = {
        ...creerEtatDifficulteVide(),
        actif: true,
        mondeId: 'monde_lave',
        lignesObjectif: 20,
        config: { mission },
        ...extra,
    };
    demarrerMission();
    return store.histoire.difficulte;
}

describe('missions des mondes', () => {
    beforeEach(() => {
        reinitialiserBusJeu();
        _reinitialiserMissionPourTests();
        activerModeHistoire();
        etat.plateau = creerPlateau();
        store.histoire.etat = structuredClone(ETAT_HISTOIRE_VIDE);
        store.surtensionActive = false;
    });

    it('chaque mission a sa fiche dans le carnet et sa phrase de fin', () => {
        expect(MISSIONS).toHaveLength(12);
        for (const [mondeId, { mission, boss }] of MISSIONS) {
            expect(boss).toBeFalsy();
            expect(libelleMission(mission)).toContain(String(mission.valeur));
            expect(REPLIQUES_DOSSIERS[mondeId]).toBeTruthy();
            const fiches = Object.values(CODEX_DOSSIERS).filter((f) =>
                f.condition({ dossiersHistoire: [mondeId] })
            );
            expect(fiches).toHaveLength(1);
            expect(fiches[0].conditionTexte).toContain(String(mission.valeur));
        }
    });

    it('les grilles sont finissables : bonne largeur, un trou par rangée, ouvert vers le haut', () => {
        for (const [, { mission }] of MISSIONS) {
            if (mission.type !== 'sauver') continue;
            expect(mission.grille.join('').match(/D/g)).toHaveLength(mission.valeur);
            mission.grille.forEach((rangee, i) => {
                expect(rangee).toHaveLength(CONFIG.colonnes);
                expect(rangee).toContain('.');
                [...rangee].forEach((c, x) => {
                    if (c === '.' && i > 0) expect(mission.grille[i - 1][x]).toBe('.');
                });
            });
        }
    });

    it('sauver : les blocs comptent quand leur ligne disparaît, et la mission raccourcit le monde', () => {
        const suivi = lancer({ type: 'sauver', valeur: 2, grille: ['D.xxxxxxxx', 'xx.xxxxxxD'] });
        const fini = vi.fn();
        ecouter('mission:accomplie', fini);
        const effacer = (l) => {
            etat.plateau[l] = etat.plateau[l].map((c) => c || '#fff');
            const r = supprimerLignesDuPlateau(etat.plateau);
            etat.plateau = r.plateau;
            emettre('lignes:effacees', r);
        };
        effacer(CONFIG.lignes - 1);
        expect(suivi.mission.progres).toBe(1);
        expect(fini).not.toHaveBeenCalled();
        effacer(CONFIG.lignes - 1);
        expect(etat.plateau.flat()).not.toContain(COULEUR_DOSSIER);
        expect(fini).toHaveBeenCalledWith({
            mondeId: 'monde_lave',
            lignesOffertes: 4,
            dossier: true,
        });
        expect(suivi.lignesObjectif).toBe(20 - lignesOffertes(20));
        expect(store.histoire.etat.dossiersClos).toEqual(['monde_lave']);
    });

    it('laisse toujours une ligne à faire', () => {
        const suivi = lancer({ type: 'multi', valeur: 1 }, { lignesEffacees: 19 });
        emettre('lignes:effacees', { nbSupprimees: 1 });
        expect(suivi.mission.accomplie).toBe(false);
        emettre('lignes:effacees', { nbSupprimees: 2 });
        expect(suivi.lignesObjectif).toBe(20);
    });

    it('surtension : seules les lignes du refrain comptent', () => {
        const suivi = lancer({ type: 'refrain', valeur: 4 });
        emettre('lignes:effacees', { nbSupprimees: 2 });
        expect(suivi.mission.progres).toBe(0);
        store.surtensionActive = true;
        emettre('lignes:effacees', { nbSupprimees: 2 });
        expect(suivi.mission.progres).toBe(2);
    });

    it('pile basse : dépasser la mi-hauteur remet le compte à zéro', () => {
        const suivi = lancer({ type: 'pile_basse', valeur: 5 });
        emettre('piece:son', { type: 'verrou' });
        emettre('piece:son', { type: 'rotation' });
        emettre('piece:son', { type: 'verrou' });
        expect(suivi.mission.progres).toBe(2);
        etat.plateau[CONFIG.lignes / 2 - 1][0] = '#fff';
        emettre('piece:son', { type: 'verrou' });
        expect(suivi.mission.progres).toBe(0);
    });

    it('aucune mission contre un gardien ni hors campagne', () => {
        expect(lancer({ type: 'multi', valeur: 1 }, { boss: true }).mission).toBeNull();
        desactiverModeHistoire();
        store.histoire.difficulte = null;
        expect(() => demarrerMission()).not.toThrow();
        expect(() => emettre('lignes:effacees', { nbSupprimees: 2 })).not.toThrow();
    });
});
