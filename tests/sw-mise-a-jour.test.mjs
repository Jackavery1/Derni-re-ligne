import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { surveillerMiseAJour } from '../js/io/sw-mise-a-jour.js';

let changer;
let observer;
let actif;

function preparer(controller) {
    vi.stubGlobal('navigator', {
        serviceWorker: { controller, addEventListener: (_nom, fn) => (changer = fn) },
    });
}

describe('mise à jour du jeu', () => {
    beforeEach(() => {
        actif = true;
        vi.stubGlobal('document', {
            getElementById: () => ({ classList: { contains: () => actif } }),
        });
        vi.stubGlobal(
            'MutationObserver',
            class {
                constructor(fn) {
                    observer = fn;
                }
                observe() {}
                disconnect() {}
            }
        );
    });
    afterEach(() => vi.unstubAllGlobals());

    it('ne recharge pas à la première visite', () => {
        const recharger = vi.fn();
        preparer(null);
        surveillerMiseAJour(recharger);
        changer();
        expect(recharger).not.toHaveBeenCalled();
    });

    it("recharge tout de suite sur l'écran titre", () => {
        const recharger = vi.fn();
        preparer({});
        surveillerMiseAJour(recharger);
        changer();
        expect(recharger).toHaveBeenCalledOnce();
    });

    it("attend le retour à l'écran titre pendant une partie", () => {
        const recharger = vi.fn();
        preparer({});
        actif = false;
        surveillerMiseAJour(recharger);
        changer();
        observer();
        expect(recharger).not.toHaveBeenCalled();
        actif = true;
        observer();
        expect(recharger).toHaveBeenCalledOnce();
    });
});
