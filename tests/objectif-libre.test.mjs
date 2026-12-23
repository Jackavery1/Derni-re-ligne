import { describe, it, expect, beforeEach } from 'vitest';
import { CONFIG } from '../js/config/config-jeu.js';
import { etat, store } from '../js/etat/store-jeu.js';
import { defiEnCours, objectifLignesLibre, sprintEnCours } from '../js/logique/objectif-libre.js';
import { obtenirDefiDuJour } from '../js/logique/defi-jour.js';

describe('objectif des parties libres', () => {
    beforeEach(() => {
        store.histoire.actif = false;
        etat.modeJeu = 'marathon';
        etat.defiJour = null;
    });

    it('le mode Sans fin n’a pas d’objectif', () => {
        expect(objectifLignesLibre()).toBe(0);
    });

    it('le Sprint vise 40 lignes', () => {
        etat.modeJeu = 'sprint';
        expect(objectifLignesLibre()).toBe(CONFIG.sprintLignes);
    });

    it('le Défi du jour se gagne à son propre nombre de lignes', () => {
        etat.defiJour = obtenirDefiDuJour(new Date(2026, 11, 23));
        expect(objectifLignesLibre()).toBe(etat.defiJour.objectifLignes);
        expect(objectifLignesLibre()).toBeGreaterThanOrEqual(15);
    });

    it('un Sprint ou un défi laissé allumé ne touche pas à la campagne', () => {
        etat.modeJeu = 'sprint';
        etat.defiJour = obtenirDefiDuJour();
        store.histoire.actif = true;
        expect(sprintEnCours()).toBe(false);
        expect(defiEnCours()).toBeNull();
        expect(objectifLignesLibre()).toBe(0);
    });

    it('le défi change à minuit chez le joueur', () => {
        expect(obtenirDefiDuJour(new Date(2026, 11, 23, 0, 5)).date).toBe('2026-12-23');
        expect(obtenirDefiDuJour(new Date(2026, 11, 23, 23, 55)).date).toBe('2026-12-23');
    });
});
