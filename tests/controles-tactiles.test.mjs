import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
    controlesTactilesActifs,
    definirControlesTactilesActifs,
    appliquerControlesTactilesDepuisStockage,
    encombrementControles,
} from '../js/logique/controles-tactiles.js';

describe('controles-tactiles', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '0px' }));
        document.body.dataset ??= {};
        document.body.className = '';
        document.body.classList.add = (cls) => {
            if (!document.body.className.includes(cls)) {
                document.body.className = document.body.className
                    ? `${document.body.className} ${cls}`
                    : cls;
            }
        };
        document.body.classList.remove = (cls) => {
            document.body.className = document.body.className
                .split(/\s+/)
                .filter((c) => c && c !== cls)
                .join(' ');
        };
        document.body.classList.contains = (cls) =>
            document.body.className.split(/\s+/).includes(cls);
        document.body.classList.toggle = (cls, force) => {
            const present = document.body.classList.contains(cls);
            const actif = force ?? !present;
            if (actif && !present) document.body.classList.add(cls);
            if (!actif && present) document.body.classList.remove(cls);
        };
    });

    it('respecte la preference explicite ON', () => {
        definirControlesTactilesActifs(true);
        expect(controlesTactilesActifs()).toBe(true);
        expect(document.body.classList.contains('controles-tactiles-actifs')).toBe(true);
    });

    it('respecte la preference explicite OFF', () => {
        definirControlesTactilesActifs(false);
        expect(controlesTactilesActifs()).toBe(false);
        expect(document.body.classList.contains('controles-tactiles-actifs')).toBe(false);
    });

    it('applique la classe body depuis le stockage', () => {
        definirControlesTactilesActifs(true);
        document.body.classList.remove('controles-tactiles-actifs');
        appliquerControlesTactilesDepuisStockage();
        expect(document.body.classList.contains('controles-tactiles-actifs')).toBe(true);
    });

    describe('emplacement des boutons', () => {
        const taille = { l: window.innerWidth, h: window.innerHeight };
        afterEach(() => {
            window.innerWidth = taille.l;
            window.innerHeight = taille.h;
        });

        it.each([
            ['téléphone', 390, 664, 'bas'],
            ['téléphone couché', 844, 390, 'cotes'],
            ['grand téléphone couché', 932, 430, 'cotes'],
            ['tablette', 820, 1106, 'bas'],
            ['tablette couchée', 1180, 746, 'cotes'],
        ])('%s : les boutons ont leur place', (_nom, largeur, hauteur, attendu) => {
            window.innerWidth = largeur;
            window.innerHeight = hauteur;
            definirControlesTactilesActifs(true);
            expect(document.body.dataset.controles).toBe(attendu);
            const { hauteurBas, largeurCote } = encombrementControles();
            expect(hauteurBas > 0).toBe(attendu === 'bas');
            expect(largeurCote > 0).toBe(attendu === 'cotes');
        });

        it('rien à l’écran quand le joueur les a désactivés', () => {
            definirControlesTactilesActifs(false);
            expect(document.body.dataset.controles).toBe('aucun');
            expect(encombrementControles()).toEqual({ hauteurBas: 0, largeurCote: 0 });
        });
    });
});
