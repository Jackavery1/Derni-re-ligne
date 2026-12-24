/** L'ARCHIVISTE — un meuble à tiroirs, un monocle, et beaucoup de formulaires. */
import { etatBossDepuisParams, seedFraction } from './portrait-rendu-utils.js';
import { rectArrondiPortrait } from './portraits-cutscene-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerBouche,
    dessinerYeux,
    lireParamsGardien,
    regardDepuisEtat,
    tracerPolygone,
} from './portrait-visage-utils.js';

export const PALETTE_ARCHIVISTE = {
    MEUBLE: '#6a55a5',
    MEUBLE_CLAIR: '#8f79cf',
    MEUBLE_OMBRE: '#483a78',
    ECRAN: '#170f2e',
    YEUX: '#f1e6ff',
    ETIQUETTE: '#efe6d0',
    LAITON: '#e8b85a',
    PAPIER: '#f6f1e4',
    ENCRE: '#7a68a8',
};

function _dessinerCorps(ctx, etat, t) {
    const P = PALETTE_ARCHIVISTE;
    ctx.fillStyle = P.MEUBLE_OMBRE;
    ctx.fillRect(42, 122, 96, 122);
    ctx.fillStyle = P.MEUBLE;
    ctx.fillRect(42, 122, 88, 122);
    for (let i = 0; i < 3; i++) {
        const y = 132 + i * 37;
        const secousse = Math.sin(t * 12 + i * 2) * 1.5;
        const sort = etat === 'vacillant' ? [10, 3, 14][i] : etat === 'agressif' ? 3 + secousse : 0;
        ctx.fillStyle = P.MEUBLE_CLAIR;
        ctx.fillRect(48 - sort, y, 76, 30);
        ctx.fillStyle = P.ETIQUETTE;
        ctx.fillRect(66 - sort, y + 6, 40, 9);
        ctx.fillStyle = P.LAITON;
        ctx.fillRect(78 - sort, y + 20, 16, 4);
    }
    ctx.fillStyle = P.LAITON;
    tracerPolygone(ctx, [
        [90, 122],
        [74, 113],
        [74, 131],
    ]);
    ctx.fill();
    tracerPolygone(ctx, [
        [90, 122],
        [106, 113],
        [106, 131],
    ]);
    ctx.fill();
}

function _dessinerTete(ctx) {
    const P = PALETTE_ARCHIVISTE;
    ctx.fillStyle = P.MEUBLE_OMBRE;
    rectArrondiPortrait(ctx, 46, 34, 90, 80, 16);
    ctx.fill();
    ctx.fillStyle = P.MEUBLE_CLAIR;
    rectArrondiPortrait(ctx, 44, 32, 88, 80, 16);
    ctx.fill();
    ctx.fillStyle = P.ECRAN;
    rectArrondiPortrait(ctx, 53, 44, 70, 56, 10);
    ctx.fill();
    // Petite lampe de bureau sur la tête
    ctx.strokeStyle = P.LAITON;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(90, 32);
    ctx.quadraticCurveTo(92, 14, 108, 16);
    ctx.stroke();
    ctx.fillStyle = P.LAITON;
    tracerPolygone(ctx, [
        [102, 12],
        [118, 14],
        [122, 26],
        [102, 24],
    ]);
    ctx.fill();
}

function _dessinerMonocle(ctx) {
    ctx.strokeStyle = PALETTE_ARCHIVISTE.LAITON;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(106, 68, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(119, 76);
    ctx.quadraticCurveTo(134, 104, 124, 126);
    ctx.stroke();
}

function _dessinerPapiers(ctx, t, etat, effetsReduits) {
    const P = PALETTE_ARCHIVISTE;
    const nb = etat === 'calme' ? 3 : 7;
    const vitesse = etat === 'agressif' ? 1.1 : 0.45;
    for (let i = 0; i < nb; i++) {
        const a = (effetsReduits ? 0 : t * vitesse) + (i / nb) * Math.PI * 2;
        const x = 90 + Math.cos(a) * 72;
        const y = 150 + Math.sin(a * 1.3) * 78;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(a * 2 + seedFraction(i)) * 0.6);
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = P.PAPIER;
        ctx.fillRect(-9, -12, 18, 24);
        ctx.fillStyle = P.ENCRE;
        for (let l = 0; l < 3; l++) ctx.fillRect(-6, -8 + l * 6, l === 2 ? 7 : 12, 2);
        ctx.restore();
    }
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 */
export function dessinerPortraitArchivisteCanon(ctx, w, h, t, params) {
    const {
        tAnim,
        effetsReduits,
        echelle,
        params: p,
        parole,
        regardX,
    } = lireParamsGardien(params, t);
    const etat = etatBossDepuisParams(p);
    const P = PALETTE_ARCHIVISTE;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    cadrerPortrait(ctx, w, h, 72, echelle);
    _dessinerCorps(ctx, etat, tAnim);
    _dessinerTete(ctx);
    dessinerYeux(ctx, 88, 68, {
        ecart: 18,
        rx: 6.5,
        ry: 8.5,
        couleur: P.YEUX,
        fond: P.ECRAN,
        regard: regardDepuisEtat(etat),
        regardX,
        ouverture: effetsReduits ? 1 : clignement(tAnim, 2.1),
        lueur: 6,
    });
    _dessinerMonocle(ctx);
    const bouche = etat === 'agressif' ? 'moue' : etat === 'vacillant' ? 'cri' : 'ligne';
    dessinerBouche(ctx, 86, 90, etat === 'vacillant' ? 5 : 9, bouche, P.YEUX, parole);
    _dessinerPapiers(ctx, tAnim, etat, effetsReduits);
    ctx.restore();
}

export function viderCachePortraitArchiviste() {
    /* rendu entièrement procédural : aucun cache */
}
