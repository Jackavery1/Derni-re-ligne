import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { etat, touchesActives } from '../js/etat/store-jeu.js';
import { obtenirTouches } from '../js/logique/touches-config.js';
import { mettreAJourGamepad, reprendreALaManette } from '../js/logique/input-gamepad.js';

describe('manette', () => {
    let boutons;
    let axes;
    const actions = {};
    const lire = () => mettreAJourGamepad(() => actions);

    beforeEach(() => {
        boutons = Array.from({ length: 17 }, () => ({ pressed: false }));
        axes = [0, 0];
        for (const nom of [
            'deplacerGauche',
            'deplacerDroite',
            'deplacerBas',
            'tourner',
            'chuteRapide',
            'utiliserReserve',
            'basculerPause',
        ]) {
            actions[nom] = vi.fn();
        }
        etat.pieceActuelle = { type: 'T' };
        // La première place est vide : la manette branchée en second doit marcher aussi.
        vi.stubGlobal('navigator', { getGamepads: () => [null, { buttons: boutons, axes }] });
    });

    afterEach(() => {
        boutons.forEach((b) => (b.pressed = false));
        axes.fill(0);
        lire();
        vi.unstubAllGlobals();
    });

    it('garde une direction appuyée comme une touche, puis la relâche', () => {
        const { gauche } = obtenirTouches();
        axes[0] = -1;
        lire();
        lire();
        expect(actions.deplacerGauche).toHaveBeenCalledTimes(1);
        expect(touchesActives[gauche]).toBe(true);
        axes[0] = 0;
        lire();
        expect(touchesActives[gauche]).toBeUndefined();
    });

    it('ne relâche pas une touche du clavier qu’elle ne tient pas', () => {
        const { droite } = obtenirTouches();
        touchesActives[droite] = true;
        lire();
        expect(touchesActives[droite]).toBe(true);
        delete touchesActives[droite];
    });

    it('tourne avec X et Y, sauf une relique', () => {
        boutons[2].pressed = true;
        lire();
        expect(actions.tourner).toHaveBeenLastCalledWith(-1);
        boutons[3].pressed = true;
        lire();
        expect(actions.tourner).toHaveBeenLastCalledWith(1);
        expect(actions.tourner).toHaveBeenCalledTimes(2);

        etat.pieceActuelle = { reliqueForme: [[1]] };
        boutons[12].pressed = true;
        lire();
        expect(actions.tourner).toHaveBeenCalledTimes(2);
    });

    it('Start met en pause, puis relance', () => {
        boutons[9].pressed = true;
        lire();
        reprendreALaManette(() => actions);
        expect(actions.basculerPause).toHaveBeenCalledTimes(1);
        boutons[9].pressed = false;
        reprendreALaManette(() => actions);
        boutons[9].pressed = true;
        reprendreALaManette(() => actions);
        expect(actions.basculerPause).toHaveBeenCalledTimes(2);
    });
});
