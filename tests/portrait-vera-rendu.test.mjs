import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    PALETTE_VERA,
    dessinerPortraitVeraCanon,
    viderCachePortraitVera,
} from '../js/rendu/portrait-vera-rendu.js';
import {
    obtenirParamsExpressionPortrait,
    infererHumeurVeraDepuisTexte,
    reinitExpressionsCutscene,
    prechargerPresetsExpressions,
} from '../js/rendu/expressions-cutscene.js';
import { store } from '../js/etat/store-jeu.js';

function creerCtxMock() {
    const gradient = { addColorStop: vi.fn() };
    return {
        clearRect: vi.fn(),
        fillRect: vi.fn(),
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        scale: vi.fn(),
        beginPath: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        quadraticCurveTo: vi.fn(),
        bezierCurveTo: vi.fn(),
        closePath: vi.fn(),
        arc: vi.fn(),
        ellipse: vi.fn(),
        rect: vi.fn(),
        clip: vi.fn(),
        drawImage: vi.fn(),
        createLinearGradient: vi.fn(() => gradient),
        createRadialGradient: vi.fn(() => gradient),
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        lineCap: 'butt',
        globalAlpha: 1,
        shadowBlur: 0,
        shadowColor: '',
        filter: '',
    };
}

describe('portrait VERA canvas procedural', () => {
    beforeEach(async () => {
        viderCachePortraitVera();
        reinitExpressionsCutscene();
        await prechargerPresetsExpressions();
        store.histoire.cutscene.enCours = true;
    });

    it('expose les palettes du canon', () => {
        expect(PALETTE_VERA.COMBINAISON).toBe('#e8edf5');
        expect(PALETTE_VERA.HALO).toBe('#ff2d78');
    });

    it('dessine un visage différent pour chaque humeur', () => {
        const traces = ['neutre', 'douce', 'inquiete', 'determinee'].map((humeur) => {
            const ctx = creerCtxMock();
            const params = obtenirParamsExpressionPortrait('vera', humeur, 1000);
            dessinerPortraitVeraCanon(ctx, 180, 260, 1.5, params);
            expect(ctx.clearRect).toHaveBeenCalled();
            return JSON.stringify([
                ctx.ellipse.mock.calls,
                ctx.quadraticCurveTo.mock.calls,
                ctx.moveTo.mock.calls,
            ]);
        });
        expect(new Set(traces).size).toBe(4);
    });

    it('cligne des yeux, sauf quand les effets sont réduits', () => {
        const hauteurOeil = (t, effetsReduits) => {
            const ctx = creerCtxMock();
            dessinerPortraitVeraCanon(ctx, 180, 260, t, { effetsReduits });
            return Math.max(...ctx.ellipse.mock.calls.filter((c) => c[2] === 9).map((c) => c[3]));
        };
        // clignement : (t + 1,9) modulo 4,2 inférieur à 0,13
        expect(hauteurOeil(2.35, false)).toBeLessThan(hauteurOeil(1, false));
        expect(hauteurOeil(2.35, true)).toBe(hauteurOeil(1, true));
    });

    it('dessine un buste sans rectangles bruts', () => {
        const ctx = creerCtxMock();
        const params = obtenirParamsExpressionPortrait('vera', 'neutre', 1000);
        dessinerPortraitVeraCanon(ctx, 180, 260, 0, params);
        expect(ctx.ellipse).toHaveBeenCalled();
        expect(ctx.fillRect.mock.calls.every((c) => c[2] < 70)).toBe(true);
    });

    it('dessine en canvas procedural sans sprite PNG', () => {
        const ctx = creerCtxMock();
        const params = obtenirParamsExpressionPortrait('vera', 'neutre', 1000);
        dessinerPortraitVeraCanon(ctx, 180, 260, 0, params);
        expect(ctx.drawImage).not.toHaveBeenCalled();
        expect(ctx.ellipse.mock.calls.length).toBeGreaterThan(4);
    });

    it('glitch procedural utilise getImageData quand disponible', () => {
        const ctx = creerCtxMock();
        const pixels = new Uint8ClampedArray(180 * 260 * 4);
        ctx.getImageData = vi.fn(() => ({ data: pixels, width: 180, height: 260 }));
        ctx.createImageData = vi.fn((width, height) => ({
            data: new Uint8ClampedArray(width * height * 4),
            width,
            height,
        }));
        ctx.putImageData = vi.fn();
        const params = obtenirParamsExpressionPortrait('vera', 'glitch', 1000);
        params.decalagesGlitch = [2, 4, 3];
        dessinerPortraitVeraCanon(ctx, 180, 260, 2, params);
        expect(ctx.getImageData).toHaveBeenCalled();
        expect(ctx.putImageData).toHaveBeenCalled();
    });

    it('infère des humeurs depuis le texte de dialogue', () => {
        expect(infererHumeurVeraDepuisTexte('ROBO. Je suis là.')).toBe('determinee');
        expect(infererHumeurVeraDepuisTexte('— Signal perdu —')).toBe('glitch');
        expect(infererHumeurVeraDepuisTexte('Je suis fière de toi.')).toBe('douce');
        expect(infererHumeurVeraDepuisTexte('Tu es en danger ?')).toBe('inquiete');
    });
});
