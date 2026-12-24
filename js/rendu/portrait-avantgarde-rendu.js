/** L'AVANT-GARDE — une entraîneuse masquée, écharpe au vent. */
import { etatBossDepuisParams, seedFraction } from './portrait-rendu-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerYeux,
    lireParamsGardien,
    regardDepuisEtat,
    tracerPolygone,
} from './portrait-visage-utils.js';

export const PALETTE_AVANTGARDE = {
    COMBINAISON: '#23265e',
    COMBINAISON_CLAIRE: '#363b8c',
    MASQUE: '#4a52c8',
    MASQUE_CLAIR: '#7f8bff',
    VISIERE: '#0c0d2b',
    MAGENTA: '#ff3dc8',
    CYAN: '#3fd8ff',
    AMBRE: '#ffc94a',
};

function _dessinerEcharpe(ctx, t, etat) {
    const P = PALETTE_AVANTGARDE;
    const force = etat === 'agressif' ? 14 : 7;
    ctx.fillStyle = P.MAGENTA;
    for (const decal of [0, 14]) {
        const v = (k) => Math.sin(t * 2.4 + k + decal) * force;
        ctx.globalAlpha = decal ? 0.75 : 1;
        ctx.beginPath();
        ctx.moveTo(104, 118 + decal * 0.4);
        ctx.bezierCurveTo(130, 116 + v(0), 144, 134 + decal + v(1), 174, 122 + decal + v(2));
        ctx.lineTo(170, 138 + decal + v(2));
        ctx.bezierCurveTo(142, 150 + decal + v(1), 126, 134 + v(0), 100, 134);
        ctx.closePath();
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Tour de cou
    tracerPolygone(ctx, [
        [68, 116],
        [112, 116],
        [116, 132],
        [90, 142],
        [64, 132],
    ]);
    ctx.fill();
}

function _dessinerCorps(ctx) {
    const P = PALETTE_AVANTGARDE;
    ctx.fillStyle = P.COMBINAISON;
    tracerPolygone(ctx, [
        [52, 130],
        [128, 130],
        [114, 190],
        [124, 248],
        [98, 248],
        [90, 206],
        [82, 248],
        [56, 248],
        [66, 190],
    ]);
    ctx.fill();
    ctx.fillRect(80, 112, 20, 22);
    ctx.fillStyle = P.COMBINAISON_CLAIRE;
    tracerPolygone(ctx, [
        [52, 130],
        [90, 130],
        [90, 196],
        [68, 190],
    ]);
    ctx.fill();
}

function _dessinerBras(ctx, t, etat) {
    const P = PALETTE_AVANTGARDE;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = P.COMBINAISON_CLAIRE;
    ctx.beginPath();
    if (etat === 'agressif') {
        const jab = Math.sin(t * 6) * 5;
        ctx.moveTo(56, 138);
        ctx.lineTo(34, 164);
        ctx.lineTo(42 - jab, 134);
        ctx.moveTo(124, 138);
        ctx.lineTo(142, 166);
        ctx.lineTo(120 + jab, 146);
        ctx.stroke();
        ctx.fillStyle = P.CYAN;
        ctx.beginPath();
        ctx.arc(42 - jab, 130, 11, 0, Math.PI * 2);
        ctx.arc(120 + jab, 144, 11, 0, Math.PI * 2);
        ctx.fill();
        return;
    }
    // Bras croisés
    ctx.moveTo(56, 138);
    ctx.lineTo(48, 170);
    ctx.lineTo(108, 166);
    ctx.moveTo(124, 138);
    ctx.lineTo(132, 168);
    ctx.lineTo(74, 178);
    ctx.stroke();
    ctx.fillStyle = P.CYAN;
    ctx.beginPath();
    ctx.arc(110, 165, 8, 0, Math.PI * 2);
    ctx.arc(72, 178, 8, 0, Math.PI * 2);
    ctx.fill();
}

function _dessinerMasque(ctx) {
    const P = PALETTE_AVANTGARDE;
    ctx.fillStyle = P.MASQUE;
    tracerPolygone(ctx, [
        [90, 20],
        [132, 56],
        [126, 98],
        [90, 128],
        [54, 98],
        [48, 56],
    ]);
    ctx.fill();
    ctx.fillStyle = P.MASQUE_CLAIR;
    tracerPolygone(ctx, [
        [90, 20],
        [90, 58],
        [48, 56],
    ]);
    ctx.fill();
    ctx.fillStyle = P.VISIERE;
    tracerPolygone(ctx, [
        [54, 64],
        [90, 58],
        [126, 64],
        [121, 92],
        [90, 100],
        [59, 92],
    ]);
    ctx.fill();
    ctx.strokeStyle = P.MAGENTA;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(90, 20);
    ctx.lineTo(90, 50);
    ctx.stroke();
}

function _dessinerEclats(ctx, t, effetsReduits) {
    for (let i = 0; i < 6; i++) {
        const a = (effetsReduits ? 0 : t * 0.5) + i * 1.05;
        ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(a * 2));
        ctx.fillStyle = i % 2 ? PALETTE_AVANTGARDE.CYAN : PALETTE_AVANTGARDE.AMBRE;
        const r = 66 + seedFraction(i + 9) * 18;
        ctx.fillRect(90 + Math.cos(a) * r, 82 + Math.sin(a) * r * 0.8, 4, 4);
    }
    ctx.globalAlpha = 1;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 */
export function dessinerPortraitAvantgardeCanon(ctx, w, h, t, params) {
    const {
        tAnim,
        effetsReduits,
        echelle,
        params: p,
        parole,
        regardX,
    } = lireParamsGardien(params, t);
    const etat = etatBossDepuisParams(p);
    const P = PALETTE_AVANTGARDE;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    cadrerPortrait(ctx, w, h, 78, echelle);
    _dessinerCorps(ctx);
    _dessinerEcharpe(ctx, tAnim, etat);
    _dessinerBras(ctx, tAnim, etat);
    // Masquée : la parole passe par le masque qui bouge et les yeux qui s'allument.
    ctx.save();
    ctx.translate(0, -2.5 * parole);
    _dessinerMasque(ctx);
    dessinerYeux(ctx, 90, 78, {
        ecart: 16,
        rx: 8,
        ry: 8,
        couleur: P.AMBRE,
        fond: P.VISIERE,
        regard: regardDepuisEtat(etat),
        regardX,
        ouverture: effetsReduits ? 1 : clignement(tAnim, 0.7),
        lueur: 10 + 16 * parole,
    });
    ctx.restore();
    _dessinerEclats(ctx, tAnim, effetsReduits);
    ctx.restore();
}

export function viderCachePortraitAvantgarde() {
    /* rendu entièrement procédural : aucun cache */
}
