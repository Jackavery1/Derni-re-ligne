import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CONFIG } from '../js/config/config-jeu.js';
import { etat, store } from '../js/etat/store-jeu.js';
import { ecouter, emettre, reinitialiserBusJeu } from '../js/etat/bus-jeu.js';
import { activerModeHistoire } from '../js/etat/mode-histoire.js';
import { ETAT_HISTOIRE_VIDE } from '../js/histoire-donnees/fins-etat.js';
import { SEUILS_COMPLETION } from '../js/histoire/histoire-mondes.js';
import { SEQUENCE_HISTOIRE } from '../js/histoire/histoire-donnees-exports.js';
import { creerPlateau } from '../js/logique/piece-jeu.js';
import { definirModeDifficulte } from '../js/logique/mode-difficulte.js';
import {
    calculerEtoiles,
    demarrerSuiviMonde,
    enregistrerProgression,
    victoireObjectifDeclenchee,
} from '../js/logique/gestionnaire-difficulte.js';
import { demarrerMission, _reinitialiserMissionPourTests } from '../js/logique/mission-monde.js';
import {
    etapeAtteinte,
    fractionMonde,
    initialiserEtapes,
    _reinitialiserEtapesPourTests,
} from '../js/logique/etapes-monde.js';
import { DIFFICULTE_MONDES } from '../scripts/sources-difficulte-mondes-export.mjs';

const effacer = (nb) => {
    for (let i = 0; i < nb; i++) enregistrerProgression({ nbLignes: 1, combo: 1 });
};
const poser = (nb) => {
    for (let i = 0; i < nb; i++) emettre('piece:son', { type: 'verrou' });
};
const occupees = () => etat.plateau.flat().filter(Boolean).length;

function commencer(mondeId) {
    demarrerSuiviMonde(mondeId);
    initialiserEtapes();
    demarrerMission();
    return store.histoire.difficulte;
}

describe('étapes des mondes', () => {
    beforeEach(() => {
        definirModeDifficulte('facile');
        reinitialiserBusJeu();
        _reinitialiserMissionPourTests();
        _reinitialiserEtapesPourTests();
        activerModeHistoire();
        etat.plateau = creerPlateau();
        etat.pieceActuelle = null;
        store.histoire.etat = structuredClone(ETAT_HISTOIRE_VIDE);
    });

    it('chaque monde à lignes a trois étapes dont le total est son objectif', () => {
        for (const [id, c] of Object.entries(DIFFICULTE_MONDES)) {
            if (c.boss || c.zen) {
                expect(c.etapes, id).toBeUndefined();
                continue;
            }
            expect(c.etapes, id).toHaveLength(3);
            expect(
                c.etapes.reduce((t, e) => t + e.lignes, 0),
                id
            ).toBe(c.objectifLignes);
            const { biomeId } = SEQUENCE_HISTOIRE.find((m) => m.id === id);
            expect(SEUILS_COMPLETION[biomeId], id).toBe(c.objectifLignes);
            expect(c.etapes.filter((e) => e.dossier).length, id).toBe(c.mission ? 1 : 0);
        }
    });

    it('les grilles des défis se finissent aussi', () => {
        for (const { etapes = [] } of Object.values(DIFFICULTE_MONDES)) {
            for (const { defi } of etapes) {
                if (defi?.type !== 'sauver') continue;
                expect(defi.grille.join('').match(/D/g)).toHaveLength(defi.valeur);
                defi.grille.forEach((rangee, i) => {
                    expect(rangee).toHaveLength(CONFIG.colonnes);
                    [...rangee].forEach((c, x) => {
                        if (c === '.' && i > 0) expect(defi.grille[i - 1][x]).toBe('.');
                    });
                });
            }
        }
    });

    it('la deuxième étape vide la grille, pose la partie abandonnée et se garde en mémoire', () => {
        const suivi = commencer('monde_lave');
        expect(suivi.mission).toBeNull();
        const etape = vi.fn();
        ecouter('monde:etape', etape);
        etat.plateau[CONFIG.lignes - 1].fill('#fff', 0, 9);
        effacer(8);
        expect(etape).toHaveBeenCalledWith({ mondeId: 'monde_lave', etape: 1 });
        expect(suivi.lignesEffacees).toBe(0);
        expect(suivi.mission).toMatchObject({ type: 'sauver', dossier: true });
        expect(etat.plateau[CONFIG.lignes - 1]).not.toContain('#fff');
        expect(occupees()).toBeGreaterThan(0);
        expect(etapeAtteinte('monde_lave', 3)).toBe(1);
    });

    it('après une défaite, on reprend à la même étape et à la même vitesse', () => {
        const suivi = commencer('monde_lave');
        effacer(18);
        const vitesse = suivi.palierEnAttente ?? suivi.palierCourant;
        const reprise = commencer('monde_lave');
        expect(reprise.etape).toBe(2);
        expect(fractionMonde(reprise)).toBeCloseTo(18 / 28);
        expect(reprise.palierCourant).toBe(vitesse);
        effacer(10);
        expect(victoireObjectifDeclenchee()).toBe(true);
    });

    it('une reprise ne donne pas les étoiles du parcours entier', () => {
        expect(calculerEtoiles(commencer('monde_glace').mondeId)[1]).toBe(true);
        effacer(9);
        expect(calculerEtoiles(commencer('monde_glace').mondeId)[1]).toBe(false);
    });

    it('un défi raccourcit son étape sans ouvrir de fiche', () => {
        const suivi = commencer('monde_rouille');
        effacer(18);
        expect(suivi.mission).toMatchObject({ type: 'multi', dossier: false });
        emettre('lignes:effacees', { nbSupprimees: 2 });
        emettre('lignes:effacees', { nbSupprimees: 2 });
        expect(suivi.mission.accomplie).toBe(true);
        expect(suivi.lignesObjectif).toBe(8);
        expect(store.histoire.etat.dossiersClos).toEqual([]);
    });

    it('la grille monte à intervalle régulier, avec un seul trou, seulement à son étape', () => {
        const suivi = commencer('monde_lave');
        poser(30);
        expect(occupees()).toBe(0);
        effacer(18);
        poser(suivi.maree.intervalle - 1);
        expect(occupees()).toBe(0);
        expect(suivi.maree.reste).toBe(1);
        poser(1);
        expect(etat.plateau[CONFIG.lignes - 1].filter(Boolean)).toHaveLength(CONFIG.colonnes - 1);
        expect(suivi.maree.reste).toBe(suivi.maree.intervalle);
    });
});

describe('message radio pendant la partie', () => {
    it('se coupe en bouts courts sans perdre un mot', async () => {
        const { decouperRadio } = await import('../js/ui/repliques-partie-ui.js');
        const { FRAGMENTS_VERA_SIGNAL } = await import('../js/histoire-textes/journaux.js');
        for (const { texte } of Object.values(FRAGMENTS_VERA_SIGNAL).flat()) {
            const bouts = decouperRadio(texte);
            expect(bouts.join(' ')).toBe(texte);
            for (const bout of bouts) expect(bout.length, bout).toBeLessThanOrEqual(50);
        }
    });
});
