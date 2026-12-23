import { describe, it, expect, vi } from 'vitest';

vi.mock('../js/etat/registre-modes.js', () => ({
    modeArchiEnCours: () => false,
    modeCoopEnCours: () => false,
}));

import { attacherGestesPlateau, definirActionsGestes } from '../js/logique/gestes-plateau.js';

function creerPlateau(largeur) {
    const ecouteurs = {};
    attacherGestesPlateau({
        getBoundingClientRect: () => ({ width: largeur }),
        addEventListener: (type, fn) => (ecouteurs[type] = fn),
    });
    return (type, x, y) => {
        const touches = [{ clientX: x, clientY: y }];
        ecouteurs[type]({ touches, changedTouches: touches });
    };
}

function creerActions() {
    const actions = {
        gauche: vi.fn(),
        droite: vi.fn(),
        bas: vi.fn(),
        chute: vi.fn(),
        tourner: vi.fn(),
    };
    definirActionsGestes('solo', actions);
    return actions;
}

describe('gestes sur le plateau', () => {
    it.each([
        [200, 20],
        [600, 60],
    ])('plateau de %i px : la pièce avance d’une case tous les %i px', (largeur, uneCase) => {
        const actions = creerActions();
        const toucher = creerPlateau(largeur);
        toucher('touchstart', 100, 100);
        toucher('touchmove', 100 + uneCase * 2, 100);
        expect(actions.droite).toHaveBeenCalledTimes(2);
        toucher('touchmove', 100, 100);
        expect(actions.gauche).toHaveBeenCalledTimes(2);
    });

    it('lancer vers le haut lâche la pièce', () => {
        const actions = creerActions();
        const toucher = creerPlateau(200);
        toucher('touchstart', 100, 200);
        toucher('touchmove', 100, 120);
        toucher('touchend', 100, 120);
        expect(actions.chute).toHaveBeenCalledOnce();
    });
});
