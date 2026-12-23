import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    densiteEcran,
    dimensionnerCanvasNet,
    hauteurCss,
    largeurCss,
} from '../js/logique/canvas-net.js';
import { dessinerSprite } from '../js/rendu/sprites-cache.js';

const creerCanvas = () => {
    const ctx = { setTransform: vi.fn(), scale: vi.fn(), translate: vi.fn() };
    return { width: 0, height: 0, ctx, getContext: () => ctx };
};

describe('canvas nets sur écran haute densité', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('borne la densité entre 1 et 2', () => {
        for (const [ratio, attendu] of [
            [undefined, 1],
            [0.8, 1],
            [1.5, 1.5],
            [3, 2],
        ]) {
            vi.stubGlobal('devicePixelRatio', ratio);
            expect(densiteEcran()).toBe(attendu);
        }
    });

    it('agrandit la surface mais garde les mesures en pixels CSS', () => {
        vi.stubGlobal('devicePixelRatio', 2);
        const canvas = creerCanvas();
        dimensionnerCanvasNet(canvas, 390, 700);
        expect([canvas.width, canvas.height]).toEqual([780, 1400]);
        expect([largeurCss(canvas), hauteurCss(canvas)]).toEqual([390, 700]);
        expect(canvas.ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    });

    it('lit la taille brute d un canvas jamais dimensionné', () => {
        expect(largeurCss({ width: 320 })).toBe(320);
    });
});

describe('cadence', () => {
    let net;
    let canvas;
    let temps;
    const animer = (ecart, nombre) => {
        for (let i = 0; i <= nombre; i++) net.surveillerCadence(canvas, (temps += ecart));
    };

    beforeEach(async () => {
        temps = 1000;
        vi.resetModules();
        vi.stubGlobal('devicePixelRatio', 2);
        net = await import('../js/logique/canvas-net.js');
        canvas = creerCanvas();
        net.dimensionnerCanvasNet(canvas, 300, 500);
    });
    afterEach(() => vi.unstubAllGlobals());

    it('garde la netteté quand l appareil suit', () => {
        animer(17, 200);
        expect(canvas.width).toBe(600);
    });

    it('repasse en densité simple sur un appareil lent, sans changer les mesures', () => {
        animer(50, 100);
        expect([canvas.width, canvas.height]).toEqual([300, 500]);
        expect(net.largeurCss(canvas)).toBe(300);
    });

    it('pardonne un ralentissement passager', () => {
        animer(50, 45);
        animer(17, 200);
        expect(canvas.width).toBe(600);
    });

    it('repart de zéro après une pause', () => {
        animer(50, 45);
        temps += 2000;
        animer(50, 45);
        expect(canvas.width).toBe(600);
    });

    it('ignore un second appel dans la même image', () => {
        for (let i = 0; i < 100; i++) {
            temps += 50;
            net.surveillerCadence(canvas, temps);
            net.surveillerCadence(canvas, temps);
        }
        expect(canvas.width).toBe(300);
    });

    it('ne prend pas une pause pour de la lenteur', () => {
        animer(2000, 60);
        expect(canvas.width).toBe(600);
    });
});

describe('canvas du jeu', () => {
    let net;
    let canvas;
    let flouNatif;

    beforeEach(async () => {
        vi.resetModules();
        net = await import('../js/logique/canvas-net.js');
        class Contexte {
            setTransform = vi.fn();
            get shadowBlur() {
                return flouNatif;
            }
            set shadowBlur(flou) {
                flouNatif = flou;
            }
        }
        const ctx = new Contexte();
        canvas = {
            width: 320,
            height: 640,
            style: { setProperty: vi.fn() },
            getContext: () => ctx,
        };
        net.affinerCanvasJeu(canvas);
    });

    it('double la surface sans changer les mesures ni la taille affichée', () => {
        net.affinerCanvasJeu(canvas);
        expect([canvas.width, canvas.height]).toEqual([640, 1280]);
        expect([net.largeurCss(canvas), net.hauteurCss(canvas)]).toEqual([320, 640]);
        expect(canvas.style.setProperty).toHaveBeenCalledWith('--largeur-canvas', '320px');
    });

    it('agrandit les lueurs avec la surface', () => {
        canvas.getContext().shadowBlur = 8;
        expect(flouNatif).toBe(16);
        expect(canvas.getContext().shadowBlur).toBe(8);
    });

    it('revient à la taille simple, lueurs comprises, sous 50 images par seconde', () => {
        for (let i = 0; i <= 80; i++) net.surveillerCadenceJeu(canvas, 1000 + i * 17);
        expect(canvas.width).toBe(640);
        for (let i = 0; i <= 80; i++) net.surveillerCadenceJeu(canvas, 9000 + i * 27);
        expect([canvas.width, canvas.height]).toEqual([320, 640]);
        expect(net.largeurCss(canvas)).toBe(320);
        canvas.getContext().shadowBlur = 8;
        expect(flouNatif).toBe(8);
    });
});

describe('dessinerSprite', () => {
    const cadre = { x: 50, y: 40, demiLargeur: 20, demiHauteur: 10 };
    let creer;

    beforeEach(() => {
        vi.stubGlobal('devicePixelRatio', 2);
        creer = vi.spyOn(document, 'createElement').mockImplementation(creerCanvas);
    });
    afterEach(() => {
        creer.mockRestore();
        vi.unstubAllGlobals();
    });

    it('peint une seule fois puis recopie au bon endroit', () => {
        const ctx = { drawImage: vi.fn() };
        const peindre = vi.fn();
        dessinerSprite(ctx, 'une-fois', cadre, peindre);
        dessinerSprite(ctx, 'une-fois', { ...cadre, x: 80 }, peindre);
        expect(peindre).toHaveBeenCalledTimes(1);
        expect(peindre).toHaveBeenCalledWith(expect.anything(), 2);
        expect(ctx.drawImage).toHaveBeenNthCalledWith(1, expect.anything(), 30, 30, 40, 20);
        expect(ctx.drawImage).toHaveBeenNthCalledWith(2, expect.anything(), 60, 30, 40, 20);
    });

    it('suit le zoom du canvas pour rester net', () => {
        const ctx = { drawImage: vi.fn(), getTransform: () => ({ a: 3.2 }) };
        const peindre = vi.fn();
        dessinerSprite(ctx, 'zoom', cadre, peindre);
        expect(peindre).toHaveBeenCalledWith(expect.anything(), 3.2);
        expect(ctx.drawImage.mock.calls[0][0]).toMatchObject({ width: 128, height: 64 });
    });

    it('repeint si la clé, la taille ou la densité change', () => {
        const ctx = { drawImage: vi.fn() };
        const peindre = vi.fn();
        dessinerSprite(ctx, 'a', cadre, peindre);
        dessinerSprite(ctx, 'b', cadre, peindre);
        dessinerSprite(ctx, 'a', { ...cadre, demiLargeur: 30 }, peindre);
        vi.stubGlobal('devicePixelRatio', 1);
        dessinerSprite(ctx, 'a', cadre, peindre);
        expect(peindre).toHaveBeenCalledTimes(4);
    });
});
