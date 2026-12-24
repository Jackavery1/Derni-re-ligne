import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { etat, store } from '../js/etat/store-jeu.js';
import { emettre, reinitialiserBusJeu } from '../js/etat/bus-jeu.js';
import { activerModeHistoire } from '../js/etat/mode-histoire.js';
import { ETAT_HISTOIRE_VIDE } from '../js/histoire-donnees/fins-etat.js';
import { creerPlateau } from '../js/logique/piece-jeu.js';
import { demarrerSuiviMonde } from '../js/logique/gestionnaire-difficulte.js';
import { chargerHistoireTextes } from '../js/io/charger-histoire-textes.js';
import { initialiserRepliquesPartie } from '../js/ui/repliques-partie-ui.js';

const element = () => ({
    dataset: {},
    textContent: '',
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {},
});
const lus = () => store.histoire.etat.fragmentsVusIds;

describe('messages de VERA pendant la partie', () => {
    const elements = {};
    const documentAvant = globalThis.document;

    beforeEach(async () => {
        globalThis.document = { getElementById: (id) => (elements[id] ??= element()) };
        await chargerHistoireTextes();
        reinitialiserBusJeu();
        activerModeHistoire();
        etat.plateau = creerPlateau();
        etat.estEnCours = true;
        etat.estEnPause = false;
        store.histoire.boss.actif = false;
        store.histoire.etat = structuredClone(ETAT_HISTOIRE_VIDE);
        store.histoire.etat.etapesAtteintes = { monde_lave: 2 };
        demarrerSuiviMonde('monde_lave');
        vi.useFakeTimers();
        initialiserRepliquesPartie();
        emettre('partie:rendu-ui');
        await vi.advanceTimersByTimeAsync(0);
    });

    afterEach(() => {
        vi.useRealTimers();
        globalThis.document = documentAvant;
        etat.estEnCours = false;
    });

    it('attend la fin de la pause, puis compte le message comme lu à la dernière bulle', async () => {
        const texte = () => elements['notif-replique-texte'].textContent;
        const premiere = texte();
        expect(premiere).not.toBe('');
        expect(lus()).toEqual([]);

        etat.estEnPause = true;
        await vi.advanceTimersByTimeAsync(120000);
        expect(texte()).toBe(premiere);
        expect(lus()).toEqual([]);

        etat.estEnPause = false;
        await vi.advanceTimersByTimeAsync(120000);
        expect(texte()).not.toBe(premiere);
        expect(lus()).toEqual(['apres_lave']);
    });
});
