import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { store } from '../js/etat/store-jeu.js';
import { attaqueAAnnoncer } from '../js/ui/boss-annonce-ui.js';
import { creerFileNotifications } from '../js/ui/notifications-file.js';

describe('file commune des annonces', () => {
    beforeEach(() => {
        delete window.__NEO_SILENT_NOTIFS__;
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('deux files différentes ne parlent jamais en même temps', () => {
        vi.spyOn(document, 'querySelector').mockReturnValue(null);
        const vues = [];
        const fins = [];
        const afficher = (nom) => (item, terminer) => {
            vues.push(`${nom}:${item}`);
            fins.push(terminer);
        };
        const succes = creerFileNotifications({ afficher: afficher('succes') });
        const codex = creerFileNotifications({ afficher: afficher('codex') });
        succes.ajouter('a');
        codex.ajouter('b');
        expect(vues).toEqual(['succes:a']);
        fins[0]();
        expect(vues).toEqual(['succes:a', 'codex:b']);
        fins[1]();
    });

    it('attend la fin du bilan ou de la cinématique', () => {
        const ecran = vi.spyOn(document, 'querySelector').mockReturnValue(/** @type {any} */ ({}));
        const afficher = vi.fn((_, terminer) => terminer());
        creerFileNotifications({ afficher }).ajouter('a');
        vi.advanceTimersByTime(2000);
        expect(afficher).not.toHaveBeenCalled();
        ecran.mockReturnValue(null);
        vi.advanceTimersByTime(400);
        expect(afficher).toHaveBeenCalledOnce();
    });
});

describe('annonce des attaques d’un gardien', () => {
    const avant = structuredClone(store.histoire.boss);
    afterEach(() => Object.assign(store.histoire.boss, structuredClone(avant)));

    it('prévient avant l’attaque, puis dit combien de temps elle dure', () => {
        const combat = store.histoire.boss;
        Object.assign(combat, { actif: { id: 'brasier' }, vaincu: false, timerAttaque: 3200 });
        combat.annonce = null;
        expect(attaqueAAnnoncer()).toBeNull();
        combat.annonce = { type: 'inverser_controles', dureeMs: 5000, cible: [] };
        expect(attaqueAAnnoncer()).toMatchObject({ restantMs: 3200, enCours: false });
        combat.annonce = null;
        combat.effets.timerControlesInverses = 4000;
        expect(attaqueAAnnoncer()).toMatchObject({
            type: 'inverser_controles',
            restantMs: 4000,
            enCours: true,
        });
        combat.vaincu = true;
        expect(attaqueAAnnoncer()).toBeNull();
    });
});
