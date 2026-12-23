import { afterEach, describe, it, expect, vi } from 'vitest';
import { calculerPositionsNoeuds } from '../js/histoire/histoire-map-layout.js';
import { degagerMondeChoisi, mettreAJourCameraCarte } from '../js/histoire/histoire-map-focus.js';

/** @type {string[]} */
const completes = [];

vi.mock('../js/histoire/histoire-mondes.js', () => ({
    obtenirEtatHistoire: () => ({ mondesCompletes: completes }),
    mondePeutEtreJoue: () => true,
}));

vi.mock('../js/histoire/histoire-navigation.js', () => ({
    consommerMondeCibleCarte: () => null,
}));

describe('histoire-map-focus', () => {
    it('vise le prochain monde à jouer, pas le prologue déjà terminé', () => {
        const creer = () => ({
            camera: { y: 0, zoom: 1.6, cibleY: 0, cibleZoom: 1.6, vitesseLerp: 0.07 },
            canvasCarte: { width: 800, height: 844 },
            positionsNoeuds: {},
            noeudSelectionne: null,
        });
        const debut = creer();
        calculerPositionsNoeuds(debut);
        mettreAJourCameraCarte(debut, () => {});

        completes.push('monde_prologue', 'monde_lave');
        const plusLoin = creer();
        calculerPositionsNoeuds(plusLoin);
        mettreAJourCameraCarte(plusLoin, () => {});
        completes.length = 0;

        const ecart =
            plusLoin.positionsNoeuds.monde_rouille.y - debut.positionsNoeuds.monde_prologue.y;
        expect(plusLoin.camera.cibleY - debut.camera.cibleY).toBeCloseTo(ecart, 0);
    });

    it('scrollMin descend sous le focus initial pour permettre de remonter', () => {
        const etatCarte = {
            camera: {
                y: 0,
                zoom: 1.6,
                cibleY: 0,
                cibleZoom: 1.6,
                vitesseLerp: 0.07,
                scrollMin: -60,
                scrollMax: 2500,
                initialise: false,
            },
            canvasCarte: { width: 800, height: 844 },
            positionsNoeuds: {},
            noeudSelectionne: null,
        };
        calculerPositionsNoeuds(etatCarte);
        mettreAJourCameraCarte(etatCarte, () => {});

        const initY = etatCarte.camera.cibleY;
        expect(initY).toBeLessThan(-60);
        expect(etatCarte.camera.scrollMin).toBeLessThanOrEqual(initY - 40);

        const cam = etatCarte.camera;
        cam.cibleY = Math.max(cam.scrollMin, Math.min(cam.scrollMax, cam.cibleY + 200));
        cam.cibleY = Math.max(cam.scrollMin, Math.min(cam.scrollMax, cam.cibleY - 200));
        expect(cam.cibleY).toBeCloseTo(initY, 0);
    });
});

describe('degagerMondeChoisi', () => {
    afterEach(() => vi.unstubAllGlobals());

    /** En-tête de 116 px, panneau de détails posé à partir de 440 px sur un écran de 640. */
    function preparer(cibleY) {
        const elements = {
            'histoire-map-header': { offsetHeight: 116 },
            'histoire-monde-details': { offsetTop: 440, classList: { toggle: vi.fn() } },
        };
        vi.stubGlobal('document', { getElementById: (id) => elements[id] ?? null });
        vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
        return {
            camera: { cibleY, cibleZoom: 1.6 },
            canvasCarte: { width: 360, height: 640 },
            positionsNoeuds: { monde_cosmos: { x: 245, y: 1920, rayon: 20 } },
        };
    }
    const yEcran = ({ camera, positionsNoeuds }) =>
        (positionsNoeuds.monde_cosmos.y - 320 - camera.cibleY) * camera.cibleZoom + 320;

    it("amène à l'écran un monde hors de vue", () => {
        const etatCarte = preparer(0);
        degagerMondeChoisi(etatCarte, 'monde_cosmos');
        expect(yEcran(etatCarte)).toBeGreaterThan(116 + 32);
        expect(yEcran(etatCarte)).toBeLessThan(440 - 32);
    });

    it('ne bouge pas la carte quand le monde se voit déjà', () => {
        const etatCarte = preparer(1920 - 320 + 25);
        degagerMondeChoisi(etatCarte, 'monde_cosmos');
        expect(etatCarte.camera.cibleY).toBe(1920 - 320 + 25);
    });
});
